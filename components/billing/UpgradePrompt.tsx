"use client";

import { Lock, Zap, ArrowRight, TrendingUp } from "lucide-react";

interface UpgradePromptProps {
  feature: string;
  description?: string;
  currentPlan: string;
  requiredPlan?: "pro" | "business";
  current?: number;
  limit?: number;
  compact?: boolean;
  className?: string;
}

const PLAN_META = {
  pro: {
    label: "Pro",
    price: "$29/mo",
    color: "from-violet-600 to-purple-600",
    glow: "shadow-violet-500/20",
    badge: "bg-violet-500/10 text-violet-400 border border-violet-500/30",
    buttonClass:
      "bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white shadow-lg shadow-violet-500/25",
  },
  business: {
    label: "Business",
    price: "$79/mo",
    color: "from-amber-500 to-orange-500",
    glow: "shadow-amber-500/20",
    badge: "bg-amber-500/10 text-amber-400 border border-amber-500/30",
    buttonClass:
      "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white shadow-lg shadow-amber-500/25",
  },
};

export function UpgradePrompt({
  feature,
  description,
  currentPlan,
  requiredPlan = "pro",
  current,
  limit,
  compact = false,
  className = "",
}: UpgradePromptProps) {
  const meta = PLAN_META[requiredPlan];
  const hasUsage = current !== undefined && limit !== undefined;

  const handleUpgrade = () => {
    window.location.href = "/dashboard/settings/billing";
  };

  if (compact) {
    return (
      <div
        className={`flex items-center gap-3 rounded-xl border border-border bg-muted/30 px-4 py-3 ${className}`}
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-violet-400">
          <Lock className="h-3.5 w-3.5" />
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground">{feature}</p>
          <p className="text-xs text-muted-foreground">
            Available on {meta.label} plan
          </p>
        </div>
        <button
          onClick={handleUpgrade}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all active:scale-95 ${meta.buttonClass}`}
        >
          Upgrade
          <ArrowRight className="h-3 w-3" />
        </button>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-border bg-card p-6 ${className}`}
    >
      {/* Gradient glow background */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${meta.color} opacity-[0.04] pointer-events-none`}
      />
      <div
        className={`absolute -top-12 -right-12 h-40 w-40 rounded-full bg-gradient-to-br ${meta.color} opacity-10 blur-2xl pointer-events-none`}
      />

      <div className="relative space-y-4">
        {/* Header */}
        <div className="flex items-start gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${meta.color} shadow-lg ${meta.glow}`}
          >
            <Lock className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-foreground">{feature}</h3>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.badge}`}
              >
                {meta.label}
              </span>
            </div>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {description ?? `Upgrade to ${meta.label} to unlock this feature.`}
            </p>
          </div>
        </div>

        {/* Usage bar (if provided) */}
        {hasUsage && (
          <div className="rounded-xl bg-muted/50 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Current usage</span>
              <span className="font-semibold text-foreground">
                {current} / {limit}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${meta.color} transition-all`}
                style={{
                  width: `${Math.min(100, ((current ?? 0) / (limit ?? 1)) * 100)}%`,
                }}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              You&apos;ve reached the {
                currentPlan.charAt(0).toUpperCase() + currentPlan.slice(1)
              }{" "}
              plan limit. Upgrade to continue.
            </p>
          </div>
        )}

        {/* CTA */}
        <button
          onClick={handleUpgrade}
          className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all active:scale-[0.98] ${meta.buttonClass}`}
        >
          <TrendingUp className="h-4 w-4" />
          Upgrade to {meta.label} — {meta.price}
          <ArrowRight className="h-4 w-4 ml-auto" />
        </button>
      </div>
    </div>
  );
}

// Inline gate — wraps children and shows overlay when locked
export function PlanGate({
  allowed,
  feature,
  currentPlan,
  requiredPlan = "pro",
  current,
  limit,
  children,
}: {
  allowed: boolean;
  feature: string;
  currentPlan: string;
  requiredPlan?: "pro" | "business";
  current?: number;
  limit?: number;
  children: React.ReactNode;
}) {
  if (allowed) return <>{children}</>;
  return (
    <UpgradePrompt
      feature={feature}
      currentPlan={currentPlan}
      requiredPlan={requiredPlan}
      current={current}
      limit={limit}
    />
  );
}
