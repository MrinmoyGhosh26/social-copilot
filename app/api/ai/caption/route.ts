import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { GEMINI_MODEL_CANDIDATES, getGeminiModel } from "@/lib/gemini/client";
import { COMPOSER_PLATFORM_IDS } from "@/lib/composer/platforms";

const captionSchema = z.object({
  prompt: z.string().min(4, "Prompt is required"),
  platforms: z.array(z.enum(COMPOSER_PLATFORM_IDS)).default([]),
});

export async function POST(request: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { prompt, platforms } = captionSchema.parse(await request.json());

    const platformContext =
      platforms.length > 0
        ? `Optimize tone and formatting for these platforms: ${platforms.join(", ")}. Respect their usual character limits and conventions.`
        : "Return a platform-neutral social caption with concise hashtags.";

    const promptText = [
      "You are a senior social media strategist.",
      "Write polished social media post variants for the requested platforms.",
      "If multiple platforms are requested, return a JSON object where keys are the platform names and values are the captions.",
      "If ONLY ONE platform or NO platforms are requested, return just the plain text of the caption.",
      "Include relevant hashtags.",
      "No markdown fences, labels, or additional commentary.",
      platformContext,
      `User brief: ${prompt}`,
    ].join("\n");

    let lastError: unknown;

    for (const modelName of GEMINI_MODEL_CANDIDATES) {
      try {
        const model = getGeminiModel(modelName);
        const result = await model.generateContent(promptText);
        const text = result.response.text().trim();

        // Try to parse as JSON if multiple platforms were requested
        if (platforms.length > 1) {
          try {
            // Clean up possible markdown fences if the model ignored instructions
            const cleanedText = text.replace(/```json|```/g, "").trim();
            const variants = JSON.parse(cleanedText);
            return NextResponse.json({
              variants,
              model: modelName,
            });
          } catch (e) {
            // Fallback if JSON parsing fails
            return NextResponse.json({
              caption: text,
              model: modelName,
            });
          }
        }

        return NextResponse.json({
          caption: text,
          model: modelName,
        });
      } catch (error) {
        lastError = error;
      }
    }

    console.error("AI caption generation error:", lastError);

    const maybeStatus =
      typeof lastError === "object" && lastError !== null && "status" in lastError
        ? Number(lastError.status)
        : undefined;

    if (maybeStatus === 503) {
      return NextResponse.json(
        { error: "Gemini is temporarily overloaded. Please try again in a few moments." },
        { status: 503 }
      );
    }

    if (maybeStatus === 404) {
      return NextResponse.json(
        { error: "No supported Gemini text model was available for this API key." },
        { status: 500 }
      );
    }

    return NextResponse.json({ error: "Failed to generate caption" }, { status: 500 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message ?? "Invalid request" }, { status: 400 });
    }

    console.error("AI caption generation error:", error);
    return NextResponse.json({ error: "Failed to generate caption" }, { status: 500 });
  }
}
