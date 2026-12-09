import Anthropic from "@anthropic-ai/sdk";
import { HANDOFF_SCHEMA, MODEL, hasApiKey, profileBlock } from "@/lib/fixa-ai";
import { engineSummary as demoSummary } from "@/lib/fixa-engine";
import type { ChatMessage, DeviceProfile, DiagnosisSummary } from "@/lib/types";

export async function POST(req: Request) {
  const body = (await req.json()) as { profile: DeviceProfile | null; messages: ChatMessage[] };
  const profile = body.profile ?? null;
  const messages = body.messages ?? [];

  if (!hasApiKey()) {
    return Response.json({ summary: demoSummary(profile, messages) });
  }

  const transcript = messages
    .map((m) => `${m.role === "user" ? "Customer" : "FIXA"}: ${m.content}${m.image ? " [photo attached]" : ""}`)
    .join("\n\n");

  const client = new Anthropic();
  try {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 4000,
      system:
        "You write repair handover summaries for phone engineers at FIXA in Lagos, Nigeria. Be specific and honest about uncertainty. Prices are in Naira for Lagos.",
      messages: [
        {
          role: "user",
          content: `Device profile:\n${profileBlock(profile)}\n\nConversation between the customer and the FIXA assistant:\n\n${transcript}\n\nWrite the handover summary for the engineer.`,
        },
      ],
      output_config: { effort: "low", format: { type: "json_schema", schema: HANDOFF_SCHEMA } },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });
    if (response.stop_reason === "refusal") {
      return Response.json({ summary: demoSummary(profile, messages) });
    }
    const text = response.content.find((b) => b.type === "text");
    if (!text || text.type !== "text") throw new Error("No summary returned");
    const summary = JSON.parse(text.text) as DiagnosisSummary;
    return Response.json({ summary });
  } catch (err) {
    console.error("FIXA handoff error", err);
    return Response.json({ error: "Could not create the summary. Please try again." }, { status: 500 });
  }
}
