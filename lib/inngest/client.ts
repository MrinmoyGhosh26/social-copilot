import { Inngest } from "inngest";

export const inngest = new Inngest({
  id: "social-copilot",
  name: "Social Copilot",
  eventKey: process.env.INNGEST_EVENT_KEY,
  signingKey: process.env.INNGEST_SIGNING_KEY,
});
