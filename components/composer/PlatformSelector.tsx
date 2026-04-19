"use client";

import { Checkbox } from "@/components/ui/checkbox";
import type { ConnectedPlatformAccount } from "@/components/composer/types";
import {
  PLATFORM_METADATA,
  getStrictestLimit,
} from "@/lib/composer/platforms";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface PlatformSelectorProps {
  selectedPlatforms: ConnectedPlatformAccount["platform"][];
  onChange: (platforms: ConnectedPlatformAccount["platform"][]) => void;
  connectedAccounts: ConnectedPlatformAccount[];
}

export function PlatformSelector({
  selectedPlatforms,
  onChange,
  connectedAccounts,
}: PlatformSelectorProps) {
  const strictestLimit = getStrictestLimit(selectedPlatforms);

  const handleToggle = (platform: ConnectedPlatformAccount["platform"]) => {
    if (selectedPlatforms.includes(platform)) {
      onChange(selectedPlatforms.filter((value) => value !== platform));
      return;
    }

    onChange([...selectedPlatforms, platform]);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold font-heading">Target Platforms</h2>
          <p className="text-sm text-muted-foreground">Select where you want to publish this content.</p>
        </div>
        {selectedPlatforms.length > 0 && (
          <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 rounded-full px-4 py-1">
            {strictestLimit ? `Max ${strictestLimit} chars` : "Unlimited chars"}
          </Badge>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {connectedAccounts.map((account) => {
          const meta = PLATFORM_METADATA[account.platform];
          const Icon = meta.icon;
          const isSelected = selectedPlatforms.includes(account.platform);

          return (
            <label
              key={account.id}
              className={cn(
                "group relative flex cursor-pointer items-center gap-4 rounded-3xl border-2 p-4 transition-all duration-300",
                isSelected
                  ? "border-primary bg-primary/5 shadow-[0_0_20px_rgba(var(--primary),0.1)]"
                  : "border-muted bg-card/50 hover:border-primary/20 hover:bg-muted/50"
              )}
            >
              <div className="flex-1 flex items-center gap-4 min-w-0">
                <div className={cn(
                  "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-all duration-300",
                  isSelected ? "bg-primary text-primary-foreground scale-110" : "bg-muted text-muted-foreground"
                )}>
                  <Icon className="h-6 w-6" />
                </div>
                
                <div className="min-w-0 flex-1 space-y-0.5">
                  <span className="block font-bold truncate">
                    {meta.label}
                  </span>
                  <p className="text-xs text-muted-foreground truncate font-medium">
                    {account.username ? `@${account.username}` : "Connected"}
                  </p>
                </div>
              </div>

              <div className={cn(
                "flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all duration-300",
                isSelected ? "border-primary bg-primary text-primary-foreground" : "border-muted"
              )}>
                {isSelected && <svg className="h-4 w-4 fill-none stroke-current stroke-[3] transition-all" viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5" /></svg>}
              </div>

              <input
                type="checkbox"
                className="sr-only"
                checked={isSelected}
                onChange={() => handleToggle(account.platform)}
              />
            </label>
          );
        })}
      </div>
    </section>
  );
}
