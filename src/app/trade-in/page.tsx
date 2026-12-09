"use client";

import Link from "next/link";
import { useState } from "react";
import { PageHeader, btnPrimary, inputClass, labelClass } from "@/components/ui";
import { formatNGN } from "@/lib/data";

// Phase 2 stub: rough trade-in estimator. Replace with live resale pricing.
// Approximate used-market resale values in Naira (Dec 2026 estimate; new prices from
// Slot.ng April 2026). The offer is a trade-in share of resale value.
const BASE: Record<string, number> = {
  "iPhone 15 Pro Max": 1550000,
  "iPhone 14 Pro Max": 1000000,
  "iPhone 13": 480000,
  "iPhone 12": 330000,
  "Samsung S23 Ultra": 800000,
  "Samsung A54": 220000,
  "Tecno Camon 20": 120000,
  "Infinix Note 30": 105000,
};
const TRADE_IN_SHARE = 0.8;
const CONDITION = { "Like new": 1, Good: 0.82, Fair: 0.62, "Needs repair": 0.4 };

export default function TradeIn() {
  const [model, setModel] = useState(Object.keys(BASE)[0]);
  const [cond, setCond] = useState<keyof typeof CONDITION>("Good");
  const value = Math.round((BASE[model] * CONDITION[cond] * TRADE_IN_SHARE) / 1000) * 1000;
  return (
    <>
      <PageHeader title="Trade in your phone" subtitle="When a repair isn't worth it, get cash or credit toward your next phone." />
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <label className={labelClass} htmlFor="model">Phone</label>
            <select id="model" className={inputClass} value={model} onChange={(e) => setModel(e.target.value)}>
              {Object.keys(BASE).map((m) => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass} htmlFor="cond">Condition</label>
            <select id="cond" className={inputClass} value={cond} onChange={(e) => setCond(e.target.value as keyof typeof CONDITION)}>
              {Object.keys(CONDITION).map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="rounded-xl bg-emerald-50 p-5 text-center ring-1 ring-emerald-200">
            <p className="text-sm text-emerald-800">Estimated offer</p>
            <p className="text-3xl font-bold text-emerald-900">{formatNGN(value)}</p>
            <p className="mt-1 text-xs text-slate-600">Final offer after a free inspection at any FIXA hub.</p>
          </div>
          <Link href="/locations" className={`${btnPrimary} w-full`}>Book a free inspection</Link>
        </div>
      </div>
    </>
  );
}
