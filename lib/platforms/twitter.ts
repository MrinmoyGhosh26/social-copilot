import { PlatformAdapter } from "./index";

export const publishToTwitter: PlatformAdapter = {
  publishPost: async ({ post, mediaAssets, account }) => {
    console.log("Publishing to Twitter (stub)", { postId: post.id, mediaCount: mediaAssets.length, accountId: account.id });
    return { success: true, platformPostId: "tw_" + Date.now() };
  },
  fetchRecentComments: async (account, since) => {
    console.log(`[Twitter] Fetching comments for ${account.platformUsername} since ${since.toISOString()}`);
    return []; // Return empty for now
  },
  postReply: async (account, commentId, text) => {
    console.log(`[Twitter] Replying to ${commentId} for ${account.platformUsername}: ${text}`);
    return { success: true };
  }
};
