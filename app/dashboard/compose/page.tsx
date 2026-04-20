import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { and, eq, sql } from "drizzle-orm";
import { ComposeClient } from "@/components/composer/ComposeClient";
import type { ConnectedPlatformAccount } from "@/components/composer/types";
import { db } from "@/lib/db";
import { connectedAccounts, posts } from "@/lib/db/schema";
import { getOrCreateDbUser, getUserPlan } from "@/lib/db/user";
import { isComposerPlatform } from "@/lib/composer/platforms";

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

  const connected = composerAccounts.reduce<ConnectedPlatformAccount[]>(
    (acc, account) => {
      if (!isComposerPlatform(account.platform)) return acc;

      acc.push({
        id: account.id,
        platform: account.platform,
        username: account.platformUsername ?? null,
      });
      return acc;
    },
    []
  );

  return (
    <ComposeClient
      connectedAccounts={connected}
      plan={plan}
      scheduledPostsCount={scheduledCountResult[0]?.count ?? 0}
    />
  );
}
