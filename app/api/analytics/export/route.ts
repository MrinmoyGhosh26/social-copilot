import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { and, eq, gte, lte, sql } from "drizzle-orm";
import { parseISO, startOfDay, endOfDay } from "date-fns";
import { db } from "@/lib/db";
import { postTargets, posts, subscriptions } from "@/lib/db/schema";
import { getOrCreateDbUser } from "@/lib/db/user";
import { checkPlanLimit } from "@/lib/billing/enforce";

export async function GET(request: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const user = await getOrCreateDbUser(clerkId);
    
    // Check Plan - Only Business plan can export CSV
    const planCheck = await checkPlanLimit(user.id, "csvExportAccess");
    if (!planCheck.allowed) {
      return NextResponse.json({ 
        error: "CSV Export is only available on the Business plan.",
        upgradeRequired: true 
      }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const startDateStr = searchParams.get("startDate");
    const endDateStr = searchParams.get("endDate");
    const platform = searchParams.get("platform");

    const endDate = endDateStr ? endOfDay(parseISO(endDateStr)) : endOfDay(new Date());
    const startDate = startDateStr ? startOfDay(parseISO(startDateStr)) : startOfDay(new Date(0));

    const data = await db.query.postTargets.findMany({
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

    // CSV Header
    let csv = "Post ID,Platform,Published At,Content,Impressions,Likes,Comments,Shares,Reach,Total Engagement\n";

    // CSV Rows
    data.forEach(target => {
      const engagement = (target.likes || 0) + (target.comments || 0) + (target.shares || 0);
      const content = target.post.content.replace(/"/g, '""').replace(/\n/g, ' ');
      csv += `${target.postId},${target.platform},"${target.publishedAt?.toISOString() || ''}","${content}",${target.impressions},${target.likes},${target.comments},${target.shares},${target.reach},${engagement}\n`;
    });

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="analytics-export-${new Date().toISOString().split('T')[0]}.csv"`
      }
    });

  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json({ error: "Failed to export data" }, { status: 500 });
  }
}
