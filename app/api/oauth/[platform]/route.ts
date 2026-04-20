import { NextRequest, NextResponse } from "next/server";
import { getPlatformConfig, getRedirectUri } from "@/lib/oauth/platforms";
import crypto from "crypto";
import { generateCodeChallenge, generateCodeVerifier } from "@/lib/oauth/pkce";
import { cookies } from "next/headers";
import { auth } from "@clerk/nextjs/server";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ platform: string }> }
) {
  const { platform } = await params;
  const config = getPlatformConfig(platform);

  if (!config) {
    return NextResponse.json({ error: "Platform not supported" }, { status: 400 });
  }

  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Generate CSRF state
  const state = crypto.randomBytes(32).toString("hex");
  
  // PKCE - Code Verifier and Challenge 
  const codeVerifier = generateCodeVerifier();
  const codeChallenge = generateCodeChallenge(codeVerifier);

  // Store state and verifier in cookies (valid for 10 minutes)
  const cookieStore = await cookies();
  cookieStore.set(`oauth_state_${platform}`, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600, // 10 minutes
  });

  // Also store code_verifier for platforms that need it (Twitter, etc)
  cookieStore.set(`oauth_verifier_${platform}`, codeVerifier, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600,
  });

  const redirectUri = getRedirectUri(platform);
  const authUrl = new URL(config.authUrl);

  authUrl.searchParams.set("client_id", config.clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("state", state);

  const instagramBusinessConfigId =
    process.env.META_INSTAGRAM_CONFIG_ID ?? process.env.FACEBOOK_LOGIN_CONFIG_ID;

  if (platform === "instagram") {
    if (!instagramBusinessConfigId) {
      return NextResponse.redirect(
        new URL(
          "/dashboard/accounts?error=missing_instagram_config_id",
          req.url
        )
      );
    }

    // Facebook Login for Business: permissions are controlled by config_id.
    authUrl.searchParams.set("config_id", instagramBusinessConfigId);
  } else {
    authUrl.searchParams.set("scope", config.scopes.join(" "));
  }

  // Platform specific params
  if (platform === "youtube") {
    authUrl.searchParams.set("access_type", "offline");
    authUrl.searchParams.set("prompt", "consent");
  }

  if (platform === "twitter") {
    authUrl.searchParams.set("code_challenge", codeChallenge);
    authUrl.searchParams.set("code_challenge_method", "S256");
  }

  return NextResponse.redirect(authUrl.toString(), { status: 302 });
}
