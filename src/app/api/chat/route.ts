import { streamChat } from "@/lib/llm";
import type { ChatMessage, DeviceProfile } from "@/lib/types";

export async function POST(req: Request) {
  const body = (await req.json()) as { profile: DeviceProfile | null; messages: ChatMessage[] };
  const messages = (body.messages ?? []).slice(-30);
  const { provider, stream } = await streamChat(body.profile ?? null, messages);
  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-FIXA-Provider": provider, "Cache-Control": "no-store" },
  });
}
