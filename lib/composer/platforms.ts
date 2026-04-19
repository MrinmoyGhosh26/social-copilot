import type { ComponentType } from "react";
import type { platformEnum } from "@/lib/db/schema";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  PinterestIcon,
  TikTokIcon,
  TwitterIcon,
  YouTubeIcon,
} from "@/components/icons/social-icons";
import { MessageCircle, Newspaper } from "lucide-react";

export const COMPOSER_PLATFORM_IDS = [
  "twitter",
  "linkedin",
  "facebook",
  "instagram",
  "pinterest",
  "tiktok",
  "youtube",
  "reddit",
  "threads",
] as const;

export type ComposerPlatformId = (typeof COMPOSER_PLATFORM_IDS)[number];
export type DbPlatformId = (typeof platformEnum.enumValues)[number];

export const PLATFORM_LIMITS: Record<ComposerPlatformId, number> = {
  twitter: 280,
  linkedin: 3000,
  facebook: 63206,
  instagram: 2200,
  pinterest: 500,
  tiktok: 2200,
  youtube: 5000,
  reddit: 40000,
  threads: 500,
};

export const PLATFORM_METADATA = {
  twitter: {
    label: "X / Twitter",
    accent: "border-sky-500/40 bg-sky-500/10 text-sky-700",
    colorClass: "text-sky-600",
    icon: TwitterIcon,
  },
  linkedin: {
    label: "LinkedIn",
    accent: "border-blue-700/30 bg-blue-700/10 text-blue-800",
    colorClass: "text-blue-700",
    icon: LinkedInIcon,
  },
  facebook: {
    label: "Facebook",
    accent: "border-blue-600/30 bg-blue-600/10 text-blue-700",
    colorClass: "text-blue-600",
    icon: FacebookIcon,
  },
  instagram: {
    label: "Instagram",
    accent: "border-pink-500/30 bg-pink-500/10 text-pink-700",
    colorClass: "text-pink-600",
    icon: InstagramIcon,
  },
  pinterest: {
    label: "Pinterest",
    accent: "border-rose-600/30 bg-rose-600/10 text-rose-700",
    colorClass: "text-rose-600",
    icon: PinterestIcon,
  },
  tiktok: {
    label: "TikTok",
    accent: "border-zinc-900/20 bg-zinc-900/10 text-zinc-800",
    colorClass: "text-zinc-800",
    icon: TikTokIcon,
  },
  youtube: {
    label: "YouTube",
    accent: "border-red-600/30 bg-red-600/10 text-red-700",
    colorClass: "text-red-600",
    icon: YouTubeIcon,
  },
  reddit: {
    label: "Reddit",
    accent: "border-orange-500/30 bg-orange-500/10 text-orange-700",
    colorClass: "text-orange-600",
    icon: MessageCircle,
  },
  threads: {
    label: "Threads",
    accent: "border-stone-900/20 bg-stone-900/10 text-stone-800",
    colorClass: "text-stone-800",
    icon: Newspaper,
  },
} satisfies Record<
  ComposerPlatformId,
  {
    label: string;
    accent: string;
    colorClass: string;
    icon: ComponentType<{ className?: string }>;
  }
>;

export function isComposerPlatform(value: string): value is ComposerPlatformId {
  return COMPOSER_PLATFORM_IDS.includes(value as ComposerPlatformId);
}

export function getStrictestLimit(platforms: ComposerPlatformId[]) {
  if (platforms.length === 0) return null;
  return Math.min(...platforms.map((platform) => PLATFORM_LIMITS[platform]));
}
