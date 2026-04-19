import { PlatformAdapter } from "./index";

export const publishToYouTube: PlatformAdapter = {
  publishPost: async ({ post, mediaAssets, account }) => {
    console.log("Publishing to YouTube (stub)", { postId: post.id, mediaCount: mediaAssets.length, accountId: account.id });
    return { success: true, platformPostId: "yt_" + Date.now() };
  },
};
