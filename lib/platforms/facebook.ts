import { PlatformAdapter } from "./index";

export const publishToFacebook: PlatformAdapter = {
  publishPost: async ({ post, mediaAssets, account }) => {
    console.log("Publishing to Facebook (stub)", { postId: post.id, mediaCount: mediaAssets.length, accountId: account.id });
    return { success: true, platformPostId: "fb_" + Date.now() };
  }
};
