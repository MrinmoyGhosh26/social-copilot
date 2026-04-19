import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { connectedAccounts, users } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Get internal user id
    const user = await db.query.users.findFirst({
      where: eq(users.clerkId, clerkId),
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Delete the account if it belongs to the user
    const result = await db.delete(connectedAccounts)
      .where(
        and(
          eq(connectedAccounts.id, id),
          eq(connectedAccounts.userId, user.id)
        )
      )
      .returning();

    if (result.length === 0) {
      return NextResponse.json({ error: "Account not found or unauthorized" }, { status: 404 });
    }

    return NextResponse.json({ message: "Account disconnected successfully" });
  } catch (err) {
    console.error("Failed to disconnect account:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
