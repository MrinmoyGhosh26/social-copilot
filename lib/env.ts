import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    DATABASE_URL: z.string().url(),
    CLERK_SECRET_KEY: z.string().min(1),
    CLERK_WEBHOOK_SECRET: z.string().min(1),
    REDIS_URL: z.string().url().optional(),
    GEMINI_API_KEY: z.string().min(1),
    IMAGEKIT_PRIVATE_KEY: z.string().min(1),
    IMAGEKIT_PUBLIC_KEY: z.string().min(1).optional(),
    IMAGEkIT_PUBLIC_KEY: z.string().min(1).optional(),
    IMAGEKIT_URL_ENDPOINT: z.string().url().optional(),
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    ENCRYPTION_SECRET: z.string().length(64).optional(),
    APP_URL: z.string().url().default("http://localhost:3000"),
    PLUNK_API_KEY: z.string().min(1).optional(),
    
    // OAuth Credentials
    INSTAGRAM_CLIENT_ID: z.string().min(1).optional(),
    INSTAGRAM_CLIENT_SECRET: z.string().min(1).optional(),
    YOUTUBE_CLIENT_ID: z.string().min(1).optional(),
    YOUTUBE_CLIENT_SECRET: z.string().min(1).optional(),
    TIKTOK_CLIENT_ID: z.string().min(1).optional(),
    TIKTOK_CLIENT_SECRET: z.string().min(1).optional(),
    FACEBOOK_CLIENT_ID: z.string().min(1).optional(),
    FACEBOOK_CLIENT_SECRET: z.string().min(1).optional(),
    LINKEDIN_CLIENT_ID: z.string().min(1).optional(),
    LINKEDIN_CLIENT_SECRET: z.string().min(1).optional(),
    PINTEREST_CLIENT_ID: z.string().min(1).optional(),
    PINTEREST_CLIENT_SECRET: z.string().min(1).optional(),
    DISCORD_CLIENT_ID: z.string().min(1).optional(),
    DISCORD_CLIENT_SECRET: z.string().min(1).optional(),
    TWITTER_CLIENT_ID: z.string().min(1).optional(),
    TWITTER_CLIENT_SECRET: z.string().min(1).optional(),
    SLACK_CLIENT_ID: z.string().min(1).optional(),
    SLACK_CLIENT_SECRET: z.string().min(1).optional(),
  },
  client: {
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string().min(1),
    NEXT_PUBLIC_IMAGEKIT_PUBLISHABLE_KEY: z.string().min(1).optional(),
    NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT: z.string().min(1).optional(),
  },
  // If you're using Next.js < 13.4.4, you'll need to specify the runtimeEnv manually
  // runtimeEnv: {
  //   DATABASE_URL: process.env.DATABASE_URL,
  //   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  // },
  // For Next.js >= 13.4.4, you only need to destructure client vars:
  experimental__runtimeEnv: {
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
    NEXT_PUBLIC_IMAGEKIT_PUBLISHABLE_KEY:
      process.env.IMAGEKIT_PUBLIC_KEY ??
      process.env.IMAGEkIT_PUBLIC_KEY ??
      process.env.NEXT_PUBLIC_IMAGEKIT_PUBLISHABLE_KEY,
    NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT:
      process.env.IMAGEKIT_URL_ENDPOINT ??
      process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT,
  },
});
