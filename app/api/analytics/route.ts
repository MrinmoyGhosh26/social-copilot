import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { and, eq, gte, lte, sql } from "drizzle-orm";
import { parseISO, subDays, startOfDay, endOfDay, isWithinInterval } from "date-fns";
import { db } from "@/lib/db";
import { postTargets, posts } from "@/lib/db/schema";
import { getOrCreateDbUser } from "@/lib/db/user";

export async function GET(request: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const user = await getOrCreateDbUser(clerkId);
    const { searchParams } = new URL(request.url);
    
    const startDateStr = searchParams.get("startDate");
    const endDateStr = searchParams.get("endDate");
    const platform = searchParams.get("platform");

    const endDate = endDateStr ? endOfDay(parseISO(endDateStr)) : endOfDay(new Date());
    const startDate = startDateStr ? startOfDay(parseISO(startDateStr)) : startOfDay(subDays(endDate, 30));

    // Calculate previous period for comparison
    const periodDuration = endDate.getTime() - startDate.getTime();
    const prevStartDate = new Date(startDate.getTime() - periodDuration - 1000);
    const prevEndDate = new Date(startDate.getTime() - 1000);

    // Fetch data for current period
    const currentData = await db.query.postTargets.findMany({
      where: and(
        gte(postTargets.publishedAt, startDate),
        lte(postTargets.publishedAt, endDate),
        platform && platform !== "all" ? eq(postTargets.platform, platform as any) : undefined,
        sql`exists (select 1 from ${posts} p where p.id = ${postTargets.postId} and p.user_id = ${user.id})`
      ),
      with: {
        post: true
      }
    });

    // Fetch data for previous period (for trends)
    const prevData = await db.query.postTargets.findMany({
      where: and(
        gte(postTargets.publishedAt, prevStartDate),
        lte(postTargets.publishedAt, prevEndDate),
        platform && platform !== "all" ? eq(postTargets.platform, platform as any) : undefined,
        sql`exists (select 1 from ${posts} p where p.id = ${postTargets.postId} and p.user_id = ${user.id})`
      )
    });

    const aggregateMetrics = (data: typeof currentData) => {
      return data.reduce((acc, target) => {
        acc.impressions += target.impressions || 0;
        acc.likes += target.likes || 0;
        acc.comments += target.comments || 0;
        acc.shares += target.shares || 0;
        acc.reach += target.reach || 0;
        return acc;
      }, { impressions: 0, likes: 0, comments: 0, shares: 0, reach: 0 });
    };

    const currentMetrics = aggregateMetrics(currentData);
    const prevMetrics = aggregateMetrics(prevData as any);

    const calculateChange = (current: number, prev: number) => {
      if (prev === 0) return current > 0 ? 100 : 0;
      return ((current - prev) / prev) * 100;
    };

    // Prepare chart data (daily)
    const dailyData: Record<string, any> = {};
    let tempDate = new Date(startDate);
    while (tempDate <= endDate) {
      const dateStr = tempDate.toISOString().split('T')[0];
      dailyData[dateStr] = { date: dateStr, engagement: 0, impressions: 0 };
      tempDate.setDate(tempDate.getDate() + 1);
    }

    currentData.forEach(target => {
      const dateStr = target.publishedAt?.toISOString().split('T')[0];
      if (dateStr && dailyData[dateStr]) {
        const engagement = (target.likes || 0) + (target.comments || 0) + (target.shares || 0);
        dailyData[dateStr].engagement += engagement;
        dailyData[dateStr].impressions += target.impressions || 0;
        
        // Per platform engagement for the chart
        const platformKey = `${target.platform}Engagement`;
        dailyData[dateStr][platformKey] = (dailyData[dateStr][platformKey] || 0) + engagement;
      }
    });

    // Top posts (sorted by total engagement)
    const topPosts = currentData
      .map(target => ({
        id: target.id,
        content: target.post.content,
        platform: target.platform,
        publishedAt: target.publishedAt,
        impressions: target.impressions,
        likes: target.likes,
        comments: target.comments,
        shares: target.shares,
        engagement: (target.likes || 0) + (target.comments || 0) + (target.shares || 0)
      }))
      .sort((a, b) => b.engagement - a.engagement)
      .slice(0, 5);

    // Platform breakdown
    const platformBreakdown: Record<string, number> = {};
    currentData.forEach(target => {
      const engagement = (target.likes || 0) + (target.comments || 0) + (target.shares || 0);
      platformBreakdown[target.platform] = (platformBreakdown[target.platform] || 0) + engagement;
    });

    return NextResponse.json({
      overview: {
        impressions: { value: currentMetrics.impressions, change: calculateChange(currentMetrics.impressions, prevMetrics.impressions) },
        engagement: { value: currentMetrics.likes + currentMetrics.comments + currentMetrics.shares, change: calculateChange(currentMetrics.likes + currentMetrics.comments + currentMetrics.shares, prevMetrics.likes + prevMetrics.comments + prevMetrics.shares) },
        reach: { value: currentMetrics.reach, change: calculateChange(currentMetrics.reach, prevMetrics.reach) },
        engagementRate: { 
          value: currentMetrics.impressions > 0 ? (currentMetrics.likes + currentMetrics.comments + currentMetrics.shares) / currentMetrics.impressions : 0, 
          change: 0 // Simplification
        }
      },
      chartData: Object.values(dailyData),
      topPosts,
      platformBreakdown: Object.entries(platformBreakdown).map(([name, value]) => ({ name, value }))
    });

  } catch (error) {
    console.error("Analytics fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}
