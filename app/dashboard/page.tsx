import { UserButton } from "@clerk/nextjs";
import { ModeToggle } from "@/components/mode-toggle";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { AnalyticsClient } from "@/components/analytics/AnalyticsClient";
import { db } from "@/lib/db";
import { posts, connectedAccounts, postTargets } from "@/lib/db/schema";
import { eq, and, desc, asc, sum, sql } from "drizzle-orm";
import { getOrCreateDbUser } from "@/lib/db/user";
import { format } from "date-fns";

export default async function DashboardPage() {
  const clerkUser = await currentUser();
  if (!clerkUser) redirect("/sign-in");

  const user = await getOrCreateDbUser(clerkUser.id);

  // Fetch Stats
  const [totalPostsResult, scheduledPostsResult, accountsResult] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(posts).where(eq(posts.userId, user.id)),
    db.select({ count: sql<number>`count(*)` }).from(posts).where(and(eq(posts.userId, user.id), eq(posts.status, "scheduled"))),
    db.select({ count: sql<number>`count(*)` }).from(connectedAccounts).where(eq(connectedAccounts.userId, user.id)),
  ]);

  const stats = [
    { label: "Total Posts", value: totalPostsResult[0]?.count || 0 },
    { label: "Scheduled", value: scheduledPostsResult[0]?.count || 0 },
    { label: "Active Accounts", value: accountsResult[0]?.count || 0 },
  ];

  // Fetch Upcoming Posts
  const upcomingPostsData = await db.query.posts.findMany({
    where: and(eq(posts.userId, user.id), eq(posts.status, "scheduled")),
    orderBy: [asc(posts.scheduledAt)],
    limit: 5,
  });

  const upcomingPosts = upcomingPostsData.map(post => ({
    title: post.content.length > 40 ? post.content.substring(0, 40) + "..." : post.content,
    time: post.scheduledAt ? format(new Date(post.scheduledAt), "MMM d, h:mm a") : "Unknown",
    highlight: false,
  }));

  // Fetch Recent Activity
  const recentActivityData = await db.query.postTargets.findMany({
    where: sql`exists (select 1 from ${posts} p where p.id = ${postTargets.postId} and p.user_id = ${user.id})`,
    orderBy: [desc(postTargets.publishedAt)],
    with: { post: true },
    limit: 5,
  });

  const recentActivity = recentActivityData.map(target => {
    if (target.status === "published") {
      return `Successfully published to ${target.platform} on ${target.publishedAt ? format(new Date(target.publishedAt), "MMM d, h:mm a") : 'Unknown'}.`;
    } else if (target.status === "failed") {
      return `Failed to publish to ${target.platform}: ${target.errorMessage}`;
    }
    return `Pending post to ${target.platform}.`;
  });

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top bar */}
      <header className="flex items-center justify-between px-8 py-5 border-b border-border">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-semibold text-foreground">Overview</h1>
          <Link 
            href="/dashboard/analytics" 
            className="text-xs font-medium text-primary hover:underline flex items-center gap-1 bg-primary/5 px-2 py-1 rounded"
          >
            View Full Analytics →
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <button className="w-10 h-10 rounded-lg border border-border flex items-center justify-center hover:bg-accent transition-colors text-muted-foreground hover:text-foreground relative">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-destructive rounded-full border-2 border-background"></span>
          </button>
          <div className="flex items-center gap-2 ml-2 pl-4 border-l border-border">
            <ModeToggle />
            <UserButton />
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 px-8 py-7 space-y-6">
        {/* Stat Cards */}
        <div className="grid grid-cols-3 gap-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="bg-card border border-border rounded-xl px-5 py-5 transition-colors"
            >
              <p className="text-sm text-muted-foreground mb-2">{stat.label}</p>
              <p className="text-3xl font-semibold text-foreground">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Panels */}
        <div className="grid grid-cols-5 gap-4">
          {/* Upcoming Posts */}
          <div className="col-span-3 bg-card border border-border rounded-xl p-6 transition-colors">
            <h2 className="text-base font-semibold text-foreground mb-5">Upcoming Posts</h2>
            <div className="space-y-4">
              {upcomingPosts.map((post, i) => (
                <div key={i} className="flex items-center justify-between py-3 border-b border-border/50 last:border-0">
                  <span className="text-sm text-foreground/80">{post.title}</span>
                  <span className={`text-sm font-medium ${post.highlight ? "text-primary" : "text-muted-foreground"}`}>
                    {post.time}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="col-span-2 bg-card border border-border rounded-xl p-6 transition-colors">
            <h2 className="text-base font-semibold text-foreground mb-5">Recent Activity</h2>
            <div className="space-y-4">
              {recentActivity.map((activity, i) => (
                <p key={i} className="text-sm text-muted-foreground leading-relaxed">
                  {activity}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* Analytics Section */}
        <div className="pt-8 mt-8 border-t border-border">
          <h2 className="text-xl font-semibold text-foreground mb-6">Performance Analytics</h2>
          <AnalyticsClient />
        </div>
      </main>
    </div>
  );
}


