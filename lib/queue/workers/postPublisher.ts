import { Job, Worker } from "bullmq";
import { connection } from "@/lib/queue/client";
import { publishPostAndTargets } from "@/lib/posts/publish";

export const postPublisherWorker = new Worker(
  "post-publisher",
  async (job: Job<{ postId: string; userId: string }>) => {
    return publishPostAndTargets({
      postId: job.data.postId,
      userId: job.data.userId,
      jobId: String(job.id),
    });
  },
  { connection }
);
