import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { HOME_VISIT_FEE_NGN, PICKUP_FEE_NGN, PRICE_GUIDE, WARRANTY_DAYS, formatNGN } from "@/lib/data";

export const metadata = { title: "Pricing | FIXA" };

const PLANS = [
  { t: "FIXA AI diagnosis", p: "Free", d: ["Personalised to your phone", "Photo & voice support", "Diagnosis summary + price range"] },
  { t: "Pickup & delivery", p: formatNGN(PICKUP_FEE_NGN), d: ["Rider collects and returns (round trip)", "IMEI & photo handover proof", "Live repair tracking"] },
  { t: "Hub drop-off", p: "Free", d: ["Walk in to any FIXA hub", "Free in-person diagnosis", "Collect when it's ready"] },
  { t: "Home visit", p: formatNGN(HOME_VISIT_FEE_NGN), d: ["Engineer comes to you", "Best for small repairs", "Great for elders"] },
];

export default function PricingPage() {
  return (
    <>
      <PageHeader title="Simple, honest pricing" subtitle={`No hidden fees. You pay into escrow, the engineer is paid only when you confirm the fix, and every repair has a ${WARRANTY_DAYS}-day warranty.`} />
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-10">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PLANS.map((p) => (
            <div key={p.t} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="font-semibold text-slate-900">{p.t}</p>
              <p className="mt-2 text-3xl font-bold text-emerald-700">{p.p}</p>
              <ul className="mt-4 space-y-1 text-sm text-slate-600">{p.d.map((x) => <li key={x}>✓ {x}</li>)}</ul>
            </div>
          ))}
        </div>
        <section>
          <h2 className="text-2xl font-bold">Typical repair prices in Lagos</h2>
          <p className="mt-1 text-slate-600">Parts and labour included. Your engineer confirms the exact price before starting.</p>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3">Repair</th><th className="px-4 py-3">Genuine part</th><th className="px-4 py-3">Compatible part</th></tr></thead>
              <tbody>
                {PRICE_GUIDE.map((p) => (
                  <tr key={p.repair} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-medium">{p.repair}</td>
                    <td className="px-4 py-3">{formatNGN(p.genuine[0])} – {formatNGN(p.genuine[1])}</td>
                    <td className="px-4 py-3">{formatNGN(p.compatible[0])} – {formatNGN(p.compatible[1])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <div className="flex flex-wrap gap-3">
          <Link href="/chat" className="rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700">Get a free AI estimate</Link>
          <Link href="/book" className="rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-800 hover:bg-slate-50">Book a repair</Link>
        </div>
      </div>
    </>
  );
}
