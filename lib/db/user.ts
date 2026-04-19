import { currentUser } from "@clerk/nextjs/server";
import { eq, desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { subscriptions, users } from "@/lib/db/schema";

export async function getOrCreateDbUser(clerkId: string) {
  const user = await db.query.users.findFirst({
    where: eq(users.clerkId, clerkId),
  });

  if (user) {
    return user;
  }

  const clerkUser = await currentUser();
  if (!clerkUser) {
    throw new Error("Unable to load Clerk user");
  }

  const [createdUser] = await db
    .insert(users)
    .values({
      clerkId,
      email: clerkUser.emailAddresses[0]?.emailAddress ?? "",
      name: [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || null,
      avatarUrl: clerkUser.imageUrl,
    })
    .returning();

  return createdUser;
}

export async function getUserPlan(userId: string) {
  const subscription = await db.query.subscriptions.findFirst({
    where: eq(subscriptions.userId, userId),
    orderBy: [desc(subscriptions.createdAt)],
  });

  return subscription?.plan ?? "free";
}
