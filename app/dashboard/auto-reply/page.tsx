import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { AutoReplyClient } from "@/components/auto-reply/AutoReplyClient";
import { db } from "@/lib/db";
import { connectedAccounts } from "@/lib/db/schema";
import { getOrCreateDbUser, getUserPlan } from "@/lib/db/user";

export default async function AutoReplyPage() {
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    redirect("/sign-in");
  }

  const user = await getOrCreateDbUser(clerkId);
  const [accounts, plan] = await Promise.all([
    db.query.connectedAccounts.findMany({
      where: eq(connectedAccounts.userId, user.id),
    }),
    getUserPlan(user.id),
  ]);

  const connected = accounts.map((account) => ({
    id: account.id,
    platform: account.platform,
    username: account.platformUsername ?? null,
  }));

  return <AutoReplyClient connectedAccounts={connected} plan={plan} />;
}
