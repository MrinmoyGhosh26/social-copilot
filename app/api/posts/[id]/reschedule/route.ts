import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { posts, scheduledJobs, users } from "@/lib/db/schema";
import { inngest } from "@/lib/inngest/client";

const rescheduleSchema = z.object({
  scheduledAt: z.string().datetime(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { scheduledAt: newScheduledAtStr } = rescheduleSchema.parse(body);
    const newScheduledAt = new Date(newScheduledAtStr);

    const user = await db.query.users.findFirst({
      where: eq(users.clerkId, clerkId),
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const post = await db.query.posts.findFirst({
      where: and(eq(posts.id, id), eq(posts.userId, user.id)),
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // 1. Cancel existing Inngest job
    await inngest.send({
      name: "app/post.cancel.requested",
      data: {
        postId: post.id,
      },
    });

    // 2. Schedule new job
    const delay = Math.max(0, newScheduledAt.getTime() - Date.now());
    const isImmediate = delay <= 1000;

    const eventResult = await inngest.send({
      name: "app/post.publish.requested",
      data: {
        postId: post.id,
        userId: user.id,
        scheduledAt: isImmediate ? undefined : newScheduledAt.toISOString(),
        jobId: `${post.id}:${Date.now()}`,
      },
    });

    const newJobId = eventResult.ids[0] ?? `${post.id}:${Date.now()}`;

    // 3. Update DB
    await db.transaction(async (tx) => {
      await tx
        .update(posts)
        .set({
          scheduledAt: newScheduledAt,
          status: "scheduled",
        })
        .where(eq(posts.id, post.id));

      await tx
        .update(scheduledJobs)
        .set({
          bullmqJobId: newJobId,
          status: "pending",
        })
        .where(eq(scheduledJobs.postId, post.id));
    });

    return NextResponse.json({
      success: true,
      scheduledAt: newScheduledAt.toISOString(),
      jobId: newJobId,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message ?? "Invalid request" }, { status: 400 });
    }
    console.error("Reschedule post error:", error);
    return NextResponse.json({ error: "Failed to reschedule post" }, { status: 500 });
  }
}
