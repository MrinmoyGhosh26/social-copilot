import { PlatformAdapter } from "./index";

export const publishToThreads: PlatformAdapter = {
  publishPost: async ({ post, mediaAssets, account }) => {
    console.log("Publishing to Threads (stub)", { postId: post.id, mediaCount: mediaAssets.length, accountId: account.id });
    return { success: true, platformPostId: "th_" + Date.now() };
  },
};
