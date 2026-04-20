// Plan feature limits for Social Copilot subscription tiers

export type Plan = "free" | "pro" | "business";

export interface PlanLimits {
  maxConnectedAccounts: number;
  maxScheduledPosts: number;
  maxAutoReplyRules: number;
  aiCaptionAccess: boolean;
  analyticsAccess: boolean;
  teamMembers: number;
  mediaStorageGB: number;
  csvExportAccess: boolean;
}

export const PLAN_LIMITS: Record<Plan, PlanLimits> = {
  free: {
    maxConnectedAccounts: 2,
    maxScheduledPosts: 10,
    maxAutoReplyRules: 2,
    aiCaptionAccess: false,
    analyticsAccess: false,
    teamMembers: 1,
    mediaStorageGB: 1,
    csvExportAccess: false,
  },
  pro: {
    maxConnectedAccounts: 5,
    maxScheduledPosts: 999999,
    maxAutoReplyRules: 999999,
    aiCaptionAccess: true,
    analyticsAccess: true,
    teamMembers: 5,
    mediaStorageGB: 25,
    csvExportAccess: false,
  },
  business: {
    maxConnectedAccounts: 999999,
    maxScheduledPosts: 999999,
    maxAutoReplyRules: 999999,
    aiCaptionAccess: true,
    analyticsAccess: true,
    teamMembers: 999999,
    mediaStorageGB: 100,
    csvExportAccess: true,
  },
} as const;

export const PLAN_DISPLAY: Record<
  Plan,
  { label: string; color: string; badge: string }
> = {
  free: {
    label: "Free",
    color: "text-muted-foreground",
    badge: "bg-muted text-muted-foreground",
  },
  pro: {
    label: "Pro",
    color: "text-violet-500",
    badge: "bg-violet-500/10 text-violet-500 border border-violet-500/20",
  },
  business: {
    label: "Business",
    color: "text-amber-500",
    badge: "bg-amber-500/10 text-amber-500 border border-amber-500/20",
  },
};

export const PLAN_PRICES: Record<
  Plan,
  { monthly: number; annual: number; checkoutUrl?: string }
> = {
  free: { monthly: 0, annual: 0 },
  pro: {
    monthly: 8.99,
    annual: 8.99,
    checkoutUrl: "https://clerk.social-copilot.app/billing/pro", // Placeholder
  },
  business: {
    monthly: 79,
    annual: 59,
    checkoutUrl: "https://clerk.social-copilot.app/billing/business", // Placeholder
  },
};

export function getPlanLimit(plan: string, feature: keyof PlanLimits) {
  const safePlan = (plan as Plan) in PLAN_LIMITS ? (plan as Plan) : "free";
  return PLAN_LIMITS[safePlan][feature];
}

export function isUnlimited(value: number): boolean {
  return value >= 999999;
}

export function formatLimit(value: number): string {
  return isUnlimited(value) ? "Unlimited" : value.toString();
}

export const PLAN_GRADIENT: Record<Plan, string> = {
  free: "from-slate-500 to-slate-600",
  pro: "from-violet-600 to-purple-600",
  business: "from-amber-500 to-orange-500",
};

export const PLAN_GLOW: Record<Plan, string> = {
  free: "",
  pro: "shadow-violet-500/20",
  business: "shadow-amber-500/20",
};

