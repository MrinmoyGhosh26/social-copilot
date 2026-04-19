"use client";

import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@clerk/nextjs";
import { PLAN_LIMITS } from "@/lib/billing/plans";
import type { ComposerPlatformId } from "@/lib/composer/platforms";

interface AICaptionGeneratorProps {
  plan: "free" | "pro" | "business";
  onAppend: (caption: string) => void;
  onReplace: (caption: string) => void;
  selectedPlatforms: ComposerPlatformId[];
}

export function AICaptionGenerator({
  plan,
  onAppend,
  onReplace,
  selectedPlatforms,
}: AICaptionGeneratorProps) {
  const { has } = useAuth();
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [generated, setGenerated] = useState("");
  const [loading, setLoading] = useState(false);

  // Use Clerk's has() method for feature gating, 
  // falling back to local plan limits if Clerk features aren't configured yet.
  const canUseAi = has?.({ permission: "ai_caption" }) || PLAN_LIMITS[plan].aiCaptionAccess;

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setLoading(true);

    try {
      const response = await fetch("/api/ai/caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          platforms: selectedPlatforms,
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? "Failed to generate caption");
      }

      setGenerated(payload.caption);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to generate caption");
    } finally {
      setLoading(false);
    }
  };

  const closeAndReset = () => {
    setOpen(false);
    setPrompt("");
    setGenerated("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button 
            variant="outline" 
            className="relative group overflow-hidden border-primary/20 hover:border-primary/40 transition-all duration-500 rounded-2xl px-6"
          />
        }
      >
        {/* Animated Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-purple-500/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 animate-gradient-x" />
        
        <div className="relative flex items-center gap-2 font-bold text-xs uppercase tracking-widest transition-transform group-hover:scale-105">
          <Sparkles className="size-4 text-primary animate-pulse" />
          <span>AI Assist</span>
        </div>
      </DialogTrigger>

      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="size-5 text-amber-500" />
            AI Post Writer
          </DialogTitle>
          <DialogDescription>
            Draft a caption and hashtags with Gemini, then insert it into the composer or replace the current draft.
          </DialogDescription>
        </DialogHeader>

        {!canUseAi ? (
          <Alert>
            <AlertTitle>Upgrade required</AlertTitle>
            <AlertDescription>
              AI-assisted writing is available on Pro and Business plans. Upgrade your plan to generate captions and full post drafts here.
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="ai-prompt">
                What should the post say?
              </label>
              <Textarea
                id="ai-prompt"
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder="Launch update, product teaser, event recap, educational carousel..."
                className="min-h-28 resize-none"
              />
            </div>

            {generated ? (
              <div className="space-y-2">
                <p className="text-sm font-medium">Generated draft</p>
                <div className="max-h-80 overflow-y-auto rounded-2xl border bg-muted/30 p-4 text-sm whitespace-pre-wrap">
                  {generated}
                </div>
              </div>
            ) : null}
          </div>
        )}

        <DialogFooter className="flex-wrap gap-2">
          {!canUseAi ? (
            <Button onClick={closeAndReset}>Close</Button>
          ) : generated ? (
            <>
              <Button variant="outline" onClick={handleGenerate} disabled={loading}>
                {loading ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
                Regenerate
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  onAppend(generated);
                  closeAndReset();
                }}
              >
                Insert below
              </Button>
              <Button
                onClick={() => {
                  onReplace(generated);
                  closeAndReset();
                }}
              >
                Use as post
              </Button>
            </>
          ) : (
            <Button onClick={handleGenerate} disabled={loading || !prompt.trim()}>
              {loading ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Sparkles className="mr-2 size-4" />}
              Generate draft
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
