import { Redis } from "ioredis";
import { env } from "@/lib/env";

const redisUrl = env.REDIS_URL;

if (!redisUrl) {
  console.warn("REDIS_URL is not defined. Redis features will be disabled.");
}

export const redis = redisUrl 
  ? new Redis(redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 0, // Prevent it from hanging on failed commands
      retryStrategy(times) {
        return null; // Stop retrying after first failure to prevent log spam
      },
    }) 
  : null;

if (redis) {
  redis.on("error", (err) => {
    // Silently handle error to prevent process crash
    // We only log if it's not a connection error to keep logs clean
    if (!err.message.includes("ECONNREFUSED")) {
      console.warn("Redis Error:", err.message);
    }
  });
}

export async function hasRepliedToComment(commentId: string): Promise<boolean> {
  if (!redis) return false;
  const exists = await redis.exists(`replied_comment:${commentId}`);
  return exists === 1;
}

export async function markCommentAsReplied(commentId: string, expirySeconds = 86400): Promise<void> {
  if (!redis) return;
  await redis.set(`replied_comment:${commentId}`, "1", "EX", expirySeconds);
}
