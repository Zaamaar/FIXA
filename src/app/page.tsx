import Link from "next/link";
import EngineerCard from "@/components/EngineerCard";
import { ENGINEERS, HUBS, WARRANTY_DAYS } from "@/lib/data";

const PERSONAS = [
  {
    who: "Ada, 17",
    use: "Gamer",
    line: "“My phone gets hot and lags in CODM.”",
    fixa: "Checks thermal throttling, charging-while-gaming and battery wear first. Talks tech.",
  },
  {
    who: "Kunle, 33",
    use: "Work phone",
    line: "“Battery dies before 3pm.”",
    fixa: "Looks at battery health, email sync and hotspot use. Offers same-day pickup so he stays reachable.",
  },
  {
    who: "Mama Bisi, 77",
    use: "Calls & WhatsApp",
    line: "“The phone is not ringing again.”",
    fixa: "Short steps, big words, one tap at a time. Checks Do Not Disturb before anything else.",
  },
];

const STEPS = [
  { n: "1", t: "Tell FIXA about your phone", d: "Model, age, how you use it and past repairs. It's saved as your device profile." },
  { n: "2", t: "Chat with FIXA AI", d: "Describe the problem or upload a photo. Most software issues get fixed right there." },
  { n: "3", t: "Hand over to an engineer", d: "If it needs hands-on work, FIXA writes a diagnosis and price range for a verified engineer." },
  { n: "4", t: "Pickup, fix, deliver", d: "We collect it, log the IMEI and photos, fix it, and deliver it back. Track every step." },
];

const TRUST = [
  { t: "Verified engineers", d: "Three tiers: ID Verified, Skills Tested and FIXA Certified." },
  { t: "Escrow payments", d: "You pay upfront. The engineer is paid only after you confirm it works." },
  { t: `${WARRANTY_DAYS}-day warranty`, d: "Every repair booked on FIXA is covered. If it fails, we fix it again." },
  { t: "Handover proof", d: "Photos and IMEI are logged at pickup and at return, so no part swaps." },
];

export default function Home() {
  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-sky-50">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
              Now in Lagos · Pickup &amp; delivery
            </span>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Phone repair that knows <span className="text-emerald-600">your</span> phone.
            </h1>
            <p className="mt-4 text-lg text-slate-600">
              Same phone, different life. FIXA AI diagnoses your phone based on how <em>you</em> use it, then
              connects you to a verified engineer who already knows the story.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/chat" className="rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white shadow-sm hover:bg-emerald-700">
                Chat with FIXA AI
              </Link>
              <Link href="/book" className="rounded-lg border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-800 hover:bg-slate-50">
                Book a repair
              </Link>
            </div>
            <p className="mt-4 text-sm text-slate-500">Free AI diagnosis · {ENGINEERS.length}+ verified engineers · {HUBS.length} walk-in hubs</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-emerald-600 text-sm font-bold text-white">F</span>
              <div>
                <p className="text-sm font-semibold">FIXA AI</p>
                <p className="text-xs text-slate-500">iPhone 14 Pro Max · Gamer · 2 yrs old</p>
              </div>
            </div>
            <div className="space-y-3 py-4 text-sm">
              <p className="ml-auto max-w-[80%] rounded-2xl rounded-br-sm bg-emerald-600 px-4 py-2 text-white">
                My phone gets really hot when I play and the battery drops fast
              </p>
              <p className="max-w-[85%] rounded-2xl rounded-bl-sm bg-slate-100 px-4 py-2 text-slate-800">
                Your profile shows 81% battery health and you often charge while gaming. That combo causes heat and
                throttling. Let&apos;s try 3 quick fixes first. If it still overheats, I&apos;ll hand you to Emeka, who
                specialises in gaming phones.
              </p>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                <p className="font-semibold">Diagnosis summary for engineer</p>
                <p className="mt-1">Likely: battery wear + heat · Est. ₦60,000 to ₦100,000 · Same day</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Same iPhone. Three different problems.</h2>
        <p className="mt-2 max-w-2xl text-slate-600">
          FIXA AI has learned from phone issues reported by all kinds of users around the world, so it adapts the
          diagnosis and the conversation to the person holding the phone.
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {PERSONAS.map((p) => (
            <div key={p.who} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-semibold text-emerald-700">{p.use}</p>
              <p className="mt-1 text-lg font-bold text-slate-900">{p.who}</p>
              <p className="mt-3 italic text-slate-700">{p.line}</p>
              <p className="mt-3 text-sm text-slate-600">{p.fixa}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">How FIXA works</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <div key={s.n} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-emerald-600 font-bold text-white">{s.n}</span>
                <p className="mt-4 font-semibold text-slate-900">{s.t}</p>
                <p className="mt-1 text-sm text-slate-600">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Top-rated engineers</h2>
            <p className="mt-2 text-slate-600">Every engineer is checked. The best are FIXA Certified.</p>
          </div>
          <Link href="/engineers" className="font-semibold text-emerald-700 hover:underline">
            See all engineers →
          </Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ENGINEERS.filter((e) => e.tier === "fixa-certified").map((e) => (
            <EngineerCard key={e.id} e={e} />
          ))}
        </div>
      </section>

      <section className="bg-emerald-900 py-16 text-white">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-2xl font-bold sm:text-3xl">Built on trust</h2>
          <p className="mt-2 max-w-2xl text-emerald-100">
            Handing over your phone is a big deal. FIXA protects you at every step.
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TRUST.map((t) => (
              <div key={t.t} className="rounded-2xl bg-white/10 p-6 ring-1 ring-white/15">
                <p className="font-semibold">{t.t}</p>
                <p className="mt-1 text-sm text-emerald-100">{t.d}</p>
              </div>
            ))}
          </div>
          <Link href="/trust" className="mt-8 inline-block font-semibold text-emerald-200 hover:underline">
            Learn how FIXA keeps you safe →
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Prefer to walk in?</h2>
            <p className="mt-2 text-slate-600">Visit a FIXA hub for walk-in diagnosis, drop-off and genuine parts.</p>
          </div>
          <Link href="/locations" className="font-semibold text-emerald-700 hover:underline">
            All hubs →
          </Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HUBS.map((h) => (
            <div key={h.id} className="rounded-2xl border border-slate-200 p-5">
              <p className="font-semibold text-slate-900">{h.name}</p>
              <p className="mt-1 text-sm text-slate-600">{h.address}</p>
              <p className="mt-2 text-xs text-slate-500">{h.hours}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
