"use client";

import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { 
  Layers,
  Clock,
  Calendar,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { 
  TwitterIcon, 
  InstagramIcon, 
  LinkedInIcon, 
  FacebookIcon 
} from "@/components/icons/social-icons";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";

interface PostCardProps {
  post: {
    id: string;
    content: string;
    scheduledAt: string | Date | null;
    publishedAt: string | Date | null;
    status: string;
    targets: Array<{ platform: string, status: string }>;
    mediaAssets?: Array<{ url: string }>;
  };
  onClick?: () => void;
}

const platformConfig: Record<string, { icon: any }> = {
  twitter: { icon: TwitterIcon },
  instagram: { icon: InstagramIcon },
  linkedin: { icon: LinkedInIcon },
  facebook: { icon: FacebookIcon },
  default: { icon: Clock },
};

export function PostCard({ post, onClick }: PostCardProps) {
  const isMulti = post.targets.length > 1;
  const mainPlatform = post.targets[0]?.platform;
  
  const config = isMulti 
    ? { icon: Layers }
    : (platformConfig[mainPlatform] || platformConfig.default);

  const Icon = config.icon;
  const displayDate = post.scheduledAt || post.publishedAt;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "published":
        return (
          <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-200 gap-1 font-medium">
            <CheckCircle2 className="h-3 w-3" />
            Published
          </Badge>
        );
      case "scheduled":
        return (
          <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-200 gap-1 font-medium">
            <Clock className="h-3 w-3" />
            Scheduled
          </Badge>
        );
      case "failed":
        return (
          <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-200 gap-1 font-medium">
            <AlertCircle className="h-3 w-3" />
            Failed
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="bg-muted text-muted-foreground gap-1 font-medium">
            Draft
          </Badge>
        );
    }
  };

  return (
    <Card 
      className="overflow-hidden cursor-pointer transition-all hover:shadow-md active:scale-[0.99] border-muted/60"
      onClick={onClick}
    >
      <CardHeader className="p-4 flex flex-row items-center justify-between space-y-0">
        <div className="p-1.5 bg-muted rounded-md border text-muted-foreground">
          <Icon className="h-4 w-4" />
        </div>
        {getStatusBadge(post.status)}
      </CardHeader>
      
      <CardContent className="p-4 pt-0 space-y-3">
        {/* Media Preview */}
        <div className="aspect-video relative bg-muted/40 rounded-lg flex items-center justify-center border border-dashed border-muted-foreground/20 overflow-hidden">
          {post.mediaAssets && post.mediaAssets.length > 0 ? (
            <img 
              src={post.mediaAssets[0].url} 
              alt="Post media" 
              className="object-cover w-full h-full"
            />
          ) : (
            <div className="flex flex-col items-center gap-1.5 text-muted-foreground/40">
              <ImageIcon className="h-6 w-6" />
            </div>
          )}
        </div>

        {/* Content */}
        <p className="text-sm text-foreground/80 line-clamp-3 leading-relaxed">
          {post.content}
        </p>
      </CardContent>

      <CardFooter className="p-4 pt-0 flex flex-col items-start gap-1 border-t bg-muted/5 mt-2">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground pt-3">
          <Calendar className="h-3 w-3" />
          {displayDate ? format(new Date(displayDate), "MMM d, yyyy") : "No date set"}
        </div>
        {displayDate && (
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Clock className="h-3 w-3" />
            {format(new Date(displayDate), "h:mm p")}
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
