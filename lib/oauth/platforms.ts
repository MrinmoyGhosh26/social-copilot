import { env } from "@/lib/env";

export type PlatformConfig = {
  id: string;
  name: string;
  authUrl: string;
  tokenUrl: string;
  userUrl: string;
  scopes: string[];
  clientId: string;
  clientSecret: string;
};

const instagramGraphClientId = env.FACEBOOK_CLIENT_ID ?? env.INSTAGRAM_CLIENT_ID;
const instagramGraphClientSecret = env.FACEBOOK_CLIENT_SECRET ?? env.INSTAGRAM_CLIENT_SECRET;

export const PLATFORMS: Record<string, PlatformConfig> = {
  instagram: {
    id: "instagram",
    name: "Instagram",
    // Always use Meta Graph login for Instagram connections.
    authUrl: "https://www.facebook.com/v21.0/dialog/oauth",
    tokenUrl: "https://graph.facebook.com/v21.0/oauth/access_token",
    userUrl: "https://graph.facebook.com/me",
    // Meta's newer Instagram business permissions use the instagram_business_* names.
    scopes: [
      "instagram_business_basic",
      "instagram_business_manage_messages",
      "instagram_business_manage_comments",
      "pages_show_list",
    ],
    clientId: instagramGraphClientId as string,
    clientSecret: instagramGraphClientSecret as string,
  },
  youtube: {
    id: "youtube",
    name: "YouTube",
    authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    userUrl: "https://www.googleapis.com/oauth2/v2/userinfo",
    scopes: ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.readonly", "openid", "profile", "email"],
    clientId: env.YOUTUBE_CLIENT_ID,
    clientSecret: env.YOUTUBE_CLIENT_SECRET,
  },
  tiktok: {
    id: "tiktok",
    name: "TikTok",
    authUrl: "https://www.tiktok.com/v2/auth/authorize/",
    tokenUrl: "https://open.tiktokapis.com/v2/oauth/token/",
    userUrl: "https://open.tiktokapis.com/v2/user/info/",
    scopes: ["user.info.basic", "video.upload", "video.publish"],
    clientId: env.TIKTOK_CLIENT_ID,
    clientSecret: env.TIKTOK_CLIENT_SECRET,
  },
  facebook: {
    id: "facebook",
    name: "Facebook",
    authUrl: "https://www.facebook.com/v21.0/dialog/oauth",
    tokenUrl: "https://graph.facebook.com/v21.0/oauth/access_token",
    userUrl: "https://graph.facebook.com/me?fields=id,name,picture",
    scopes: ["pages_manage_posts", "pages_read_engagement", "public_profile"],
    clientId: env.FACEBOOK_CLIENT_ID,
    clientSecret: env.FACEBOOK_CLIENT_SECRET,
  },
  linkedin: {
    id: "linkedin",
    name: "LinkedIn",
    authUrl: "https://www.linkedin.com/oauth/v2/authorization",
    tokenUrl: "https://www.linkedin.com/oauth/v2/accessToken",
    userUrl: "https://api.linkedin.com/v2/userinfo",
    scopes: ["w_member_social", "openid", "profile", "email"],
    clientId: env.LINKEDIN_CLIENT_ID,
    clientSecret: env.LINKEDIN_CLIENT_SECRET,
  },
  pinterest: {
    id: "pinterest",
    name: "Pinterest",
    authUrl: "https://www.pinterest.com/oauth/",
    tokenUrl: "https://api.pinterest.com/v5/oauth/token",
    userUrl: "https://api.pinterest.com/v5/user_account",
    scopes: ["boards:read", "pins:write"],
    clientId: env.PINTEREST_CLIENT_ID,
    clientSecret: env.PINTEREST_CLIENT_SECRET,
  },
  discord: {
    id: "discord",
    name: "Discord",
    authUrl: "https://discord.com/api/oauth2/authorize",
    tokenUrl: "https://discord.com/api/oauth2/token",
    userUrl: "https://discord.com/api/users/@me",
    scopes: ["identify", "guilds"],
    clientId: env.DISCORD_CLIENT_ID,
    clientSecret: env.DISCORD_CLIENT_SECRET,
  },
  twitter: {
    id: "twitter",
    name: "Twitter/X",
    authUrl: "https://twitter.com/i/oauth2/authorize",
    tokenUrl: "https://api.twitter.com/2/oauth2/token",
    userUrl: "https://api.twitter.com/2/users/me?user.fields=profile_image_url",
    scopes: ["tweet.read", "tweet.write", "users.read", "offline.access"],
    clientId: env.TWITTER_CLIENT_ID,
    clientSecret: env.TWITTER_CLIENT_SECRET,
  },
  slack: {
    id: "slack",
    name: "Slack",
    authUrl: "https://slack.com/oauth/v2/authorize",
    tokenUrl: "https://slack.com/api/oauth.v2.access",
    userUrl: "https://slack.com/api/users.identity",
    scopes: ["chat:write", "channels:read", "identity.basic"],
    clientId: env.SLACK_CLIENT_ID,
    clientSecret: env.SLACK_CLIENT_SECRET,
  },
};

export function getPlatformConfig(platform: string): PlatformConfig | undefined {
  return PLATFORMS[platform.toLowerCase()];
}

export function getRedirectUri(platform: string, origin?: string): string {
  const rawBaseUrl = origin || env.APP_URL;
  const baseUrl = rawBaseUrl.endsWith("/") ? rawBaseUrl.slice(0, -1) : rawBaseUrl;
  return `${baseUrl}/api/oauth/${platform.toLowerCase()}/callback`;
}
