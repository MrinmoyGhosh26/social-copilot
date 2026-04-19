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
          currentPeriodEnd: subscription.currentPeriodEnd ? new Date(subscription.currentPeriodEnd * 1000) : null
        } : null}
        debugData={subscription ? JSON.stringify(subscription) : "No active subscription data found."}
      />
    </div>
  );
}
