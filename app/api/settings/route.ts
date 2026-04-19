import { NextResponse } from "next/server";
import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getOrCreateDbUser } from "@/lib/db/user";

export async function GET() {
  try {
    const clerkUser = await currentUser();
    if (!clerkUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await getOrCreateDbUser(clerkUser.id);
    return NextResponse.json({
      name: user.name,
      timezone: user.timezone,
      notifyOnFailure: user.notifyOnFailure,
      notifyOnPublish: user.notifyOnPublish,
      notifyWeeklyDigest: user.notifyWeeklyDigest,
    });
  } catch (error) {
    console.error("Failed to fetch settings:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const clerkUser = await currentUser();
    if (!clerkUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await getOrCreateDbUser(clerkUser.id);
    const body = await request.json();

    const updateData: Partial<typeof users.$inferInsert> = {};

    if (body.name !== undefined) updateData.name = body.name;
    if (body.timezone !== undefined) updateData.timezone = body.timezone;
    if (body.notifyOnFailure !== undefined) updateData.notifyOnFailure = body.notifyOnFailure;
    if (body.notifyOnPublish !== undefined) updateData.notifyOnPublish = body.notifyOnPublish;
    if (body.notifyWeeklyDigest !== undefined) updateData.notifyWeeklyDigest = body.notifyWeeklyDigest;

    if (Object.keys(updateData).length > 0) {
      await db.update(users)
        .set(updateData)
        .where(eq(users.id, user.id));
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to update settings:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
