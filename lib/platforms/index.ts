import { connectedAccounts, mediaAssets, posts } from "@/lib/db/schema";
import { publishToFacebook } from "@/lib/platforms/facebook";
import { publishToInstagram } from "@/lib/platforms/instagram";
import { publishToLinkedin } from "@/lib/platforms/linkedin";
import { publishToPinterest } from "@/lib/platforms/pinterest";
import { publishToReddit } from "@/lib/platforms/reddit";
import { publishToThreads } from "@/lib/platforms/threads";
import { publishToTikTok } from "@/lib/platforms/tiktok";
import { publishToTwitter } from "@/lib/platforms/twitter";
import { publishToYouTube } from "@/lib/platforms/youtube";

export interface PublishContext {
  post: typeof posts.$inferSelect;
  account: typeof connectedAccounts.$inferSelect;
  mediaAssets: (typeof mediaAssets.$inferSelect)[];
}

export interface PublishResult {
  success: boolean;
  platformPostId?: string;
  error?: string;
}

export interface Comment {
  id: string;
  text: string;
  authorName?: string;
  createdAt: Date;
}

export interface PlatformAdapter {
  publishPost(context: PublishContext): Promise<PublishResult>;
  fetchRecentComments?(account: typeof connectedAccounts.$inferSelect, since: Date): Promise<Comment[]>;
  postReply?(account: typeof connectedAccounts.$inferSelect, commentId: string, text: string): Promise<{ success: boolean; error?: string }>;
}

export const platformPublishers = {
  twitter: publishToTwitter,
  linkedin: publishToLinkedin,
  facebook: publishToFacebook,
  instagram: publishToInstagram,
  pinterest: publishToPinterest,
  tiktok: publishToTikTok,
  youtube: publishToYouTube,
  reddit: publishToReddit,
  threads: publishToThreads,
} satisfies Record<string, PlatformAdapter>;
