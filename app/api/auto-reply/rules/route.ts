import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { autoReplyRules, users } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { canCreateAutoReplyRule } from "@/lib/billing/limits";

const ruleSchema = z.object({
  connectedAccountId: z.string().uuid(),
  name: z.string().min(1).max(255),
  triggerType: z.enum(["keyword", "ai"]),
  keywords: z.array(z.string()).default([]),
  replyTemplate: z.string().min(1),
  isActive: z.boolean().default(true),
});

export async function GET() {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const user = await db.query.users.findFirst({
      where: eq(users.clerkId, clerkId),
    });

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const rules = await db.query.autoReplyRules.findMany({
      where: eq(autoReplyRules.userId, user.id),
      orderBy: (rules, { desc }) => [desc(rules.createdAt)],
    });

    return NextResponse.json(rules);
  } catch (error) {
    console.error("Failed to fetch rules:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const user = await db.query.users.findFirst({
      where: eq(users.clerkId, clerkId),
    });

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // Plan limit check
    const { canCreate, current, limit, plan } = await canCreateAutoReplyRule(user.id);
    if (!canCreate) {
      return NextResponse.json({ 
        error: `Plan limit reached. Your ${plan} plan allows only ${limit} rules.`,
        current,
        limit,
        plan 
      }, { status: 403 });
    }

    const data = ruleSchema.parse(await request.json());

    const [newRule] = await db.insert(autoReplyRules).values({
      ...data,
      userId: user.id,
    }).returning();

    return NextResponse.json(newRule);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message ?? "Invalid request" }, { status: 400 });
    }
    console.error("Failed to create rule:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
