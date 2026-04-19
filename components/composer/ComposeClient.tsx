"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, Send, ChevronLeft, Layout } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { AICaptionGenerator } from "@/components/composer/AICaptionGenerator";
import { ContentEditor } from "@/components/composer/ContentEditor";
import { MediaUpload } from "@/components/composer/MediaUpload";
import { PlatformSelector } from "@/components/composer/PlatformSelector";
import { PreviewPanel } from "@/components/composer/PreviewPanel";
import { ScheduleControls } from "@/components/composer/ScheduleControls";
import type { ConnectedPlatformAccount, UploadedMediaAsset } from "@/components/composer/types";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { getStrictestLimit } from "@/lib/composer/platforms";

import { PLAN_LIMITS } from "@/lib/billing/plans";
import { UpgradePrompt } from "@/components/billing/UpgradePrompt";

interface ComposeClientProps {
  connectedAccounts: ConnectedPlatformAccount[];
  plan: "free" | "pro" | "business";
  scheduledPostsCount: number;
}

export function ComposeClient({ 
  connectedAccounts, 
  plan, 
  scheduledPostsCount 
}: ComposeClientProps) {
  const router = useRouter();
  const [selectedPlatforms, setSelectedPlatforms] = useState<ConnectedPlatformAccount["platform"][]>([]);
  const [content, setContent] = useState("");
  const [mediaAssets, setMediaAssets] = useState<UploadedMediaAsset[]>([]);
  const [scheduleMode, setScheduleMode] = useState<"now" | "schedule">("now");
  const [scheduledDate, setScheduledDate] = useState<Date>();
  const [scheduledTime, setScheduledTime] = useState("");
  const [timezone, setTimezone] = useState("Detecting timezone...");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const strictestLimit = useMemo(
    () => getStrictestLimit(selectedPlatforms),
    [selectedPlatforms]
  );

  const planLimit = PLAN_LIMITS[plan]?.maxScheduledPosts ?? 10;
  const isAtLimit = scheduledPostsCount >= planLimit && plan === "free";

  const handleSubmit = async (action: "draft" | "publish" | "schedule") => {
    if (selectedPlatforms.length === 0) {
      toast.error("Select at least one connected platform.");
      return;
    }

    if (!content.trim()) {
      toast.error("Write a caption before publishing.");
      return;
    }

    if (strictestLimit && content.length > strictestLimit) {
      toast.error("Your caption exceeds the strictest selected platform limit.");
      return;
    }

    const requiresScheduleDetails = action === "schedule";
    let scheduledAt: string | null = null;

    if (requiresScheduleDetails) {
      if (!scheduledDate || !scheduledTime) {
        toast.error("Choose a date and time before scheduling.");
        return;
      }

      const [hours, minutes] = scheduledTime.split(":").map(Number);
      const date = new Date(scheduledDate);
      date.setHours(hours, minutes, 0, 0);

      if (date.getTime() <= Date.now()) {
        toast.error("Scheduled time must be in the future.");
        return;
      }

      scheduledAt = date.toISOString();
    }

    setIsSubmitting(true);

    try {
      const postStatus = action === "schedule" ? "scheduled" : "draft";
      const postResponse = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content,
          platforms: selectedPlatforms,
          mediaIds: mediaAssets.map((asset) => asset.id),
          status: postStatus,
          scheduledAt,
        }),
      });

      const postPayload = await postResponse.json();

      if (!postResponse.ok) {
        throw new Error(postPayload.error ?? "Failed to save post");
      }

      if (action === "schedule" || action === "publish") {
        const publishAt = action === "schedule" ? scheduledAt! : new Date().toISOString();
        const scheduleResponse = await fetch("/api/schedule", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            postId: postPayload.post.id,
            scheduledAt: publishAt,
          }),
        });

        const schedulePayload = await scheduleResponse.json();

        if (!scheduleResponse.ok) {
          throw new Error(schedulePayload.error ?? "Failed to enqueue post");
        }
      }

      toast.success(
        action === "draft"
          ? "Draft saved."
          : action === "schedule"
            ? "Post scheduled."
            : "Post queued for publishing."
      );
      router.push("/dashboard");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (connectedAccounts.length === 0) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-3xl items-center justify-center px-6 py-10">
        <Alert className="border-dashed">
          <AlertTitle>Connect a platform first</AlertTitle>
          <AlertDescription>
            The composer only shows platforms you&apos;ve connected. Add at least one account from your accounts dashboard, then come back to schedule a post.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-muted/30 pb-20 lg:pb-0">
      {/* Premium Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute top-[20%] -right-[10%] w-[30%] h-[50%] bg-blue-500/5 blur-[120px] rounded-full" />
      </div>

      <div className="relative mx-auto max-w-[1600px] h-full">
        {/* Sticky Header */}
        <header className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-background/80 backdrop-blur-md border-b">
          <div className="flex items-center gap-4">
            <Link 
              href="/dashboard"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted/50 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground border"
            >
              <ChevronLeft className="h-5 w-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                <Layout className="h-3 w-3" />
                Dashboard / Compose
              </div>
              <h1 className="text-xl font-bold font-heading">New Publication</h1>
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="rounded-full text-xs font-semibold px-4"
              onClick={() => handleSubmit("draft")}
              disabled={isSubmitting}
            >
              Save Draft
            </Button>
            <Button
              size="sm"
              className="rounded-full text-xs font-semibold px-6"
              onClick={() => handleSubmit(scheduleMode === "schedule" ? "schedule" : "publish")}
              disabled={isSubmitting || (scheduleMode === "schedule" && isAtLimit)}
            >
              {scheduleMode === "schedule" ? <Clock className="mr-2 h-3.5 w-3.5" /> : <Send className="mr-2 h-3.5 w-3.5" />}
              {isSubmitting ? "Processing..." : scheduleMode === "schedule" ? "Schedule" : "Publish"}
            </Button>
          </div>
        </header>

        {isAtLimit && scheduleMode === "schedule" && (
          <div className="px-6 pt-6 -mb-4">
            <UpgradePrompt
              feature="More Scheduled Posts"
              description={`You've reached your free limit of ${planLimit} scheduled posts. Upgrade to Pro to schedule up to 200 posts.`}
              currentPlan="free"
              requiredPlan="pro"
              current={scheduledPostsCount}
              limit={planLimit}
            />
          </div>
        )}

        <div className="grid lg:grid-cols-[1fr_400px] xl:grid-cols-[1fr_480px] h-full gap-0">
          {/* Main Editor Section */}
          <div className="p-6 lg:p-10 lg:border-r bg-background/50">
            <div className="max-w-3xl mx-auto space-y-10 pb-20">
              <PlatformSelector
                connectedAccounts={connectedAccounts}
                selectedPlatforms={selectedPlatforms}
                onChange={setSelectedPlatforms}
              />

              <section className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className="text-xl font-bold font-heading">Engagement Content</h2>
                    <p className="text-sm text-muted-foreground">What do you want to share with your audience today?</p>
                  </div>
                  <AICaptionGenerator
                    plan={plan}
                    selectedPlatforms={selectedPlatforms}
                    onAppend={(generatedText) =>
                      setContent((current) => (current ? `${current}\n\n${generatedText}` : generatedText))
                    }
                    onReplace={setContent}
                  />
                </div>

                <ContentEditor
                  value={content}
                  onChange={setContent}
                  selectedPlatforms={selectedPlatforms}
                />
              </section>

              <MediaUpload mediaAssets={mediaAssets} onChange={setMediaAssets} />

              <ScheduleControls
                scheduleMode={scheduleMode}
                setScheduleMode={setScheduleMode}
                date={scheduledDate}
                setDate={setScheduledDate}
                time={scheduledTime}
                setTime={setScheduledTime}
                timezone={timezone}
                onTimezoneDetected={setTimezone}
              />
            </div>
          </div>

          {/* Sticky Preview Section */}
          <div className="hidden lg:block bg-muted/10">
            <div className="sticky top-[73px] h-[calc(100vh-73px)] p-6 overflow-y-auto custom-scrollbar">
              <div className="flex flex-col gap-4 mb-6">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground/60">
                  <span className="h-1 w-6 bg-primary/40 rounded-full" />
                  Live Preview
                </div>
                <p className="text-xs text-muted-foreground">See how your post looks on different platforms.</p>
              </div>
              <PreviewPanel
                selectedPlatforms={selectedPlatforms}
                content={content}
                mediaAssets={mediaAssets}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Action Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 p-4 bg-background/80 backdrop-blur-xl border-t">
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1 rounded-2xl h-12 font-bold"
            onClick={() => handleSubmit("draft")}
            disabled={isSubmitting}
          >
            Draft
          </Button>
          <Button
            className="flex-[2] rounded-2xl h-12 font-bold shadow-lg shadow-primary/20"
            onClick={() => handleSubmit(scheduleMode === "schedule" ? "schedule" : "publish")}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Processing..." : scheduleMode === "schedule" ? "Schedule Post" : "Publish Now"}
          </Button>
        </div>
      </div>
    </div>
  );
}
