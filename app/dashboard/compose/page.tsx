import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { and, eq, sql } from "drizzle-orm";
import { ComposeClient } from "@/components/composer/ComposeClient";
import { db } from "@/lib/db";
import { connectedAccounts, posts } from "@/lib/db/schema";
import { getOrCreateDbUser, getUserPlan } from "@/lib/db/user";

export default async function ComposePage() {
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    redirect("/sign-in");
  }

  const user = await getOrCreateDbUser(clerkId);

  const [composerAccounts, plan, scheduledCountResult] = await Promise.all([
    db.query.connectedAccounts.findMany({
      where: eq(connectedAccounts.userId, user.id),
    }),
    getUserPlan(user.id),
    db
      .select({ count: sql<number>`count(*)` })
      .from(posts)
      .where(and(eq(posts.userId, user.id), eq(posts.status, "scheduled"))),
  ]);

  const connected = composerAccounts.map((account) => ({
    id: account.id,
    platform: account.platform,
    username: account.platformUsername ?? null,
  }));

  return (
    <ComposeClient
      connectedAccounts={connected}
      plan={plan}
      scheduledPostsCount={scheduledCountResult[0]?.count ?? 0}
    />
  );
}
