// Free delivery of contact messages and booking requests to the FIXA team's inbox
// via Web3Forms (https://web3forms.com). Set WEB3FORMS_ACCESS_KEY to enable.
// With no key, we answer { delivered: false } so the UI never claims a message was sent.

type Body = { kind?: "contact" | "booking"; subject?: string; fields?: Record<string, string> };

export async function POST(req: Request) {
  const key = process.env.WEB3FORMS_ACCESS_KEY;
  if (!key) return Response.json({ delivered: false, reason: "not-configured" });

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return Response.json({ delivered: false, reason: "bad-request" }, { status: 400 });
  }
  const fields = Object.fromEntries(
    Object.entries(body.fields ?? {}).slice(0, 25).map(([k, v]) => [k.slice(0, 40), String(v).slice(0, 2000)]),
  );
  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: key,
        subject: `FIXA ${body.kind ?? "message"}: ${(body.subject ?? "").slice(0, 80)}`,
        from_name: "FIXA website",
        ...fields,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as { success?: boolean };
    return Response.json({ delivered: res.ok && data.success === true });
  } catch {
    return Response.json({ delivered: false, reason: "network" });
  }
}
