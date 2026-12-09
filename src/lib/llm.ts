import Anthropic from "@anthropic-ai/sdk";
import type { BetaMessageParam } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import { HANDOFF_SCHEMA, MODEL as CLAUDE_MODEL, profileBlock, systemPrompt } from "./fixa-ai";
import { engineReply, engineSummary } from "./fixa-engine";
import type { ChatMessage, DeviceProfile, DiagnosisSummary } from "./types";

/**
 * FIXA AI provider chain. Tried in order, first one that answers wins:
 *   1. Gemini   (free tier, sees photos)    needs GEMINI_API_KEY
 *   2. Groq     (free tier, text only)      needs GROQ_API_KEY
 *   3. Claude   (paid)                      needs ANTHROPIC_API_KEY
 *   4. FIXA's built-in rule-based engine    always available
 * A provider that errors or is rate limited is skipped (and rested for a minute).
 */

export type ProviderName = "gemini" | "groq" | "claude" | "engine";

const GEMINI_BASE = process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta";
const GROQ_BASE = process.env.GROQ_BASE_URL || "https://api.groq.com/openai/v1";
const GEMINI_MODELS = (process.env.GEMINI_MODELS || "gemini-3.5-flash-lite,gemini-3.1-flash-lite,gemini-2.5-flash-lite").split(",").map((s) => s.trim()).filter(Boolean);
const GROQ_MODELS = (process.env.GROQ_MODELS || "openai/gpt-oss-120b,llama-3.1-8b-instant").split(",").map((s) => s.trim()).filter(Boolean);
const TIMEOUT_MS = 25_000;
const REST_MS = 60_000;

const resting = new Map<string, number>();
const isResting = (k: string) => (resting.get(k) ?? 0) > Date.now();
const rest = (k: string, ms = REST_MS) => resting.set(k, Date.now() + ms);

class ProviderError extends Error {
  constructor(msg: string, public status?: number) {
    super(msg);
  }
}

const enc = new TextEncoder();

/** Reads an SSE response and yields the data payload of each event. */
async function* sse(res: Response): AsyncGenerator<string> {
  if (!res.body) return;
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i: number;
    while ((i = buf.search(/\r?\n\r?\n/)) >= 0) {
      const block = buf.slice(0, i);
      buf = buf.slice(i).replace(/^\r?\n\r?\n/, "");
      const data = block.split(/\r?\n/).filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trim()).join("\n");
      if (data && data !== "[DONE]") yield data;
    }
  }
}

async function post(url: string, init: RequestInit, label: string) {
  let res: Response;
  try {
    res = await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch (e) {
    throw new ProviderError(`${label}: ${(e as Error).message}`);
  }
  if (!res.ok) throw new ProviderError(`${label}: HTTP ${res.status}`, res.status);
  return res;
}

// ---------- Gemini ----------

function geminiContents(messages: ChatMessage[]) {
  return messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [
      { text: m.content || (m.image ? "Here is a photo of my phone." : "(no text)") },
      ...(m.image ? [{ inlineData: { mimeType: m.image.mediaType, data: m.image.data } }] : []),
    ],
  }));
}

async function* geminiStream(profile: DeviceProfile | null, messages: ChatMessage[]): AsyncGenerator<string> {
  let lastErr: ProviderError | undefined;
  for (const model of GEMINI_MODELS) {
    if (isResting(`gemini:${model}`)) continue;
    let got = false;
    try {
      const res = await post(
        `${GEMINI_BASE}/models/${model}:streamGenerateContent?alt=sse`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt(profile) }] },
            contents: geminiContents(messages),
            generationConfig: { maxOutputTokens: 1500, temperature: 0.6 },
          }),
        },
        `gemini ${model}`,
      );
      for await (const data of sse(res)) {
        const j = JSON.parse(data) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
        const text = j.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
        if (text) {
          got = true;
          yield text;
        }
      }
      if (!got) throw new ProviderError(`gemini ${model}: empty reply`);
      return;
    } catch (e) {
      lastErr = e instanceof ProviderError ? e : new ProviderError((e as Error).message);
      if (lastErr.status === 429 || lastErr.status === 503) rest(`gemini:${model}`);
      else if (lastErr.status === 404 || lastErr.status === 400) rest(`gemini:${model}`, 10 * 60_000);
      if (got) throw e; // already streamed some text, so don't start another model
    }
  }
  throw lastErr ?? new ProviderError("gemini: no model available");
}

// ---------- Groq (OpenAI-compatible, text only) ----------

function groqMessages(profile: DeviceProfile | null, messages: ChatMessage[]) {
  return [
    { role: "system", content: systemPrompt(profile) },
    ...messages.map((m) => ({
      role: m.role,
      content: m.image ? `${m.content}\n[The customer attached a photo that you cannot see. Ask them to describe it.]` : m.content || "(no text)",
    })),
  ];
}

async function* groqStream(profile: DeviceProfile | null, messages: ChatMessage[]): AsyncGenerator<string> {
  let lastErr: ProviderError | undefined;
  for (const model of GROQ_MODELS) {
    if (isResting(`groq:${model}`)) continue;
    let got = false;
    try {
      const res = await post(
        `${GROQ_BASE}/chat/completions`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
          body: JSON.stringify({ model, stream: true, max_tokens: 1200, temperature: 0.6, messages: groqMessages(profile, messages) }),
        },
        `groq ${model}`,
      );
      for await (const data of sse(res)) {
        const j = JSON.parse(data) as { choices?: { delta?: { content?: string } }[] };
        const text = j.choices?.[0]?.delta?.content ?? "";
        if (text) {
          got = true;
          yield text;
        }
      }
      if (!got) throw new ProviderError(`groq ${model}: empty reply`);
      return;
    } catch (e) {
      lastErr = e instanceof ProviderError ? e : new ProviderError((e as Error).message);
      if (lastErr.status === 429 || lastErr.status === 503) rest(`groq:${model}`);
      else if (lastErr.status === 404 || lastErr.status === 400) rest(`groq:${model}`, 10 * 60_000);
      if (got) throw e;
    }
  }
  throw lastErr ?? new ProviderError("groq: no model available");
}

// ---------- Claude (paid, optional) ----------

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"] as const;
type ImageType = (typeof IMAGE_TYPES)[number];

function claudeMessages(messages: ChatMessage[]): BetaMessageParam[] {
  return messages.map((m) => {
    if (m.role === "user" && m.image && IMAGE_TYPES.includes(m.image.mediaType as ImageType)) {
      return {
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: m.image.mediaType as ImageType, data: m.image.data } },
          { type: "text", text: m.content || "Here is a photo of my phone." },
        ],
      };
    }
    return { role: m.role, content: m.content || "(no text)" };
  });
}

async function* claudeStream(profile: DeviceProfile | null, messages: ChatMessage[]): AsyncGenerator<string> {
  const client = new Anthropic({ timeout: TIMEOUT_MS, maxRetries: 0 });
  try {
    const s = client.beta.messages.stream({
      model: CLAUDE_MODEL,
      max_tokens: 8000,
      system: systemPrompt(profile),
      messages: claudeMessages(messages),
      output_config: { effort: "medium" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });
    let got = false;
    for await (const event of s) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
        got = true;
        yield event.delta.text;
      }
    }
    const final = await s.finalMessage();
    if (final.stop_reason === "refusal") {
      yield "\n\nSorry, I can't help with that here. Please book an engineer or visit a FIXA hub.";
    } else if (!got) {
      throw new ProviderError("claude: empty reply");
    }
  } catch (e) {
    const status = (e as { status?: number }).status;
    if (status === 429 || status === 529) rest("claude");
    if (status === 401 || status === 400 || status === 402) rest("claude", 10 * 60_000);
    throw e instanceof ProviderError ? e : new ProviderError(`claude: ${(e as Error).message}`, status);
  }
}

// ---------- Chain ----------

type Gen = (profile: DeviceProfile | null, messages: ChatMessage[]) => AsyncGenerator<string>;

function chain(): { name: ProviderName; run: Gen }[] {
  const list: { name: ProviderName; run: Gen }[] = [];
  if (process.env.GEMINI_API_KEY) list.push({ name: "gemini", run: geminiStream });
  if (process.env.GROQ_API_KEY) list.push({ name: "groq", run: groqStream });
  if (process.env.ANTHROPIC_API_KEY) list.push({ name: "claude", run: claudeStream });
  return list;
}

export function configuredProviders(): ProviderName[] {
  return [...chain().map((p) => p.name), "engine"];
}

/** Streams a chat reply from the first provider that works; always succeeds via the built-in engine. */
export async function streamChat(profile: DeviceProfile | null, messages: ChatMessage[]) {
  for (const p of chain()) {
    if (isResting(p.name) ) continue;
    const gen = p.run(profile, messages);
    try {
      // Wait for the first chunk so a failed provider can be skipped before we commit to it.
      const first = await gen.next();
      if (first.done) continue;
      const stream = new ReadableStream<Uint8Array>({
        async start(controller) {
          try {
            controller.enqueue(enc.encode(first.value));
            for await (const chunk of gen) controller.enqueue(enc.encode(chunk));
          } catch (e) {
            console.error(`FIXA ${p.name} stream ended early:`, (e as Error).message);
          } finally {
            controller.close();
          }
        },
      });
      return { provider: p.name, stream };
    } catch (e) {
      console.warn(`FIXA provider ${p.name} failed, trying next:`, (e as Error).message);
    }
  }
  const text = engineReply(profile, messages);
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      for (const word of text.split(/(\s+)/)) {
        controller.enqueue(enc.encode(word));
        await new Promise((r) => setTimeout(r, 10));
      }
      controller.close();
    },
  });
  return { provider: "engine" as ProviderName, stream };
}

// ---------- Handoff summary (JSON) ----------

const HANDOFF_SYSTEM =
  "You write repair handover summaries for phone engineers at FIXA in Lagos, Nigeria. Be specific and honest about uncertainty. Prices are in Naira for Lagos: budget Android screens ₦18k-45k, iPhone 11-13 screens ₦60k-170k, flagship screens up to ₦480k, batteries ₦10k-100k, water damage checks ₦18k-50k.";

function handoffPrompt(profile: DeviceProfile | null, messages: ChatMessage[]) {
  const transcript = messages
    .map((m) => `${m.role === "user" ? "Customer" : "FIXA"}: ${m.content}${m.image ? " [photo attached]" : ""}`)
    .join("\n\n");
  return `Device profile:\n${profileBlock(profile)}\n\nConversation between the customer and the FIXA assistant:\n\n${transcript}\n\nWrite the handover summary for the engineer. Reply with ONLY a JSON object with exactly these keys: ${JSON.stringify(Object.keys(HANDOFF_SCHEMA.properties))}. severity and confidence are "low", "medium" or "high". stepsAlreadyTried and partsLikelyNeeded are arrays of strings. estimatedCostNGN is {"min": integer, "max": integer}.`;
}

function validSummary(x: unknown): x is DiagnosisSummary {
  const s = x as DiagnosisSummary;
  const lvl = (v: unknown) => v === "low" || v === "medium" || v === "high";
  return (
    !!s &&
    typeof s.likelyIssue === "string" &&
    lvl(s.severity) &&
    lvl(s.confidence) &&
    Array.isArray(s.stepsAlreadyTried) &&
    typeof s.recommendedRepair === "string" &&
    Array.isArray(s.partsLikelyNeeded) &&
    typeof s.estimatedCostNGN?.min === "number" &&
    typeof s.estimatedCostNGN?.max === "number" &&
    typeof s.estimatedTurnaround === "string" &&
    typeof s.dataSafetyNotes === "string" &&
    typeof s.engineerNotes === "string"
  );
}

function parseJson(text: string) {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/```$/, "");
  return JSON.parse(cleaned.slice(cleaned.indexOf("{"), cleaned.lastIndexOf("}") + 1));
}

async function geminiJson(profile: DeviceProfile | null, messages: ChatMessage[]) {
  let lastErr: ProviderError | undefined;
  for (const model of GEMINI_MODELS) {
    if (isResting(`gemini:${model}`)) continue;
    try {
      const res = await post(
        `${GEMINI_BASE}/models/${model}:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: HANDOFF_SYSTEM }] },
            contents: [{ role: "user", parts: [{ text: handoffPrompt(profile, messages) }] }],
            generationConfig: { responseMimeType: "application/json", maxOutputTokens: 1500, temperature: 0.2 },
          }),
        },
        `gemini ${model}`,
      );
      const j = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
      return parseJson(j.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "");
    } catch (e) {
      lastErr = e instanceof ProviderError ? e : new ProviderError((e as Error).message);
      if (lastErr.status === 429 || lastErr.status === 503) rest(`gemini:${model}`);
      else if (lastErr.status === 404 || lastErr.status === 400) rest(`gemini:${model}`, 10 * 60_000);
    }
  }
  throw lastErr ?? new ProviderError("gemini: no model available");
}

async function groqJson(profile: DeviceProfile | null, messages: ChatMessage[]) {
  let lastErr: ProviderError | undefined;
  for (const model of GROQ_MODELS) {
    if (isResting(`groq:${model}`)) continue;
    try {
      const res = await post(
        `${GROQ_BASE}/chat/completions`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
          body: JSON.stringify({
            model,
            max_tokens: 1500,
            temperature: 0.2,
            response_format: { type: "json_object" },
            messages: [
              { role: "system", content: HANDOFF_SYSTEM },
              { role: "user", content: handoffPrompt(profile, messages) },
            ],
          }),
        },
        `groq ${model}`,
      );
      const j = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      return parseJson(j.choices?.[0]?.message?.content ?? "");
    } catch (e) {
      lastErr = e instanceof ProviderError ? e : new ProviderError((e as Error).message);
      if (lastErr.status === 429 || lastErr.status === 503) rest(`groq:${model}`);
      else if (lastErr.status === 404 || lastErr.status === 400) rest(`groq:${model}`, 10 * 60_000);
    }
  }
  throw lastErr ?? new ProviderError("groq: no model available");
}

async function claudeJson(profile: DeviceProfile | null, messages: ChatMessage[]) {
  const client = new Anthropic({ timeout: TIMEOUT_MS, maxRetries: 0 });
  try {
    const response = await client.beta.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: 4000,
      system: HANDOFF_SYSTEM,
      messages: [{ role: "user", content: handoffPrompt(profile, messages) }],
      output_config: { effort: "low", format: { type: "json_schema", schema: HANDOFF_SCHEMA } },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });
    if (response.stop_reason === "refusal") throw new ProviderError("claude: refusal");
    const text = response.content.find((b) => b.type === "text");
    if (!text || text.type !== "text") throw new ProviderError("claude: no summary");
    return parseJson(text.text);
  } catch (e) {
    const status = (e as { status?: number }).status;
    if (status === 429 || status === 529) rest("claude");
    if (status === 401 || status === 400 || status === 402) rest("claude", 10 * 60_000);
    throw e instanceof ProviderError ? e : new ProviderError(`claude: ${(e as Error).message}`, status);
  }
}

/** Writes the engineer handoff summary using the same provider chain. */
export async function createHandoffSummary(profile: DeviceProfile | null, messages: ChatMessage[]) {
  const runners: { name: ProviderName; run: typeof geminiJson }[] = [];
  if (process.env.GEMINI_API_KEY) runners.push({ name: "gemini", run: geminiJson });
  if (process.env.GROQ_API_KEY) runners.push({ name: "groq", run: groqJson });
  if (process.env.ANTHROPIC_API_KEY) runners.push({ name: "claude", run: claudeJson });
  for (const r of runners) {
    try {
      const summary = await r.run(profile, messages);
      if (validSummary(summary)) return { provider: r.name, summary };
      console.warn(`FIXA handoff from ${r.name} had the wrong shape, trying next`);
    } catch (e) {
      console.warn(`FIXA handoff provider ${r.name} failed, trying next:`, (e as Error).message);
    }
  }
  return { provider: "engine" as ProviderName, summary: engineSummary(profile, messages) };
}
