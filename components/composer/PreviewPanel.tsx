"use client";

import Image from "next/image";
import { AlertTriangle, Heart, MessageCircle, Repeat2, Send } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { UploadedMediaAsset } from "@/components/composer/types";
import {
  PLATFORM_LIMITS,
  PLATFORM_METADATA,
  type ComposerPlatformId,
} from "@/lib/composer/platforms";
import { cn } from "@/lib/utils";

interface PreviewPanelProps {
  selectedPlatforms: ComposerPlatformId[];
  content: string;
  mediaAssets: UploadedMediaAsset[];
}

export function PreviewPanel({
  selectedPlatforms,
  content,
  mediaAssets,
}: PreviewPanelProps) {
  if (selectedPlatforms.length === 0) {
    return (
      <div className="flex min-h-[420px] items-center justify-center rounded-3xl border bg-muted/20 p-8 text-center text-sm text-muted-foreground">
        Select one or more connected platforms to see a live preview.
      </div>
    );
  }

  return (
    <aside className="flex min-h-0 flex-col rounded-3xl border bg-card shadow-sm">
      <div className="border-b px-5 py-4">
        <h2 className="text-lg font-semibold">Live Preview</h2>
        <p className="text-sm text-muted-foreground">Switch between selected platforms to spot copy or media issues before scheduling.</p>
      </div>

      <Tabs defaultValue={selectedPlatforms[0]} className="flex min-h-0 flex-1 flex-col">
        <div className="border-b px-4 py-3">
          <TabsList className="h-auto w-full flex-wrap justify-start gap-2 bg-transparent p-0">
            {selectedPlatforms.map((platform) => (
              <TabsTrigger
                key={platform}
                value={platform}
                className="rounded-full border data-[state=active]:border-primary data-[state=active]:bg-primary/10"
              >
                {PLATFORM_METADATA[platform].label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {selectedPlatforms.map((platform) => (
            <TabsContent key={platform} value={platform} className="m-0 space-y-4">
              <PlatformPreview platform={platform} content={content} mediaAssets={mediaAssets} />
            </TabsContent>
          ))}
        </div>
      </Tabs>
    </aside>
  );
}

function PlatformPreview({
  platform,
  content,
  mediaAssets,
}: {
  platform: ComposerPlatformId;
  content: string;
  mediaAssets: UploadedMediaAsset[];
}) {
  const remaining = PLATFORM_LIMITS[platform] - content.length;
  const imageAsset = mediaAssets.find((asset) => asset.type !== "video");
  const videoAsset = mediaAssets.find((asset) => asset.type === "video");
  const meta = PLATFORM_METADATA[platform];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Badge variant="outline">{meta.label}</Badge>
        <span className={cn("text-sm text-muted-foreground", remaining < 0 && "font-medium text-destructive")}>
          {remaining >= 0 ? `${remaining} characters left` : `${Math.abs(remaining)} characters over`}
        </span>
      </div>

      {remaining < 0 ? (
        <div className="flex items-center gap-2 rounded-2xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          <AlertTriangle className="size-4" />
          This post exceeds the {meta.label} character limit.
        </div>
      ) : null}

      <div className="overflow-hidden rounded-[28px] border bg-background shadow-sm">
        <div className="flex items-center gap-3 px-4 py-4">
          <Avatar className="size-10">
            <AvatarFallback>SC</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium">Social Copilot</p>
            <p className="text-xs text-muted-foreground">@socialcopilot • now</p>
          </div>
        </div>
        <div className="px-4 pb-4">
          <p className="whitespace-pre-wrap text-sm leading-6">
            {content || "Your post preview will render here as you type."}
          </p>
        </div>

        {imageAsset ? (
          <div className="relative aspect-square border-y bg-muted">
            <Image
              src={imageAsset.thumbnailUrl ?? imageAsset.url}
              alt={imageAsset.name ?? "Preview image"}
              fill
              className="object-cover"
              unoptimized
            />
          </div>
        ) : null}

        {videoAsset ? (
          <div className="border-y bg-muted">
            <video src={videoAsset.url} controls className="aspect-video w-full object-cover" />
          </div>
        ) : null}

        <div className="flex items-center gap-5 px-4 py-3 text-sm text-muted-foreground">
          {platform === "linkedin" ? <Send className="size-4" /> : <Heart className="size-4" />}
          <MessageCircle className="size-4" />
          <Repeat2 className="size-4" />
        </div>
      </div>
    </div>
  );
}
