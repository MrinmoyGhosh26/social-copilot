import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { GEMINI_MODEL_CANDIDATES, getGeminiModel } from "@/lib/gemini/client";

const replySchema = z.object({
  commentText: z.string().min(1, "Comment text is required"),
  instructions: z.string().optional(),
  platform: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { commentText, instructions, platform } = replySchema.parse(await request.json());

    const systemPrompt = [
      "You are a professional social media manager assistant.",
      "Generate a concise, friendly, and engaging reply to the following social media comment.",
      platform ? `The platform is ${platform}.` : "",
      instructions ? `User instructions: ${instructions}` : "",
      "Keep the reply brief (usually under 200 characters).",
      "Do not use hashtags unless specifically requested.",
      "Output only the reply text. No markdown fences or labels.",
    ].filter(Boolean).join("\n");

    const promptText = `Comment to reply to: "${commentText}"`;

    let lastError: unknown;

    for (const modelName of GEMINI_MODEL_CANDIDATES) {
      try {
        const model = getGeminiModel(modelName);
        const result = await model.generateContent(`${systemPrompt}\n\n${promptText}`);

        return NextResponse.json({
          reply: result.response.text().trim(),
          model: modelName,
        });
      } catch (error) {
        lastError = error;
      }
    }

    console.error("AI reply generation error:", lastError);
    return NextResponse.json({ error: "Failed to generate AI reply" }, { status: 500 });

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message ?? "Invalid request" }, { status: 400 });
    }
    console.error("AI reply generation error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
