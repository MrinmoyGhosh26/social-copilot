import { PlatformAdapter } from "./index";
import { decrypt } from "@/lib/oauth/encryption";

export const publishToInstagram: PlatformAdapter = {
  publishPost: async ({ post, mediaAssets, account }) => {
    // 1. Decrypt token safely
    let decryptedToken = account.accessToken;
    try {
      if (decryptedToken.includes(':')) {
        decryptedToken = decrypt(decryptedToken);
      }
    } catch (e) {
      console.warn("Failed to decrypt Instagram token, using raw.");
    }

    // 2. Pre-flight Validation
    if (mediaAssets.length === 0) {
      return { 
        success: false, 
        error: "Instagram strictly requires at least one image or video to be attached to the post." 
      };
    }

    const primaryAsset = mediaAssets[0];
    const isVideo = primaryAsset.type === "video";
    
    try {
      // Step 1: Create the Container
      // Refer to Meta Docs: https://developers.facebook.com/docs/instagram-api/guides/content-publishing
      
      const containerUrl = new URL(`https://graph.instagram.com/v21.0/${account.platformUserId}/media`);
      
      // We pass the access token in query safely over TLS
      containerUrl.searchParams.set("access_token", decryptedToken);
      containerUrl.searchParams.set("caption", post.content);

      if (isVideo) {
        containerUrl.searchParams.set("media_type", "VIDEO");
        containerUrl.searchParams.set("video_url", primaryAsset.url);
      } else {
        containerUrl.searchParams.set("image_url", primaryAsset.url);
      }

      const containerResponse = await fetch(containerUrl.toString(), {
        method: "POST",
      });

      const containerData = await containerResponse.json();

      if (!containerResponse.ok) {
        throw new Error(containerData.error?.message || "Failed to create Instagram media container");
      }

      const creationId = containerData.id;

      // Ensure creation ID returned successfully
      if (!creationId) {
         throw new Error("No creation_id returned from Meta Graph API");
      }

      // Step 2: Publish the Container
      const publishUrl = new URL(`https://graph.instagram.com/v21.0/${account.platformUserId}/media_publish`);
      publishUrl.searchParams.set("access_token", decryptedToken);
      publishUrl.searchParams.set("creation_id", creationId);

      const publishResponse = await fetch(publishUrl.toString(), {
        method: "POST",
      });

      const publishData = await publishResponse.json();

      if (!publishResponse.ok) {
        throw new Error(publishData.error?.message || "Failed to publish Instagram media container");
      }

      return { 
        success: true, 
        platformPostId: publishData.id 
      };

    } catch (error) {
      const err = error as Error;
      console.error("Instagram Publisher Error:", err.message);
      return { success: false, error: err.message };
    }
  }
};
