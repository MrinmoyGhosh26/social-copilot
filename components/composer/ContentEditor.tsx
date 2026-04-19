"use client";

import { useEffect, useMemo, useRef } from "react";
import { AlertTriangle } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { PLATFORM_LIMITS, PLATFORM_METADATA } from "@/lib/composer/platforms";
import { cn } from "@/lib/utils";

interface ContentEditorProps {
  value: string;
  onChange: (val: string) => void;
  selectedPlatforms: (keyof typeof PLATFORM_LIMITS)[];
}

const TAG_PATTERN = /([#@][\w.-]+)/g;

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function highlightContent(value: string) {
  const escaped = escapeHtml(value || " ");
  return escaped.replace(TAG_PATTERN, '<mark class="rounded bg-amber-200/80 px-0.5 text-amber-950">$1</mark>');
}

export function ContentEditor({
  value,
  onChange,
  selectedPlatforms,
}: ContentEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = "0px";
    textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
  }, [value]);

  const warnings = useMemo(
    () =>
      selectedPlatforms
        .filter((platform) => value.length > PLATFORM_LIMITS[platform])
        .map((platform) => ({
          platform,
          overBy: value.length - PLATFORM_LIMITS[platform],
        })),
    [selectedPlatforms, value.length]
  );

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-3xl border bg-card">
        <div
          aria-hidden="true"
          className="pointer-events-none min-h-[220px] whitespace-pre-wrap break-words px-6 py-5 font-mono text-[15px] leading-relaxed text-foreground"
          dangerouslySetInnerHTML={{ __html: `${highlightContent(value)}<br />` }}
        />
        <Textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="What's on your mind? Type / to use AI tips..."
          className="absolute inset-0 min-h-[220px] w-full resize-none border-0 bg-transparent px-6 py-5 font-mono text-[15px] leading-relaxed text-transparent shadow-none caret-foreground outline-none focus-visible:ring-0 placeholder:text-muted-foreground/50 transition-all"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 px-2">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground/70">
          <span className="h-1.5 w-1.5 rounded-full bg-primary/40 animate-pulse" />
          Supports hashtags and mentions
        </div>
        
        <div className="flex items-center gap-3">
          <span className={cn(
            "text-sm font-bold tracking-tight transition-colors",
            warnings.length > 0 ? "text-destructive" : "text-muted-foreground"
          )}>
            {value.length} characters
          </span>
          
          {selectedPlatforms.length > 0 && (() => {
            const limit = Math.min(...selectedPlatforms.map(p => PLATFORM_LIMITS[p]));
            const percentage = Math.min((value.length / limit) * 100, 100);
            const isOver = value.length > limit;
            const isWarning = value.length > limit * 0.85;

            return (
              <div className="relative h-6 w-6">
                <svg className="h-full w-full -rotate-90 transform">
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    className="text-muted/30"
                  />
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeDasharray={62.8}
                    strokeDashoffset={62.8 - (62.8 * percentage) / 100}
                    className={cn(
                      "transition-all duration-300",
                      isOver ? "text-destructive" : isWarning ? "text-amber-500" : "text-primary"
                    )}
                    strokeLinecap="round"
                  />
                </svg>
                {isOver && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="h-1 w-1 rounded-full bg-destructive animate-ping" />
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      </div>

      {selectedPlatforms.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {selectedPlatforms.map((platform) => {
            const meta = PLATFORM_METADATA[platform];
            const remaining = PLATFORM_LIMITS[platform] - value.length;
            const progress = (value.length / PLATFORM_LIMITS[platform]) * 100;

            return (
              <div
                key={platform}
                className={cn(
                  "relative overflow-hidden rounded-2xl border p-4 transition-all",
                  remaining < 0 
                    ? "border-destructive/20 bg-destructive/5 shadow-[0_0_15px_rgba(var(--destructive),0.05)]" 
                    : "border-muted bg-card shadow-sm hover:border-primary/20"
                )}
              >
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <meta.icon className={cn("h-4 w-4", remaining < 0 ? "text-destructive" : "text-primary/60")} />
                    <span className="font-bold text-xs uppercase tracking-wider">{meta.label}</span>
                  </div>
                  <span className={cn(
                    "text-xs font-bold font-mono px-2 py-0.5 rounded-full border",
                    remaining < 0 
                      ? "text-destructive border-destructive/20 bg-destructive/10" 
                      : "text-muted-foreground bg-muted border-transparent"
                  )}>
                    {remaining >= 0 ? `${remaining} LEFT` : `${Math.abs(remaining)} OVER`}
                  </span>
                </div>
                {/* Visual Progress Bar */}
                <div className="absolute left-0 bottom-0 h-1 bg-muted w-full">
                  <div 
                    className={cn(
                      "h-full transition-all duration-300",
                      remaining < 0 ? "bg-destructive" : progress > 85 ? "bg-amber-500" : "bg-primary"
                    )}
                    style={{ width: `${Math.min(progress, 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {warnings.length > 0 && (
        <div className="rounded-2xl border border-destructive/25 bg-destructive/5 p-3 text-sm text-destructive">
          <div className="mb-1 flex items-center gap-2 font-medium">
            <AlertTriangle className="size-4" />
            Character limit warnings
          </div>
          <div className="space-y-1">
            {warnings.map(({ platform, overBy }) => (
              <p key={platform}>
                {PLATFORM_METADATA[platform].label} is over by {overBy} characters.
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
