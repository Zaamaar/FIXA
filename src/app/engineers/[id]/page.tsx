import Link from "next/link";
import { notFound } from "next/navigation";
import { Avatar, Stars, TierBadge } from "@/components/ui";
import { ENGINEERS, TIERS, WARRANTY_DAYS, formatNGN, getEngineer, getHub } from "@/lib/data";

export function generateStaticParams() {
  return ENGINEERS.map((e) => ({ id: e.id }));
}

const REVIEWS = [
  { name: "Tola", text: "Explained everything before starting. Phone came back exactly as promised.", stars: 5 },
  { name: "Ifeanyi", text: "Pickup was on time and I could see each step in the tracker.", stars: 5 },
  { name: "Grace", text: "Very patient with my mum. Fixed it and showed her how to use it.", stars: 4 },
];

export default async function EngineerPage({ params }: PageProps<"/engineers/[id]">) {
  const { id } = await params;
  const e = getEngineer(id);
  if (!e) notFound();
  const hub = getHub(e.hubId);
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link href="/engineers" className="text-sm font-semibold text-emerald-700 hover:underline">← All engineers</Link>
      <div className="mt-6 grid gap-8 md:grid-cols-[1fr_300px]">
        <div>
          <div className="flex items-center gap-4">
            <Avatar name={e.name} color={e.photo} size="lg" />
            <div>
              <h1 className="text-3xl font-bold text-slate-900">{e.name}</h1>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                <TierBadge tier={e.tier} /> <Stars rating={e.rating} /> ({e.reviews} reviews)
              </div>
            </div>
          </div>
          <p className="mt-6 text-lg text-slate-700">{e.bio}</p>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              ["Jobs on FIXA", e.jobsCompleted],
              ["Experience", `${e.yearsExperience} yrs`],
              ["Replies in", e.responseTime],
              ["From", formatNGN(e.startingPriceNGN)],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200">
                <p className="text-xs text-slate-500">{k}</p>
                <p className="mt-1 font-semibold text-slate-900">{v}</p>
              </div>
            ))}
          </div>
          <h2 className="mt-8 font-semibold text-slate-900">Specialties</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {e.specialties.map((s) => <span key={s} className="rounded-md bg-emerald-50 px-2.5 py-1 text-sm text-emerald-800">{s}</span>)}
          </div>
          <h2 className="mt-6 font-semibold text-slate-900">Brands</h2>
          <p className="mt-1 text-slate-700">{e.brands.join(", ")}</p>
          <h2 className="mt-6 font-semibold text-slate-900">Languages</h2>
          <p className="mt-1 text-slate-700">{e.languages.join(", ")}</p>
          <h2 className="mt-8 font-semibold text-slate-900">Recent reviews</h2>
          <ul className="mt-3 space-y-3">
            {REVIEWS.map((r) => (
              <li key={r.name} className="rounded-xl border border-slate-200 p-4">
                <p className="text-sm font-semibold">{r.name} · {"★".repeat(r.stars)}</p>
                <p className="mt-1 text-sm text-slate-700">{r.text}</p>
              </li>
            ))}
          </ul>
        </div>
        <aside className="space-y-4 md:sticky md:top-20 md:self-start">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <Link href={`/book?engineer=${e.id}`} className="block rounded-lg bg-emerald-600 px-4 py-3 text-center font-semibold text-white hover:bg-emerald-700">
              Book {e.name.split(" ")[0]}
            </Link>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              <li>✓ {TIERS[e.tier].description}</li>
              <li>✓ Escrow: paid only after you confirm the fix</li>
              <li>✓ {WARRANTY_DAYS}-day FIXA warranty</li>
              <li>{e.offersPickup ? "✓ Pickup & delivery available" : "• Home visit or hub drop-off only"}</li>
            </ul>
          </div>
          {hub && (
            <div className="rounded-2xl bg-slate-50 p-5 text-sm ring-1 ring-slate-200">
              <p className="font-semibold text-slate-900">Works from {hub.name}</p>
              <p className="mt-1 text-slate-600">{hub.address}</p>
              <p className="mt-1 text-slate-500">{hub.hours}</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
