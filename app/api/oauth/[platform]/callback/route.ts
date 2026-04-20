import { NextRequest, NextResponse } from "next/server";
import { getPlatformConfig, getRedirectUri } from "@/lib/oauth/platforms";
import { cookies } from "next/headers";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { connectedAccounts, users } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { encrypt } from "@/lib/oauth/encryption";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ platform: string }> }
) {
  const { platform } = await params;
  const searchParams = req.nextUrl.searchParams;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");
  const errorCode = searchParams.get("error_code");
  const errorMessage = searchParams.get("error_message");

  if (error || errorCode || errorMessage) {
    const normalizedError =
      errorMessage ??
      error ??
      (errorCode ? `oauth_error_${errorCode}` : "oauth_error");

    return NextResponse.redirect(
      new URL(
        `/dashboard/accounts?error=${encodeURIComponent(normalizedError)}`,
        req.url
      )
    );
  }

  if (!code || !state) {
    return NextResponse.json({ error: "Missing code or state" }, { status: 400 });
  }

  // Validate state
  const cookieStore = await cookies();
  const savedState = cookieStore.get(`oauth_state_${platform}`)?.value;

  if (!savedState || savedState !== state) {
    return NextResponse.json({ error: "Invalid state" }, { status: 400 });
  }

  // Clear state cookie
  cookieStore.delete(`oauth_state_${platform}`);

  const config = getPlatformConfig(platform);
  if (!config) {
    return NextResponse.json({ error: "Platform not supported" }, { status: 400 });
  }
  const isInstagramGraphFlow =
    platform === "instagram" && config.authUrl.includes("facebook.com");
  const typedPlatform = platform as typeof connectedAccounts.$inferInsert.platform;

  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // 1. Exchange code for tokens
    const redirectUri = getRedirectUri(platform);
    
    // Retrieve PKCE verifier if it exists
    const codeVerifier = cookieStore.get(`oauth_verifier_${platform}`)?.value;
    let tokenResponse: Response;

    if (isInstagramGraphFlow) {
      const tokenUrl = new URL(config.tokenUrl);
      tokenUrl.searchParams.set("client_id", config.clientId);
      tokenUrl.searchParams.set("client_secret", config.clientSecret);
      tokenUrl.searchParams.set("redirect_uri", redirectUri);
      tokenUrl.searchParams.set("code", code);

      tokenResponse = await fetch(tokenUrl.toString(), {
        method: "GET",
        headers: { Accept: "application/json" },
      });
    } else {
      const tokenRequestBody: Record<string, string> = {
        code,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      };

      const headers: Record<string, string> = {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      };

      // Twitter (and some other platforms) require Basic Auth for confidential clients
      if (platform === "twitter") {
        const basicAuth = Buffer.from(`${config.clientId}:${config.clientSecret}`).toString("base64");
        headers.Authorization = `Basic ${basicAuth}`;
      } else {
        // Others expect it in the body
        tokenRequestBody.client_id = config.clientId;
        tokenRequestBody.client_secret = config.clientSecret;
      }

      if (codeVerifier) {
        tokenRequestBody.code_verifier = codeVerifier;
      }

      tokenResponse = await fetch(config.tokenUrl, {
        method: "POST",
        headers,
        body: new URLSearchParams(tokenRequestBody),
      });
    }

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok) {
      console.error(`Token exchange failed for ${platform}:`, tokenData);
      return NextResponse.redirect(new URL(`/dashboard/accounts?error=token_exchange_failed`, req.url));
    }

    // Clear verifier cookie
    cookieStore.delete(`oauth_verifier_${platform}`);

    let { access_token, expires_in } = tokenData as {
      access_token: string;
      expires_in?: number;
    };
    const refresh_token = (tokenData as { refresh_token?: string }).refresh_token;

    if (isInstagramGraphFlow) {
      try {
        const longTokenUrl = new URL("https://graph.facebook.com/v21.0/oauth/access_token");
        longTokenUrl.searchParams.set("grant_type", "fb_exchange_token");
        longTokenUrl.searchParams.set("client_id", config.clientId);
        longTokenUrl.searchParams.set("client_secret", config.clientSecret);
        longTokenUrl.searchParams.set("fb_exchange_token", access_token);

        const longResponse = await fetch(longTokenUrl.toString(), {
          method: "GET",
          headers: { Accept: "application/json" },
        });
        const longData = await longResponse.json();

        if (longResponse.ok && longData.access_token) {
          access_token = longData.access_token;
          expires_in = longData.expires_in ?? expires_in;
        }
      } catch (err) {
        console.warn("Error exchanging Instagram/Facebook long-lived token", err);
      }

      const pagesUrl = new URL("https://graph.facebook.com/v21.0/me/accounts");
      pagesUrl.searchParams.set(
        "fields",
        "id,name,access_token,instagram_business_account{id,username}"
      );
      pagesUrl.searchParams.set("access_token", access_token);

      const pagesResponse = await fetch(pagesUrl.toString(), {
        method: "GET",
        headers: { Accept: "application/json" },
      });
      const pagesData = await pagesResponse.json();

      const pageWithInstagram = Array.isArray(pagesData?.data)
        ? pagesData.data.find(
            (page: {
              access_token?: string;
              instagram_business_account?: { id?: string; username?: string };
            }) => page?.access_token && page?.instagram_business_account?.id
          )
        : undefined;

      if (!pageWithInstagram?.instagram_business_account?.id || !pageWithInstagram?.access_token) {
        return NextResponse.redirect(
          new URL("/dashboard/accounts?error=instagram_business_account_not_found", req.url)
        );
      }

      const platformUserId = pageWithInstagram.instagram_business_account.id;
      const platformUsername = pageWithInstagram.instagram_business_account.username ?? "instagram_user";
      access_token = pageWithInstagram.access_token;

      // 3. Get Internal User ID
      const user = await db.query.users.findFirst({
        where: eq(users.clerkId, clerkId),
      });

      if (!user) {
        return NextResponse.json({ error: "Internal user not found" }, { status: 404 });
      }

      // 4. Encrypt and Upsert Connection
      const encryptedAccessToken = encrypt(access_token);
      const encryptedRefreshToken = refresh_token ? encrypt(refresh_token) : null;
      const expiresAt = expires_in ? new Date(Date.now() + expires_in * 1000) : null;

      const existing = await db.query.connectedAccounts.findFirst({
        where: and(
          eq(connectedAccounts.userId, user.id),
          eq(connectedAccounts.platform, typedPlatform)
        ),
      });

      if (existing) {
        await db.update(connectedAccounts)
          .set({
            accessToken: encryptedAccessToken,
            refreshToken: encryptedRefreshToken,
            tokenExpiresAt: expiresAt,
            platformUserId,
            platformUsername,
            needsReauth: false,
          })
          .where(eq(connectedAccounts.id, existing.id));
      } else {
        await db.insert(connectedAccounts).values({
          userId: user.id,
          platform: typedPlatform,
          accessToken: encryptedAccessToken,
          refreshToken: encryptedRefreshToken,
          tokenExpiresAt: expiresAt,
          platformUserId,
          platformUsername,
          needsReauth: false,
        });
      }

      return NextResponse.redirect(new URL("/dashboard/accounts?success=true", req.url));
    }

    if (platform === "instagram") {
      try {
        const longTokenUrl = new URL("https://graph.instagram.com/access_token");
        longTokenUrl.searchParams.set("grant_type", "ig_exchange_token");
        longTokenUrl.searchParams.set("client_secret", config.clientSecret);
        longTokenUrl.searchParams.set("access_token", access_token);

        const longResponse = await fetch(longTokenUrl.toString());
        const longData = await longResponse.json();

        if (longResponse.ok && longData.access_token) {
          access_token = longData.access_token;
          expires_in = longData.expires_in ?? expires_in;
        }
      } catch (err) {
        console.warn("Error getting Instagram long-lived token", err);
      }
    }

    // 2. Fetch User Profile Info
    const profileUrl =
      platform === "instagram"
        ? `${config.userUrl}&access_token=${access_token}`
        : config.userUrl;

    const profileHeaders: Record<string, string> = {
      Accept: "application/json",
    };
    if (platform !== "instagram") {
      profileHeaders.Authorization = `Bearer ${access_token}`;
    }

    const profileResponse = await fetch(profileUrl, {
      headers: profileHeaders,
    });

    const profileData = await profileResponse.json();

    // Platform-specific ID and Username extraction
    let platformUserId = "";
    let platformUsername = "";

    switch (platform) {
      case "instagram":
        platformUserId = profileData.id;
        platformUsername = profileData.username;
        break;
      case "youtube":
      case "google":
        platformUserId = profileData.id || profileData.sub;
        platformUsername = profileData.name || profileData.email;
        break;
      case "twitter":
        platformUserId = profileData.data?.id;
        platformUsername = profileData.data?.username;
        break;
      case "facebook":
        platformUserId = profileData.id;
        platformUsername = profileData.name;
        break;
      case "discord":
        platformUserId = profileData.id;
        platformUsername = `${profileData.username}#${profileData.discriminator}`;
        break;
      default:
        platformUserId = profileData.id || profileData.sub || "unknown";
        platformUsername = profileData.username || profileData.name || profileData.email || "Unknown User";
    }

    // 3. Get Internal User ID
    const user = await db.query.users.findFirst({
      where: eq(users.clerkId, clerkId),
    });

    if (!user) {
      return NextResponse.json({ error: "Internal user not found" }, { status: 404 });
    }

    // 4. Encrypt and Upsert Connection
    const encryptedAccessToken = encrypt(access_token);
    const encryptedRefreshToken = refresh_token ? encrypt(refresh_token) : null;
    const expiresAt = expires_in ? new Date(Date.now() + expires_in * 1000) : null;

    // Check if connection already exists
    const existing = await db.query.connectedAccounts.findFirst({
      where: and(
        eq(connectedAccounts.userId, user.id),
        eq(connectedAccounts.platform, typedPlatform)
      ),
    });

    if (existing) {
      await db.update(connectedAccounts)
        .set({
          accessToken: encryptedAccessToken,
          refreshToken: encryptedRefreshToken,
          tokenExpiresAt: expiresAt,
          platformUserId,
          platformUsername,
          needsReauth: false,
        })
        .where(eq(connectedAccounts.id, existing.id));
    } else {
      await db.insert(connectedAccounts).values({
        userId: user.id,
        platform: typedPlatform,
        accessToken: encryptedAccessToken,
        refreshToken: encryptedRefreshToken,
        tokenExpiresAt: expiresAt,
        platformUserId,
        platformUsername,
        needsReauth: false,
      });
    }

    return NextResponse.redirect(new URL("/dashboard/accounts?success=true", req.url));
  } catch (err) {
    console.error(`OAuth callback error for ${platform}:`, err);
    return NextResponse.redirect(new URL("/dashboard/accounts?error=callback_error", req.url));
  }
}
