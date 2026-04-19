import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "@/lib/env";

const apiKey = env.GEMINI_API_KEY;
export const GEMINI_MODEL_CANDIDATES = [
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-flash-latest",
] as const;
const DEFAULT_GEMINI_MODEL = GEMINI_MODEL_CANDIDATES[0];

export const genAI = new GoogleGenerativeAI(apiKey);

export const getGeminiModel = (model: (typeof GEMINI_MODEL_CANDIDATES)[number] = DEFAULT_GEMINI_MODEL) => {
  return genAI.getGenerativeModel({ model });
};
