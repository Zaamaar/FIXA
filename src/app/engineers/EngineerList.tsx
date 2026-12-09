"use client";

import { useMemo, useState } from "react";
import EngineerCard from "@/components/EngineerCard";
import { inputClass } from "@/components/ui";
import { ENGINEERS, TIERS } from "@/lib/data";
import type { EngineerTier } from "@/lib/types";

const BRANDS = Array.from(new Set(ENGINEERS.flatMap((e) => e.brands))).sort();
const AREAS = Array.from(new Set(ENGINEERS.map((e) => e.area))).sort();
const TIER_ORDER: EngineerTier[] = ["id-verified", "skills-tested", "fixa-certified"];

export default function EngineerList() {
  const [q, setQ] = useState("");
  const [brand, setBrand] = useState("");
  const [area, setArea] = useState("");
  const [minTier, setMinTier] = useState<EngineerTier>("id-verified");
  const [pickup, setPickup] = useState(false);
  const [sort, setSort] = useState<"rating" | "jobs" | "price">("rating");

  const list = useMemo(() => {
    const term = q.toLowerCase();
    return ENGINEERS.filter(
      (e) =>
        (!term || [e.name, e.bio, ...e.specialties, ...e.brands].join(" ").toLowerCase().includes(term)) &&
        (!brand || e.brands.includes(brand)) &&
        (!area || e.area === area) &&
        TIER_ORDER.indexOf(e.tier) >= TIER_ORDER.indexOf(minTier) &&
        (!pickup || e.offersPickup),
    ).sort((a, b) =>
      sort === "rating" ? b.rating - a.rating : sort === "jobs" ? b.jobsCompleted - a.jobsCompleted : a.startingPriceNGN - b.startingPriceNGN,
    );
  }, [q, brand, area, minTier, pickup, sort]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-6">
        <input className={`${inputClass} lg:col-span-2`} placeholder="Search: screen, Face ID, Tecno…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search engineers" />
        <select className={inputClass} value={brand} onChange={(e) => setBrand(e.target.value)} aria-label="Brand">
          <option value="">All brands</option>
          {BRANDS.map((b) => <option key={b}>{b}</option>)}
        </select>
        <select className={inputClass} value={area} onChange={(e) => setArea(e.target.value)} aria-label="Area">
          <option value="">All areas</option>
          {AREAS.map((a) => <option key={a}>{a}</option>)}
        </select>
        <select className={inputClass} value={minTier} onChange={(e) => setMinTier(e.target.value as EngineerTier)} aria-label="Minimum tier">
          {TIER_ORDER.map((t) => <option key={t} value={t}>{TIERS[t].label}{t !== "fixa-certified" ? " +" : ""}</option>)}
        </select>
        <select className={inputClass} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="Sort">
          <option value="rating">Top rated</option>
          <option value="jobs">Most jobs</option>
          <option value="price">Lowest price</option>
        </select>
        <label className="flex items-center gap-2 text-sm text-slate-700 lg:col-span-6">
          <input type="checkbox" checked={pickup} onChange={(e) => setPickup(e.target.checked)} /> Offers pickup &amp; delivery
        </label>
      </div>
      <p className="mt-6 text-sm text-slate-500">{list.length} engineers</p>
      <div className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((e) => <EngineerCard key={e.id} e={e} />)}
      </div>
      {list.length === 0 && <p className="py-10 text-center text-slate-500">No engineers match. Try fewer filters.</p>}
    </div>
  );
}
