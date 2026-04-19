"use client";

import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { 
  Layers,
  Clock
} from "lucide-react";
import { 
  TwitterIcon, 
  InstagramIcon, 
  LinkedInIcon, 
  FacebookIcon 
} from "@/components/icons/social-icons";

interface PostChipProps {
  post: {
    id: string;
    content: string;
    scheduledAt: string | Date | null;
    publishedAt: string | Date | null;
    status: string;
    targets: Array<{ platform: string }>;
  };
  onClick?: () => void;
}

const platformConfig: Record<string, { color: string, icon: any }> = {
  twitter: { color: "bg-blue-500/10 text-blue-500 border-blue-500/20", icon: TwitterIcon },
  instagram: { color: "bg-pink-500/10 text-pink-500 border-pink-500/20", icon: InstagramIcon },
  linkedin: { color: "bg-cyan-500/10 text-cyan-500 border-cyan-500/20", icon: LinkedInIcon },
  facebook: { color: "bg-blue-700/10 text-blue-700 border-blue-700/20", icon: FacebookIcon },
  // Default fallback
  default: { color: "bg-muted text-muted-foreground border-border", icon: Clock },
};

export function PostChip({ post, onClick }: PostChipProps) {
  const isMulti = post.targets.length > 1;
  const mainPlatform = post.targets[0]?.platform;
  
  const config = isMulti 
    ? { color: "bg-purple-500/10 text-purple-500 border-purple-500/20", icon: Layers }
    : (platformConfig[mainPlatform] || platformConfig.default);

  const Icon = config.icon;
  const displayDate = post.scheduledAt || post.publishedAt;

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-1.5 rounded-md border px-2 py-1 text-left transition-all hover:brightness-95 active:scale-[0.98]",
        config.color
      )}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <div className="flex flex-col overflow-hidden">
        <span className="truncate text-[10px] font-medium leading-tight">
          {post.content}
        </span>
        {displayDate && (
          <span className="text-[9px] opacity-70 leading-tight">
            {format(new Date(displayDate), "h:mm a")}
          </span>
        )}
      </div>
    </button>
  );
}
