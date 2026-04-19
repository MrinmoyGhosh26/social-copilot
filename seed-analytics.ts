import * as dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import { db } from "./lib/db";
import { postTargets, posts, users } from "./lib/db/schema";
import { eq } from "drizzle-orm";

async function seedAnalytics() {
  console.log("Seeding analytics data...");
  
  // Find a user
  const user = await db.query.users.findFirst();
  if (!user) {
    console.error("No user found. Please log in to the app first.");
    process.exit(1);
  }

  // Find or create some posts
  const platforms = ["twitter", "linkedin", "facebook", "instagram"] as const;
  
  for (let i = 0; i < 20; i++) {
    const publishedAt = new Date();
    publishedAt.setDate(publishedAt.getDate() - (20 - i));

    const [post] = await db.insert(posts).values({
      userId: user.id,
      content: `Post number ${i + 1} for analytics testing. #socialmedia #tech`,
      status: "published",
      publishedAt,
      scheduledAt: publishedAt,
    }).returning();

    for (const platform of platforms) {
      // Randomize metrics
      const impressions = Math.floor(Math.random() * 1000) + 100;
      const likes = Math.floor(impressions * (Math.random() * 0.1));
      const comments = Math.floor(likes * (Math.random() * 0.5));
      const shares = Math.floor(likes * (Math.random() * 0.2));
      const reach = Math.floor(impressions * 0.8);

      await db.insert(postTargets).values({
        postId: post.id,
        platform,
        status: "published",
        publishedAt,
        impressions,
        likes,
        comments,
        shares,
        reach,
        lastMetricsSync: new Date(),
      });
    }
  }

  console.log("Seed completed! You now have 20 days of analytics data.");
  process.exit(0);
}

seedAnalytics();
