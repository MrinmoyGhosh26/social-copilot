import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { mediaAssets } from "@/lib/db/schema";
import { getOrCreateDbUser } from "@/lib/db/user";
import { imagekit } from "@/lib/imagekit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const uploadAuthSchema = z.object({
  action: z.literal("auth"),
});

const uploadCompleteSchema = z.object({
  action: z.literal("complete"),
  fileId: z.string().min(1),
  url: z.string().url(),
  filePath: z.string().optional(),
  fileType: z.enum(["image", "video", "gif"]),
  name: z.string().optional(),
});

const uploadRequestSchema = z.discriminatedUnion("action", [
  uploadAuthSchema,
  uploadCompleteSchema,
]);

export async function POST(request: Request) {
  try {
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = uploadRequestSchema.parse(await request.json());
    const user = await getOrCreateDbUser(clerkId);

    if (payload.action === "auth") {
      const authParams = imagekit.getAuthenticationParameters();

      return NextResponse.json({
        ...authParams,
        publicKey:
          process.env.IMAGEKIT_PUBLIC_KEY ??
          process.env.IMAGEkIT_PUBLIC_KEY ??
          process.env.NEXT_PUBLIC_IMAGEKIT_PUBLISHABLE_KEY,
        folder: `/social-copilot/${user.id}`,
      });
    }

    const [asset] = await db
      .insert(mediaAssets)
      .values({
        userId: user.id,
        imagekitFileId: payload.fileId,
        url: payload.url,
        type: payload.fileType,
      })
      .returning();

    return NextResponse.json({
      mediaAsset: {
        ...asset,
        filePath: payload.filePath,
        name: payload.name,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message ?? "Invalid request" }, { status: 400 });
    }

    console.error("ImageKit upload route error:", error);
    return NextResponse.json({ error: "Failed to process upload request" }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true });
}
