import { db } from "@/lib/db";
import {
  autoReplyRules,
  connectedAccounts,
  posts,
  subscriptions,
} from "@/lib/db/schema";
import { and, count, eq, gte } from "drizzle-orm";
import { PLAN_LIMITS, type Plan, type PlanLimits } from "./plans";

export type PlanFeature = keyof PlanLimits;

export interface PlanLimitResult {
  allowed: boolean;
  limit: number | boolean;
  current: number | boolean;
  plan: Plan;
}

async function getUserPlan(userId: string): Promise<Plan> {
  const subscription = await db.query.subscriptions.findFirst({
    where: eq(subscriptions.userId, userId),
    orderBy: (s, { desc }) => [desc(s.createdAt)],
  });
  const plan = subscription?.plan ?? "free";
  return plan as Plan;
}

async function getCurrentUsage(
  userId: string,
  feature: PlanFeature
): Promise<number | boolean> {
  switch (feature) {
    case "maxConnectedAccounts": {
      const [row] = await db
        .select({ value: count() })
        .from(connectedAccounts)
        .where(eq(connectedAccounts.userId, userId));
      return row?.value ?? 0;
    }
    case "maxAutoReplyRules": {
      const [row] = await db
        .select({ value: count() })
        .from(autoReplyRules)
        .where(eq(autoReplyRules.userId, userId));
      return row?.value ?? 0;
    }
    case "maxScheduledPosts": {
      const [row] = await db
        .select({ value: count() })
        .from(posts)
        .where(
          and(
            eq(posts.userId, userId),
            eq(posts.status, "scheduled")
          )
        );
      return row?.value ?? 0;
    }
    case "aiCaptionAccess":
    case "analyticsAccess":
      // Boolean features — current = whether they have it
      return true;
    default:
      return 0;
  }
}

export async function checkPlanLimit(
  userId: string,
  feature: PlanFeature
): Promise<PlanLimitResult> {
  const plan = await getUserPlan(userId);
  const limits = PLAN_LIMITS[plan];
  const limit = limits[feature];

  const current = await getCurrentUsage(userId, feature);

  let allowed: boolean;
  if (typeof limit === "boolean") {
    // e.g. aiCaptionAccess — allowed if plan has it
    allowed = limit === true;
  } else {
    const numLimit = limit as number;
    const numCurrent = current as number;
    // Unlimited check
    allowed = numLimit >= 999999 || numCurrent < numLimit;
  }

  return { allowed, limit, current, plan };
}
