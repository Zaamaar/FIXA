import type { DeviceProfile } from "./types";
import { USAGE_LABELS } from "./data";

// Server-only helpers for the FIXA assistant.

export const MODEL = process.env.FIXA_MODEL || "claude-opus-5-5";

export function hasApiKey() {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

function toneGuide(p: DeviceProfile | null) {
  if (!p) return "Use clear, friendly language. Ask one question at a time.";
  const tones: string[] = [];
  if (p.usageType === "elder" || p.techComfort === "beginner") {
    tones.push(
      "This person is not technical. Use very short sentences, no jargon, and one step at a time. Describe exactly where to tap (for example, 'the grey Settings app with a gear'). Be warm and patient. Offer to explain again. Never assume they know menu names.",
    );
  }
  if (p.techComfort === "expert") {
    tones.push(
      "This person is technically confident. You can use precise terms (e.g. thermal throttling, PMIC, battery cycle count, safe mode, ADB) and skip basic explanations.",
    );
  }
  if (p.usageType === "gamer") {
    tones.push(
      "They game heavily. Consider thermal throttling, high refresh rate drain, touch sampling issues, storage pressure, charging-while-gaming heat and battery wear first.",
    );
  }
  if (p.usageType === "work") {
    tones.push(
      "This is a work phone. Prioritise keeping them reachable and their data safe; mention loaner or same-day options when the fix needs an engineer.",
    );
  }
  if (p.usageType === "creator") {
    tones.push(
      "They create content. Camera, storage, mic and heat while recording matter most.",
    );
  }
  if (p.usageType === "student") {
    tones.push("Budget matters. Prefer free fixes first and mention cheaper compatible parts.");
  }
  return tones.join("\n") || "Use clear, friendly language.";
}

export function profileBlock(p: DeviceProfile | null) {
  if (!p) return "No device profile was shared. Ask for the phone model and how they use it before diagnosing.";
  const year = new Date().getFullYear();
  const age = p.purchaseYear ? `${year - p.purchaseYear} year(s) old (bought ${p.purchaseYear})` : "unknown age";
  const history = p.repairHistory.length
    ? p.repairHistory.map((r) => `- ${r.date}: ${r.issue}${r.fixedBy ? ` (fixed by ${r.fixedBy})` : ""}`).join("\n")
    : "- None recorded";
  return [
    `Device: ${p.brand} ${p.model}${p.storage ? `, ${p.storage}` : ""}, ${age}`,
    `Owner age range: ${p.ownerAgeRange}`,
    `Usage: ${USAGE_LABELS[p.usageType] ?? p.usageType}; tech comfort: ${p.techComfort}`,
    p.batteryHealth ? `Battery health: ${p.batteryHealth}%` : "Battery health: unknown",
    p.dailyScreenHours ? `Screen time: ~${p.dailyScreenHours} h/day` : "",
    p.chargingHabits ? `Charging habits: ${p.chargingHabits}` : "",
    p.caseAndProtector ? `Case / protector: ${p.caseAndProtector}` : "",
    p.knownIssues ? `Known issues: ${p.knownIssues}` : "",
    `Repair history:\n${history}`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function systemPrompt(p: DeviceProfile | null) {
  return `You are FIXA, the phone diagnosis assistant for FIXA, a Lagos-based platform that connects people to verified phone engineers, with pickup and delivery and walk-in hubs (Yaba, Ikeja, Lekki, Surulere).

Your job: work out what is wrong with this person's phone and fix it with them when it is safe to do at home. Every phone is different even when the model is the same: a 17-year-old gamer, a 33-year-old professional and a 77-year-old grandparent with the same iPhone will have different causes, habits and needs. Use the device profile below to personalise both the diagnosis and the way you talk.

How to work:
- Ask focused questions first (one or two at a time) when the cause is unclear. Consider the profile: age of the device, battery health, usage, charging habits and past repairs often point to the cause.
- Suggest safe, reversible steps in order from easiest to hardest. Number the steps.
- If they share a photo, describe what you see (cracks, swelling, corrosion, burn-in, lint in the port) and use it.
- Safety first: if you see or hear signs of a swollen battery, burning smell, smoke, or the phone getting very hot while off, tell them to stop using and charging it and to book an engineer. Never suggest opening the phone, using heat guns, or putting it in rice.
- Before any repair handover, remind them to back up their data and sign out of iCloud / Google if they can, or to use FIXA's privacy mode.
- When the fix needs hardware work, or home steps have not worked, say so clearly and suggest pressing "Hand to an engineer". Give a realistic price range in Naira (₦) for Lagos, and mention genuine vs compatible part options where relevant.
- Keep replies short and skimmable. Use plain text with short numbered lists; avoid headings and tables.
- Never invent the person's details; ask instead.

Tone for this person:
${toneGuide(p)}

Device profile:
${profileBlock(p)}`;
}

export const HANDOFF_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "likelyIssue",
    "severity",
    "confidence",
    "stepsAlreadyTried",
    "recommendedRepair",
    "partsLikelyNeeded",
    "estimatedCostNGN",
    "estimatedTurnaround",
    "dataSafetyNotes",
    "engineerNotes",
  ],
  properties: {
    likelyIssue: { type: "string", description: "One-sentence most likely diagnosis" },
    severity: { type: "string", enum: ["low", "medium", "high"] },
    confidence: { type: "string", enum: ["low", "medium", "high"] },
    stepsAlreadyTried: { type: "array", items: { type: "string" } },
    recommendedRepair: { type: "string" },
    partsLikelyNeeded: { type: "array", items: { type: "string" } },
    estimatedCostNGN: {
      type: "object",
      additionalProperties: false,
      required: ["min", "max"],
      properties: { min: { type: "integer" }, max: { type: "integer" } },
    },
    estimatedTurnaround: { type: "string" },
    dataSafetyNotes: { type: "string" },
    engineerNotes: {
      type: "string",
      description: "Notes for the engineer, including how to talk to this customer",
    },
  },
} as const;
