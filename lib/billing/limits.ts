import { db } from "@/lib/db";
import { autoReplyRules, subscriptions } from "@/lib/db/schema";
import { eq, count } from "drizzle-orm";

export const PLAN_LIMITS = {
  free: {
    maxAutoReplyRules: 2,
  },
  pro: {
    maxAutoReplyRules: 5,
  },
  business: {
    maxAutoReplyRules: 999999, // Unlimited
  },
} as const;

export async function canCreateAutoReplyRule(userId: string) {
  // 1. Get user's subscription plan
  const subscription = await db.query.subscriptions.findFirst({
    where: eq(subscriptions.userId, userId),
  });

  const plan = (subscription?.plan as keyof typeof PLAN_LIMITS) || "free";
  const limit = PLAN_LIMITS[plan].maxAutoReplyRules;


  // 2. Count existing rules
  const [result] = await db
    .select({ value: count() })
    .from(autoReplyRules)
    .where(eq(autoReplyRules.userId, userId));

  const currentCount = result.value;

  return {
    canCreate: currentCount < limit,
    limit,
    current: currentCount,
    plan,
  };
}
