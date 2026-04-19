import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/lib/db";
import { posts, scheduledJobs, users } from "@/lib/db/schema";
import { inngest } from "@/lib/inngest/client";

const scheduleSchema = z.object({
  postId: z.string().uuid(),
  scheduledAt: z.string().datetime(),
});

export async function POST(request: Request) {
  try {
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = scheduleSchema.parse(await request.json());

    const user = await db.query.users.findFirst({
      where: eq(users.clerkId, clerkId),
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const post = await db.query.posts.findFirst({
      where: and(eq(posts.id, payload.postId), eq(posts.userId, user.id)),
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const scheduledAt = new Date(payload.scheduledAt);
    if (Number.isNaN(scheduledAt.getTime())) {
      return NextResponse.json({ error: "Invalid schedule time" }, { status: 400 });
    }

    const delay = Math.max(0, scheduledAt.getTime() - Date.now());
    const isImmediate = delay <= 1000; // 1 second threshold for immediate

    const eventResult = await inngest.send({
      name: "app/post.publish.requested",
      data: {
        postId: post.id,
        userId: user.id,
        scheduledAt: isImmediate ? undefined : scheduledAt.toISOString(),
        jobId: `${post.id}:${Date.now()}`,
      },
    });

    const scheduledJobId = eventResult.ids[0] ?? `${post.id}:${Date.now()}`;
    const scheduler = "inngest";


    await db.insert(scheduledJobs).values({
      postId: post.id,
      bullmqJobId: scheduledJobId,
      status: "pending",
    });

    await db
      .update(posts)
      .set({
        status: "scheduled",
        scheduledAt,
      })
      .where(eq(posts.id, post.id));

    return NextResponse.json({
      jobId: scheduledJobId,
      scheduler,
      scheduledAt: scheduledAt.toISOString(),
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message ?? "Invalid request" }, { status: 400 });
    }

    console.error("Schedule post error:", error);
    return NextResponse.json({ error: "Failed to schedule post" }, { status: 500 });
  }
}
