import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { connectedAccounts, mediaAssets, postTargets, posts, scheduledJobs } from "@/lib/db/schema";
import { isComposerPlatform } from "@/lib/composer/platforms";
import { platformPublishers } from "@/lib/platforms";

interface PublishPostArgs {
  postId: string;
  userId: string;
  jobId?: string;
}

export async function publishPostAndTargets({ postId, userId, jobId }: PublishPostArgs) {
  const post = await db.query.posts.findFirst({
    where: and(eq(posts.id, postId), eq(posts.userId, userId)),
  });

  if (!post) {
    throw new Error("Post not found");
  }

  const [targets, assets] = await Promise.all([
    db.query.postTargets.findMany({
      where: eq(postTargets.postId, postId),
    }),
    db.query.mediaAssets.findMany({
      where: eq(mediaAssets.postId, postId),
    }),
  ]);

  for (const target of targets) {
    if (!isComposerPlatform(target.platform)) {
      await db
        .update(postTargets)
        .set({ status: "failed", errorMessage: `Unsupported composer platform: ${target.platform}` })
        .where(eq(postTargets.id, target.id));
      continue;
    }

    const account = await db.query.connectedAccounts.findFirst({
      where: and(eq(connectedAccounts.userId, userId), eq(connectedAccounts.platform, target.platform)),
    });

    if (!account) {
      await db
        .update(postTargets)
        .set({ status: "failed", errorMessage: `No connected ${target.platform} account found` })
        .where(eq(postTargets.id, target.id));
      continue;
    }

    const publisher = platformPublishers[target.platform];

    if (!publisher) {
      await db
        .update(postTargets)
        .set({ status: "failed", errorMessage: `No adapter configured for ${target.platform}` })
        .where(eq(postTargets.id, target.id));
      continue;
    }

    try {
      const result = await publisher.publishPost({
        post,
        account,
        mediaAssets: assets,
      });

      if (!result.success) {
        throw new Error(result.error ?? "Publish failed");
      }

      await db
        .update(postTargets)
        .set({
          status: "published",
          platformPostId: result.platformPostId,
          publishedAt: new Date(),
          errorMessage: null,
        })
        .where(eq(postTargets.id, target.id));
    } catch (error) {
      await db
        .update(postTargets)
        .set({
          status: "failed",
          errorMessage: error instanceof Error ? error.message : "Unknown publish error",
        })
        .where(eq(postTargets.id, target.id));
    }
  }

  const finalTargets = await db.query.postTargets.findMany({
    where: eq(postTargets.postId, postId),
  });

  const hasFailedTargets = finalTargets.some((target) => target.status === "failed");
  const allPublished = finalTargets.every((target) => target.status === "published");

  await db
    .update(posts)
    .set({
      status: hasFailedTargets ? "failed" : allPublished ? "published" : "scheduled",
      publishedAt: allPublished ? new Date() : null,
    })
    .where(eq(posts.id, postId));

  if (jobId) {
    await db
      .update(scheduledJobs)
      .set({ status: hasFailedTargets ? "failed" : "completed" })
      .where(eq(scheduledJobs.bullmqJobId, jobId));
  }

  return { postId, success: !hasFailedTargets };
}
