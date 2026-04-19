import { PlatformAdapter } from "./index";

export const publishToTikTok: PlatformAdapter = {
  publishPost: async ({ post, mediaAssets, account }) => {
    console.log("Publishing to TikTok (stub)", { postId: post.id, mediaCount: mediaAssets.length, accountId: account.id });
    return { success: true, platformPostId: "tt_" + Date.now() };
  },
};
