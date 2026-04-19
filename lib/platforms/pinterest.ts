import { PlatformAdapter } from "./index";

export const publishToPinterest: PlatformAdapter = {
  publishPost: async ({ post, mediaAssets, account }) => {
    console.log("Publishing to Pinterest (stub)", { postId: post.id, mediaCount: mediaAssets.length, accountId: account.id });
    return { success: true, platformPostId: "pin_" + Date.now() };
  },
};
