"use client";

import { useState } from "react";
import { PageHeader, TierBadge } from "@/components/ui";
import { COMMISSION_RATE, ENGINEERS, formatNGN, getEngineer } from "@/lib/data";
import { useStore } from "@/lib/store";
import { statusLabel } from "@/lib/tracking";

// Phase 2 preview: in production this is behind engineer auth (Supabase) and reads
// only the jobs assigned to the signed-in engineer.

const INVENTORY = [
  { part: "iPhone 13 battery (genuine)", qty: 3, low: false },
  { part: "iPhone 14 Pro screen (OLED, compatible)", qty: 1, low: true },
  { part: "USB-C charging port flex (Samsung A-series)", qty: 8, low: false },
  { part: "Tecno Spark 10 screen", qty: 0, low: true },
];

export default function EngineerDashboard() {
  const [engineerId, setEngineerId] = useState(ENGINEERS[0].id);
  const [bookings] = useStore("bookings");
  const [handoffs] = useStore("handoffs");
  const e = getEngineer(engineerId)!;
  const jobs = bookings.filter((b) => b.engineerId === engineerId);
  const active = jobs.filter((j) => j.status !== "confirmed");
  const paid = jobs.filter((j) => j.status === "confirmed").reduce((s, j) => s + j.paymentHeldNGN, 0);
  const pending = active.reduce((s, j) => s + j.paymentHeldNGN, 0);

  return (
    <>
      <PageHeader title="Engineer dashboard" subtitle="Preview: jobs, AI diagnosis handoffs, earnings and inventory in one place.">
        <div className="mt-4 flex items-center gap-3">
          <label htmlFor="eng" className="text-sm text-slate-600">Viewing as</label>
          <select id="eng" className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm" value={engineerId} onChange={(ev) => setEngineerId(ev.target.value)}>
            {ENGINEERS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select>
          <TierBadge tier={e.tier} />
        </div>
      </PageHeader>
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-10">
        <div className="grid gap-4 sm:grid-cols-4">
          {[
            ["Active jobs", active.length],
            ["Awaiting customer payment", formatNGN(pending)],
            ["Paid out (after commission)", formatNGN(paid * (1 - COMMISSION_RATE))],
            ["Lifetime FIXA jobs", e.jobsCompleted],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs text-slate-500">{k}</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{v}</p>
            </div>
          ))}
        </div>

        <section>
          <h2 className="text-lg font-semibold">Job queue</h2>
          {jobs.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">No jobs for {e.name} yet. Book one from the customer side to see it here.</p>
          ) : (
            <div className="mt-3 space-y-3">
              {[...jobs].reverse().map((j) => {
                const h = handoffs.find((x) => x.id === j.handoffId);
                return (
                  <details key={j.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2">
                      <span><span className="font-semibold">{j.deviceLabel}</span> <span className="text-sm text-slate-500">· {j.name} · {j.slot}</span></span>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">{statusLabel(j.status, j.mode).split(" (")[0]}</span>
                    </summary>
                    <div className="mt-4 space-y-3 text-sm">
                      <p><strong>Customer says:</strong> {j.issue}</p>
                      {h ? (
                        <div className="rounded-xl bg-emerald-50 p-4 ring-1 ring-emerald-200">
                          <p className="font-semibold text-emerald-900">FIXA AI handoff</p>
                          <p className="mt-1"><strong>Likely:</strong> {h.summary.likelyIssue}</p>
                          <p><strong>Repair:</strong> {h.summary.recommendedRepair} · <strong>Parts:</strong> {h.summary.partsLikelyNeeded.join(", ") || "None"}</p>
                          <p><strong>Tried:</strong> {h.summary.stepsAlreadyTried.join("; ") || "Nothing yet"}</p>
                          <p><strong>Notes:</strong> {h.summary.engineerNotes}</p>
                          {h.shareFullTranscript ? (
                            <details className="mt-2">
                              <summary className="cursor-pointer font-semibold text-emerald-800">Full chat ({h.transcript.length} messages)</summary>
                              <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                                {h.transcript.map((m, i) => <p key={i} className="whitespace-pre-wrap"><strong>{m.role === "user" ? "Customer" : "FIXA"}:</strong> {m.content}</p>)}
                              </div>
                            </details>
                          ) : (
                            <p className="mt-2 text-xs text-slate-600">Customer chose to share the summary only.</p>
                          )}
                        </div>
                      ) : (
                        <p className="text-slate-500">No AI handoff attached. Run a diagnosis on arrival.</p>
                      )}
                      <p className="text-slate-600">Estimate {formatNGN(j.estimateNGN.min)} – {formatNGN(j.estimateNGN.max)} · Your payout after {Math.round(COMMISSION_RATE * 100)}% commission: up to {formatNGN(j.paymentHeldNGN * (1 - COMMISSION_RATE))}</p>
                    </div>
                  </details>
                );
              })}
            </div>
          )}
        </section>

        <section>
          <h2 className="text-lg font-semibold">Inventory</h2>
          <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600"><tr><th className="px-4 py-3">Part</th><th className="px-4 py-3">In stock</th><th className="px-4 py-3" /></tr></thead>
              <tbody>
                {INVENTORY.map((i) => (
                  <tr key={i.part} className="border-t border-slate-100">
                    <td className="px-4 py-3">{i.part}</td>
                    <td className="px-4 py-3">{i.qty}</td>
                    <td className="px-4 py-3">{i.low && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">Reorder</span>}</td>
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
