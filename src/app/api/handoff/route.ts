import Anthropic from "@anthropic-ai/sdk";
import { HANDOFF_SCHEMA, MODEL, hasApiKey, profileBlock } from "@/lib/fixa-ai";
import type { ChatMessage, DeviceProfile, DiagnosisSummary } from "@/lib/types";

function demoSummary(profile: DeviceProfile | null, messages: ChatMessage[]): DiagnosisSummary {
  const userText = messages.filter((m) => m.role === "user").map((m) => m.content).join(" ");
  const battery = /batter|drain|charg/i.test(userText);
  return {
    likelyIssue: battery
      ? "Worn battery causing fast drain and unexpected shutdowns"
      : "Issue needs hands-on inspection (demo summary)",
    severity: "medium",
    confidence: "low",
    stepsAlreadyTried: ["Restarted the phone", "Checked battery usage in Settings"],
    recommendedRepair: battery ? "Battery replacement and charging port clean" : "In-person diagnosis",
    partsLikelyNeeded: battery ? ["Battery"] : [],
    estimatedCostNGN: battery ? { min: 25000, max: 60000 } : { min: 5000, max: 15000 },
    estimatedTurnaround: "Same day to 2 days",
    dataSafetyNotes: "Customer advised to back up and sign out of cloud accounts before handover.",
    engineerNotes: profile
      ? `${profile.brand} ${profile.model}; ${profile.usageType} user, ${profile.techComfort} comfort. Demo mode summary: add ANTHROPIC_API_KEY for a real AI summary.`
      : "Demo mode summary: add ANTHROPIC_API_KEY for a real AI summary.",
  };
}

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
