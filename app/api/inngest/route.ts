import { serve } from "inngest/next";
import { inngest } from "@/lib/inngest/client";
import { inngestFunctions } from "@/lib/inngest/functions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const handler = serve({
  client: inngest,
  functions: inngestFunctions,
});

export const GET = handler.GET;
export const POST = handler.POST;
export const PUT = handler.PUT;
