import { PageHeader, TierBadge } from "@/components/ui";
import { COMMISSION_RATE, PRICE_GUIDE, TIERS, WARRANTY_DAYS, formatNGN } from "@/lib/data";
import type { EngineerTier } from "@/lib/types";

export const metadata = { title: "Trust & safety | FIXA" };

export default function TrustPage() {
  return (
    <>
      <PageHeader title="How FIXA keeps you safe" subtitle="Verified people, protected money, guaranteed work and proof at every handover." />
      <div className="mx-auto max-w-4xl space-y-12 px-4 py-10">
        <section>
          <h2 className="text-2xl font-bold">Engineer verification tiers</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {(Object.keys(TIERS) as EngineerTier[]).map((t) => (
              <div key={t} className="rounded-2xl border border-slate-200 p-5">
                <TierBadge tier={t} />
                <p className="mt-3 text-sm text-slate-600">{TIERS[t].description}</p>
              </div>
            ))}
          </div>
        </section>
        <section id="escrow">
          <h2 className="text-2xl font-bold">Escrow payments</h2>
          <p className="mt-2 text-slate-700">
            You pay when you book. FIXA holds the money. The engineer is paid only after the phone is back with you and you
            tap “It works”. If you don&apos;t confirm or dispute within 48 hours of delivery, payment is released automatically.
            FIXA keeps a {Math.round(COMMISSION_RATE * 100)}% commission from the engineer&apos;s side; you never pay hidden fees.
          </p>
        </section>
        <section id="warranty">
          <h2 className="text-2xl font-bold">{WARRANTY_DAYS}-day warranty</h2>
          <p className="mt-2 text-slate-700">
            Every repair booked through FIXA is covered for {WARRANTY_DAYS} days. If the same fault comes back, we fix it again at
            no cost, including pickup. Physical or water damage after the repair isn&apos;t covered.
          </p>
        </section>
        <section id="handover">
          <h2 className="text-2xl font-bold">Device handover proof</h2>
          <p className="mt-2 text-slate-700">
            At pickup, the rider logs the phone&apos;s IMEI and takes photos of all sides with you watching. The same is done at
            return. Both records appear in your repair tracker, so nobody can swap a part or a phone.
          </p>
        </section>
        <section id="privacy">
          <h2 className="text-2xl font-bold">Your data</h2>
          <p className="mt-2 text-slate-700">
            You choose whether your engineer sees the full FIXA AI chat or only the diagnosis summary. Photos you upload are
            used for the diagnosis and are not stored with your booking. We always remind you to back up and sign out first.
          </p>
        </section>
        <section id="prices">
          <h2 className="text-2xl font-bold">Spare part price guide (Lagos)</h2>
          <p className="mt-2 text-slate-700">Typical ranges, parts and labour included. Your engineer confirms the final price before starting.</p>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr><th className="px-4 py-3">Repair</th><th className="px-4 py-3">Genuine part</th><th className="px-4 py-3">Compatible part</th></tr>
              </thead>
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
      </div>
    </>
  );
}
