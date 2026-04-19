import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getOrCreateDbUser } from "@/lib/db/user";

const profileSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  timezone: z.string().min(1).max(100).optional(),
  notifyOnFailure: z.boolean().optional(),
  notifyWeeklyDigest: z.boolean().optional(),
});

export async function PATCH(req: NextRequest) {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { name, timezone, notifyOnFailure, notifyWeeklyDigest } = parsed.data;

  // Get internal user
  const dbUser = await getOrCreateDbUser(clerkId);

  // Build update object
  const updatePayload: Partial<{
    name: string;
    timezone: string;
    notifyOnFailure: boolean;
    notifyWeeklyDigest: boolean;
  }> = {};

  if (name !== undefined) updatePayload.name = name;
  if (timezone !== undefined) updatePayload.timezone = timezone;
  if (notifyOnFailure !== undefined) updatePayload.notifyOnFailure = notifyOnFailure;
  if (notifyWeeklyDigest !== undefined) updatePayload.notifyWeeklyDigest = notifyWeeklyDigest;

  // Update DB
  const [updatedUser] = await db
    .update(users)
    .set(updatePayload)
    .where(eq(users.id, dbUser.id))
    .returning();

  // Sync name to Clerk if name was updated
  if (name !== undefined) {
    const parts = name.trim().split(" ");
    const firstName = parts[0] ?? "";
    const lastName = parts.slice(1).join(" ") || null;
    try {
      const client = await clerkClient();
      await client.users.updateUser(clerkId, {
        firstName,
        lastName: lastName ?? undefined,
      });
    } catch (err) {
      console.error("Failed to sync name to Clerk:", err);
      // Non-fatal — DB is source of truth for our app
    }
  }

  return NextResponse.json({ user: updatedUser });
}

export async function GET(req: NextRequest) {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const dbUser = await getOrCreateDbUser(clerkId);
  return NextResponse.json({ user: dbUser });
}
