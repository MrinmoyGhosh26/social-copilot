import { PlatformAdapter } from "./index";

export const publishToReddit: PlatformAdapter = {
  publishPost: async ({ post, mediaAssets, account }) => {
    console.log("Publishing to Reddit (stub)", { postId: post.id, mediaCount: mediaAssets.length, accountId: account.id });
    return { success: true, platformPostId: "rd_" + Date.now() };
  },
};
