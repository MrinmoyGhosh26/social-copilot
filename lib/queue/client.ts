import { Queue, ConnectionOptions } from "bullmq";
import { env } from "@/lib/env";

export const connection: ConnectionOptions = {
  url: env.REDIS_URL,
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
};

// Queue for refreshing social tokens
export const tokenRefreshQueue = new Queue("token-refresh", {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 1000,
    },
    removeOnComplete: true,
  },
});

// Function to schedule the daily refresh job
export async function scheduleTokenRefresh() {
  await tokenRefreshQueue.add(
    "daily-refresh",
    {},
    {
      repeat: {
        pattern: "0 0 * * *", // Every day at midnight
      },
      jobId: "daily-refresh-job",
    }
  );
}
