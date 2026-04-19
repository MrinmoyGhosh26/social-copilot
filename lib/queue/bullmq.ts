import { Queue } from "bullmq";
import { connection } from "@/lib/queue/client";

export const postPublisherQueue = new Queue("post-publisher", {
  connection,
});
