import { auth, clerkClient } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, connectedAccounts } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { ReactNode } from "react";
import { Sidebar } from "@/components/dashboard/Sidebar";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const { userId: clerkId } = await auth();

  let connectedCount = 0;
  let plan = "free";

  if (clerkId) {
    const client = await clerkClient();
    const user = await db.query.users.findFirst({
      where: eq(users.clerkId, clerkId),
    });

    if (user) {
      // Fetch both connections and Clerk subscription
      const [connections, clerkSubscription] = await Promise.all([
        db.query.connectedAccounts.findMany({
          where: eq(connectedAccounts.userId, user.id),
        }),
        client.billing.getUserBillingSubscription(clerkId).catch(() => null),
      ]);

      connectedCount = connections.length;
      
      if (clerkSubscription) {
        const str = JSON.stringify(clerkSubscription).toLowerCase();
        if (str.includes("business") || str.includes("enterprise")) {
          plan = "business";
        } else if (str.includes("pro") || str.includes("premium")) {
          plan = "pro";
        }
      }
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Sidebar connectedCount={connectedCount} plan={plan} />
      <div className="ml-56 flex flex-col min-h-screen">
        {children}
      </div>
    </div>
  );
}
