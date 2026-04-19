import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { and, eq, inArray, isNull, gte, lte } from "drizzle-orm";
import { z } from "zod";
import { startOfMonth, endOfMonth, parseISO } from "date-fns";
import { db } from "@/lib/db";
import { mediaAssets, postTargets, posts } from "@/lib/db/schema";
import { COMPOSER_PLATFORM_IDS } from "@/lib/composer/platforms";
import { getOrCreateDbUser } from "@/lib/db/user";

export async function GET(request: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const user = await getOrCreateDbUser(clerkId);
    const { searchParams } = new URL(request.url);
    const monthStr = searchParams.get("month"); // Expected: YYYY-MM

    let query = db.query.posts.findMany({
      where: eq(posts.userId, user.id),
      with: {
        targets: true,
        mediaAssets: true,
      },
      orderBy: (posts, { desc }) => [desc(posts.createdAt)],
    });

    if (monthStr) {
      const date = parseISO(`${monthStr}-01`);
      const start = startOfMonth(date);
      const end = endOfMonth(date);

      query = db.query.posts.findMany({
        where: and(
          eq(posts.userId, user.id),
          gte(posts.scheduledAt, start),
          lte(posts.scheduledAt, end)
        ),
        with: {
          targets: true,
          mediaAssets: true,
        },
        orderBy: (posts, { asc }) => [asc(posts.scheduledAt)],
      });
    }

    const data = await query;
    return NextResponse.json(data);
  } catch (error) {
    console.error("Fetch posts error:", error);
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
  }
}

const postSchema = z.object({
  content: z.string().min(1, "Content is required"),
  platforms: z.array(z.enum(COMPOSER_PLATFORM_IDS)).min(1, "Select at least one platform"),
  status: z.enum(["draft", "scheduled"]).default("draft"),
  scheduledAt: z.string().datetime().nullable().optional(),
  mediaIds: z.array(z.string().uuid()).default([]),
});

export async function POST(request: Request) {
  try {
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = postSchema.parse(await request.json());
    const user = await getOrCreateDbUser(clerkId);

    const [post] = await db
      .insert(posts)
      .values({
        userId: user.id,
        content: payload.content,
        status: payload.status,
        scheduledAt: payload.scheduledAt ? new Date(payload.scheduledAt) : null,
      })
      .returning();

    await db.insert(postTargets).values(
      payload.platforms.map((platform) => ({
        postId: post.id,
        platform,
        status: "pending" as const,
      }))
    );

    if (payload.mediaIds.length > 0) {
      await db
        .update(mediaAssets)
        .set({ postId: post.id })
        .where(
          and(
            eq(mediaAssets.userId, user.id),
            inArray(mediaAssets.id, payload.mediaIds),
            isNull(mediaAssets.postId)
          )
        );
    }

    return NextResponse.json({ post });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message ?? "Invalid request" }, { status: 400 });
    }

    console.error("Create post error:", error);
    return NextResponse.json({ error: "Failed to create post" }, { status: 500 });
  }
}
