import { createHandoffSummary } from "@/lib/llm";
import type { ChatMessage, DeviceProfile } from "@/lib/types";

export async function POST(req: Request) {
  const body = (await req.json()) as { profile: DeviceProfile | null; messages: ChatMessage[] };
  const { provider, summary } = await createHandoffSummary(body.profile ?? null, body.messages ?? []);
  return Response.json({ summary, provider });
}
