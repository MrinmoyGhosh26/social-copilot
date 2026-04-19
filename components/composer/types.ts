import type { ComposerPlatformId } from "@/lib/composer/platforms";
import type { ImageTransformMode } from "@/lib/imagekit-url";

export interface ConnectedPlatformAccount {
  id: string;
  platform: ComposerPlatformId;
  username: string | null;
}

export interface UploadedMediaAsset {
  id: string;
  imagekitFileId: string;
  url: string;
  filePath?: string;
  type: "image" | "video" | "gif";
  name?: string;
  transformation?: ImageTransformMode;
  transformationPrompt?: string;
  thumbnailUrl?: string;
  localPreviewUrl?: string;
}
