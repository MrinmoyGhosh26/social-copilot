import { PlatformAdapter } from "./index";

export const publishToLinkedin: PlatformAdapter = {
  publishPost: async ({ post, mediaAssets, account }) => {
    console.log("Publishing to LinkedIn (stub)", { postId: post.id, mediaCount: mediaAssets.length, accountId: account.id });
    return { success: true, platformPostId: "li_" + Date.now() };
  },
  fetchRecentComments: async (account, since) => {
    console.log(`[LinkedIn] Fetching comments for ${account.platformUsername} since ${since.toISOString()}`);
    return []; // Return empty for now
  },
  postReply: async (account, commentId, text) => {
    console.log(`[LinkedIn] Replying to ${commentId} for ${account.platformUsername}: ${text}`);
    return { success: true };
  }
};
