import Anthropic from "@anthropic-ai/sdk";
import type { BetaMessageParam } from "@anthropic-ai/sdk/resources/beta/messages/messages";
import { MODEL, hasApiKey, systemPrompt } from "@/lib/fixa-ai";
import { engineReply } from "@/lib/fixa-engine";
import type { ChatMessage, DeviceProfile } from "@/lib/types";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"] as const;
type ImageType = (typeof IMAGE_TYPES)[number];

function toApiMessages(messages: ChatMessage[]): BetaMessageParam[] {
  return messages.map((m) => {
    if (m.role === "user" && m.image && IMAGE_TYPES.includes(m.image.mediaType as ImageType)) {
      return {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: m.image.mediaType as ImageType,
              data: m.image.data,
            },
          },
          { type: "text", text: m.content || "Here is a photo of my phone." },
        ],
      };
    }
    return { role: m.role, content: m.content || "(no text)" };
  });
}

export async function POST(req: Request) {
  const body = (await req.json()) as { profile: DeviceProfile | null; messages: ChatMessage[] };
  const messages = (body.messages ?? []).slice(-30);
  const profile = body.profile ?? null;
  const encoder = new TextEncoder();

  if (!hasApiKey()) {
    // Free mode: rule-based FIXA engine, personalised by the device profile.
    const text = engineReply(profile, messages);
    const stream = new ReadableStream({
      async start(controller) {
        for (const word of text.split(/(\s+)/)) {
          controller.enqueue(encoder.encode(word));
          await new Promise((r) => setTimeout(r, 12));
        }
        controller.close();
      },
    });
    return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }

  const client = new Anthropic();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        const s = client.beta.messages.stream({
          model: MODEL,
          max_tokens: 8000,
          system: systemPrompt(profile),
          messages: toApiMessages(messages),
          output_config: { effort: "medium" },
          // Re-runs the request on a fallback model if a safety classifier declines it.
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
        });
        for await (const event of s) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        const final = await s.finalMessage();
        if (final.stop_reason === "refusal") {
          controller.enqueue(
            encoder.encode(
              "\n\nSorry, I can't help with that here. Please book an engineer or visit a FIXA hub.",
            ),
          );
        }
      } catch (err) {
        console.error("FIXA chat error", err);
        controller.enqueue(
          encoder.encode("\n\nFIXA is having trouble right now. Please try again in a moment."),
        );
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
