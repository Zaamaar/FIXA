export async function notifyTeam(kind: "contact" | "booking", subject: string, fields: Record<string, string>): Promise<boolean> {
  try {
    const res = await fetch("/api/notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, subject, fields }),
    });
    const data = (await res.json()) as { delivered?: boolean };
    return data.delivered === true;
  } catch {
    return false;
  }
}

export function whatsappLink(text: string) {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2348000000000";
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
