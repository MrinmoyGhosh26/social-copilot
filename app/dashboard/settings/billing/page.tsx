import { auth, clerkClient } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { BillingClient } from "@/components/billing/BillingClient";

export default async function BillingPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const client = await clerkClient();
  const subscription = await client.billing.getUserBillingSubscription(userId).catch(() => null);

  let currentPlan: "free" | "pro" | "business" = "free";
  
  if (subscription) {
    const str = JSON.stringify(subscription).toLowerCase();
    if (str.includes("business") || str.includes("enterprise")) {
      currentPlan = "business";
    } else if (str.includes("pro") || str.includes("premium")) {
      currentPlan = "pro";
    }
  }

  const subscriptionData = subscription as Record<string, unknown> | null;
  const rawPeriodEnd =
    (subscriptionData?.currentPeriodEnd as number | string | undefined) ??
    (subscriptionData?.current_period_end as number | string | undefined) ??
    (subscriptionData?.periodEnd as number | string | undefined);

  const parsedPeriodEnd =
    typeof rawPeriodEnd === "number"
      ? new Date(rawPeriodEnd * 1000)
      : typeof rawPeriodEnd === "string"
        ? new Date(rawPeriodEnd)
        : null;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium">Billing & Plans</h3>
        <p className="text-sm text-muted-foreground">
          Manage your subscription and billing details safely through Clerk Checkout.
        </p>
      </div>
      <BillingClient 
        currentPlan={currentPlan}
        subscription={subscription ? {
          status: subscription.status || "active",
          currentPeriodEnd: parsedPeriodEnd
        } : null}
        debugData={subscription ? JSON.stringify(subscription) : "No active subscription data found."}
      />
    </div>
  );
}
