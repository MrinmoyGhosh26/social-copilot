"use client";

import { useMemo, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import Image from "next/image";
import { CheckCircle2, Focus, Loader2, Sparkles, Trash2, UploadCloud, Wand2, XCircle } from "lucide-react";
import { toast } from "sonner";
import type { UploadedMediaAsset } from "@/components/composer/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { buildImageKitTransformationUrl, type ImageTransformMode } from "@/lib/imagekit-url";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface MediaUploadProps {
  mediaAssets: UploadedMediaAsset[];
  onChange: Dispatch<SetStateAction<UploadedMediaAsset[]>>;
}


interface UploadListItem {
  id: string;
  name: string;
  status: "uploading" | "uploaded" | "failed";
  message?: string;
}

interface UploadAuthPayload {
  signature: string;
  expire: number;
  token: string;
  publicKey: string;
  folder: string;
}

export function MediaUpload({ mediaAssets, onChange }: MediaUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [transformPrompt, setTransformPrompt] = useState("");
  const [uploadList, setUploadList] = useState<UploadListItem[]>([]);
  const [editingAssetId, setEditingAssetId] = useState<string | null>(null);
  const [isTransforming, setIsTransforming] = useState(false);

  const editingAsset = useMemo(
    () => mediaAssets.find((a) => a.id === editingAssetId),
    [mediaAssets, editingAssetId]
  );

  const imageAssets = useMemo(
    () => mediaAssets.filter((asset) => asset.type === "image"),
    [mediaAssets]
  );

  const uploadFiles = async (files: FileList | null) => {
    if (!files?.length) return;

    setUploading(true);
    setProgress(5);

    const uploadEntries = Array.from(files).map((file, index) => ({
      id: `${file.name}-${index}-${Date.now()}`,
      name: file.name,
      status: "uploading" as const,
      message: "Requesting upload token",
    }));

    setUploadList((current) => [...uploadEntries, ...current]);

    try {
      const authResponse = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "auth" }),
      });

      const authPayload = (await authResponse.json()) as UploadAuthPayload & { error?: string };

      if (!authResponse.ok) {
        setUploadList((current) =>
          current.map((item) =>
            uploadEntries.some((entry) => entry.id === item.id)
              ? { ...item, status: "failed", message: authPayload.error ?? "Failed to initialize upload" }
              : item
          )
        );
        throw new Error(authPayload.error ?? "Failed to initialize upload");
      }

      const uploadedAssets: UploadedMediaAsset[] = [];

      for (const [index, file] of Array.from(files).entries()) {
        const currentUploadId = uploadEntries[index]?.id;
        if (currentUploadId) {
          setUploadList((current) =>
            current.map((item) =>
              item.id === currentUploadId
                ? { ...item, status: "uploading", message: "Uploading to ImageKit" }
                : item
            )
          );
        }
        const formData = new FormData();
        formData.append("file", file);
        formData.append("fileName", file.name);
        formData.append("publicKey", authPayload.publicKey);
        formData.append("signature", authPayload.signature);
        formData.append("expire", String(authPayload.expire));
        formData.append("token", authPayload.token);
        formData.append("folder", authPayload.folder);

        const imageKitResponse = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
          method: "POST",
          body: formData,
        });

        const imageKitPayload = await imageKitResponse.json();

        if (!imageKitResponse.ok) {
          if (currentUploadId) {
            setUploadList((current) =>
              current.map((item) =>
                item.id === currentUploadId
                  ? { ...item, status: "failed", message: imageKitPayload.message ?? "Upload failed" }
                  : item
              )
            );
          }
          throw new Error(imageKitPayload.message ?? `Upload failed for ${file.name}`);
        }

        const saveResponse = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "complete",
            fileId: imageKitPayload.fileId,
            url: imageKitPayload.url,
            filePath: imageKitPayload.filePath,
            fileType: file.type.startsWith("video")
              ? "video"
              : file.type.includes("gif")
                ? "gif"
                : "image",
            name: file.name,
          }),
        });

        const savePayload = await saveResponse.json();

        if (!saveResponse.ok) {
          if (currentUploadId) {
            setUploadList((current) =>
              current.map((item) =>
                item.id === currentUploadId
                  ? { ...item, status: "failed", message: savePayload.error ?? "Save failed" }
                  : item
              )
            );
          }
          throw new Error(savePayload.error ?? `Failed to save ${file.name}`);
        }

        uploadedAssets.push({
          ...savePayload.mediaAsset,
          transformation: "original",
          thumbnailUrl:
            savePayload.mediaAsset.type === "image"
              ? buildImageKitTransformationUrl(savePayload.mediaAsset.url, "original")
              : savePayload.mediaAsset.url,
          localPreviewUrl: URL.createObjectURL(file),
        });

        if (currentUploadId) {
          setUploadList((current) =>
            current.map((item) =>
              item.id === currentUploadId
                ? { ...item, status: "uploaded", message: "Saved to ImageKit and attached to composer" }
                : item
            )
          );
        }

        setProgress(Math.round(((index + 1) / files.length) * 100));
      }

      onChange((currentAssets) => [...currentAssets, ...uploadedAssets]);
      toast.success("Media uploaded successfully.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
      setProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const updateTransformation = (assetId: string, transformation: ImageTransformMode, prompt?: string) => {
    onChange(
      mediaAssets.map((asset) => {
        if (asset.id !== assetId || asset.type !== "image") return asset;

        return {
          ...asset,
          transformation,
          transformationPrompt: prompt,
          thumbnailUrl: buildImageKitTransformationUrl(asset.url, transformation, prompt),
        };
      })
    );
  };

  const removeAsset = (assetId: string) => {
    onChange((currentAssets) => currentAssets.filter((asset) => asset.id !== assetId));
  };

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Media</h2>
      </div>

      {uploading ? (
        <div className="rounded-2xl border bg-card p-4">
          <div className="mb-2 flex items-center gap-2 text-sm font-medium">
            <Loader2 className="size-4 animate-spin" />
            Uploading media
          </div>
          <Progress value={progress} />
        </div>
      ) : null}

      {uploadList.length > 0 && uploadList.some((item) => item.status !== "uploaded") ? (
        <div className="rounded-2xl border bg-card p-4">
          <div className="mb-3 text-sm font-medium">Upload status</div>
          <div className="space-y-2">
            {uploadList.filter((item) => item.status !== "uploaded").map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.name}</p>
                  {item.message ? <p className="text-xs text-muted-foreground">{item.message}</p> : null}
                </div>
                <div className="flex items-center gap-2 text-xs font-medium">
                  {item.status === "uploading" ? (
                    <>
                      <Loader2 className="size-4 animate-spin text-amber-500" />
                      <span className="text-amber-600">Uploading</span>
                    </>
                  ) : item.status === "uploaded" ? (
                    <>
                      <CheckCircle2 className="size-4 text-emerald-600" />
                      <span className="text-emerald-600">Uploaded</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="size-4 text-destructive" />
                      <span className="text-destructive">Failed</span>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {mediaAssets.map((asset) => (
          <div key={asset.id} className="group relative aspect-square overflow-hidden rounded-3xl border-2 border-muted bg-card shadow-sm transition-all hover:border-primary/40 hover:shadow-md">
            <div className="relative h-full w-full bg-muted/30">
              {asset.type === "video" ? (
                <video src={asset.url} className="h-full w-full object-cover" />
              ) : (
                <Image
                  src={asset.thumbnailUrl ?? asset.localPreviewUrl ?? asset.url}
                  alt={asset.name ?? "Uploaded media"}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                  unoptimized
                />
              )}
              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="absolute right-2 top-2 z-10 flex flex-col gap-2 scale-0 group-hover:scale-100 transition-transform duration-300">
              <button
                type="button"
                onClick={() => removeAsset(asset.id)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-destructive shadow-lg hover:bg-white transition-colors"
                title="Remove media"
              >
                <Trash2 className="size-4" />
              </button>
              {asset.type === "image" && (
                <button
                  type="button"
                  onClick={() => setEditingAssetId(asset.id)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-primary shadow-lg hover:bg-white transition-colors"
                  title="AI Edit"
                >
                  <Wand2 className="size-4" />
                </button>
              )}
            </div>
            <div className="absolute bottom-2 left-2 z-10 px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-sm text-[10px] font-bold text-white uppercase tracking-wider">
              {asset.type}
            </div>
          </div>
        ))}

        <div className="relative aspect-square flex flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed border-primary/20 bg-primary/5 text-center transition-all hover:bg-primary/10 hover:border-primary/40 group">
          <div className="space-y-2 p-4">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-transform group-hover:scale-110">
              <UploadCloud className="size-6" />
            </div>
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-primary">Upload</div>
              <div className="text-[10px] text-muted-foreground font-medium">PNG, JPG, MP4</div>
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,video/*"
            className="absolute inset-0 cursor-pointer opacity-0"
            onChange={(event) => uploadFiles(event.target.files)}
          />
        </div>
      </div>

      {/* Per-Media AI Transformation Dialog */}
      <Dialog open={!!editingAssetId} onOpenChange={(open) => !open && setEditingAssetId(null)}>
        <DialogContent className="sm:max-w-4xl overflow-hidden p-0 gap-0 border-none bg-background/95 backdrop-blur-2xl shadow-2xl">
          <div className="grid md:grid-cols-[1fr_320px] max-h-[min(800px,calc(100vh-4rem))] overflow-hidden">
            {/* Preview Side */}
            <div className="relative bg-[#0a0a0f] flex items-center justify-center p-8 border-b md:border-b-0 md:border-r">
              {editingAsset && (
                <div className="relative aspect-square w-full max-w-[400px] overflow-hidden rounded-[32px] border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] bg-black/40">
                  <Image
                    src={buildImageKitTransformationUrl(
                      editingAsset.url,
                      editingAsset.transformation || "original",
                      editingAsset.transformationPrompt
                    )}
                    alt="Transformation preview"
                    fill
                    className={cn(
                      "object-contain p-4 transition-opacity duration-300",
                      isTransforming ? "opacity-20" : "opacity-100"
                    )}
                    unoptimized
                    onLoad={() => setIsTransforming(false)}
                  />
                  
                  {isTransforming && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/40 backdrop-blur-sm">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/20 text-primary">
                        <Loader2 className="size-6 animate-spin" />
                      </div>
                      <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary animate-pulse">
                        AI Processing...
                      </div>
                    </div>
                  )}

                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-background/80 backdrop-blur-xl border border-white/10 rounded-full text-[10px] font-bold text-foreground uppercase tracking-[0.2em] shadow-lg whitespace-nowrap">
                    {editingAsset.transformation || "Original"} PREVIEW
                  </div>
                </div>
              )}
            </div>

            {/* Tools Side */}
            <div className="flex flex-col h-full bg-background/50">
              {/* Header */}
              <div className="p-6 border-b border-white/5 space-y-1">
                <div className="flex items-center gap-2 mb-1">
                  <div className="flex h-5 w-5 items-center justify-center rounded-lg bg-primary/20 text-primary">
                    <Sparkles className="size-3" />
                  </div>
                  <h3 className="font-bold font-heading text-lg">AI Magic Tools</h3>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">Precision enhancements powered by Gemini AI.</p>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">
                <section className="space-y-4">
                  <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground/60">Creative Mode</span>
                  <div className="grid gap-2.5">
                    {[
                      { id: "original", label: "Restore Original", icon: Trash2 },
                      { id: "bg-remove", label: "Remove Background", icon: Sparkles },
                      { id: "smart-crop", label: "Smart Auto-Focus", icon: Focus },
                      { id: "upscale", label: "Upscale & Enhance", icon: Wand2 },
                    ].map((mode) => {
                      const isActive = editingAsset?.transformation === mode.id;
                      return (
                        <Button
                          key={mode.id}
                          variant={isActive ? "default" : "outline"}
                          className={cn(
                            "group justify-start h-12 rounded-2xl text-[13px] font-bold transition-all duration-300",
                            isActive 
                              ? "shadow-lg shadow-primary/20 border-primary" 
                              : "border-white/5 bg-white/[0.02] hover:bg-white/[0.05]"
                          )}
                          onClick={() => {
                            setIsTransforming(true);
                            updateTransformation(editingAssetId!, mode.id as ImageTransformMode);
                          }}
                        >
                          <div className={cn(
                            "flex h-8 w-8 items-center justify-center rounded-xl mr-3 transition-colors",
                            isActive ? "bg-white/20" : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                          )}>
                            <mode.icon className="size-4" />
                          </div>
                          {mode.label}
                        </Button>
                      );
                    })}
                  </div>
                </section>

                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground/60">Professional Retouch</span>
                    <Badge variant="outline" className="text-[10px] border-amber-500/20 text-amber-500 bg-amber-500/5 px-2">PRO</Badge>
                  </div>
                  <Button
                    variant={editingAsset?.transformation === "restore" ? "default" : "outline"}
                    className={cn(
                      "w-full h-12 rounded-2xl text-[13px] font-bold transition-all duration-500",
                      editingAsset?.transformation === "restore"
                        ? "bg-gradient-to-r from-primary to-purple-600 shadow-xl shadow-primary/20"
                        : "border-white/10 bg-white/[0.02] hover:border-primary/40"
                    )}
                    onClick={() => {
                      setIsTransforming(true);
                      updateTransformation(editingAssetId!, "restore");
                    }}
                  >
                    {isTransforming && editingAsset?.transformation === "restore" ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
                    Apply HD AI Retouch
                  </Button>
                </section>
              </div>

              {/* Fixed Footer */}
              <div className="p-6 border-t border-white/5 bg-white/[0.02] backdrop-blur-sm">
                <Button 
                  className="w-full h-12 rounded-2xl font-bold text-sm shadow-2xl shadow-primary/30 transition-all hover:scale-[1.02] active:scale-[0.98]" 
                  onClick={() => setEditingAssetId(null)}
                >
                  Save Changes
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
