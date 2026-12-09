"use client";

import { useState } from "react";
import type { DeviceProfile, RepairHistoryItem, TechComfort, UsageType } from "@/lib/types";
import { USAGE_LABELS } from "@/lib/data";
import { uid } from "@/lib/store";
import { btnPrimary, btnSecondary, inputClass, labelClass } from "./ui";

const BRANDS = ["Apple", "Samsung", "Tecno", "Infinix", "itel", "Xiaomi", "Google", "Oppo", "Other"];
const AGE_RANGES = ["Under 18", "18-24", "25-34", "35-49", "50-64", "65+"];

export default function DeviceForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: DeviceProfile;
  onSave: (p: DeviceProfile) => void;
  onCancel?: () => void;
}) {
  const [p, setP] = useState<DeviceProfile>(
    initial ?? {
      id: uid("dev"),
      nickname: "",
      brand: "Apple",
      model: "",
      ownerAgeRange: "25-34",
      usageType: "everyday",
      techComfort: "average",
      repairHistory: [],
      createdAt: new Date().toISOString(),
    },
  );
  const [hist, setHist] = useState<RepairHistoryItem>({ date: "", issue: "" });

  const set = <K extends keyof DeviceProfile>(k: K, v: DeviceProfile[K]) => setP((prev) => ({ ...prev, [k]: v }));
  const num = (v: string) => (v === "" ? undefined : Number(v));

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        onSave({ ...p, nickname: p.nickname || `${p.brand} ${p.model}` });
      }}
    >
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">The phone</legend>
        <div>
          <label className={labelClass} htmlFor="brand">Brand</label>
          <select id="brand" className={inputClass} value={p.brand} onChange={(e) => set("brand", e.target.value)}>
            {BRANDS.map((b) => <option key={b}>{b}</option>)}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="model">Model</label>
          <input id="model" required className={inputClass} placeholder="e.g. iPhone 14 Pro Max" value={p.model} onChange={(e) => set("model", e.target.value)} />
        </div>
        <div>
          <label className={labelClass} htmlFor="storage">Storage</label>
          <input id="storage" className={inputClass} placeholder="e.g. 256GB" value={p.storage ?? ""} onChange={(e) => set("storage", e.target.value)} />
        </div>
        <div>
          <label className={labelClass} htmlFor="year">Year bought</label>
          <input id="year" type="number" min={2010} max={2030} className={inputClass} placeholder="2023" value={p.purchaseYear ?? ""} onChange={(e) => set("purchaseYear", num(e.target.value))} />
        </div>
        <div>
          <label className={labelClass} htmlFor="battery">Battery health % (if you know)</label>
          <input id="battery" type="number" min={1} max={100} className={inputClass} placeholder="e.g. 84" value={p.batteryHealth ?? ""} onChange={(e) => set("batteryHealth", num(e.target.value))} />
        </div>
        <div>
          <label className={labelClass} htmlFor="nickname">Nickname (optional)</label>
          <input id="nickname" className={inputClass} placeholder="e.g. Mum's phone" value={p.nickname} onChange={(e) => set("nickname", e.target.value)} />
        </div>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">How it&apos;s used</legend>
        <div>
          <label className={labelClass} htmlFor="age">Age of the person using it</label>
          <select id="age" className={inputClass} value={p.ownerAgeRange} onChange={(e) => set("ownerAgeRange", e.target.value)}>
            {AGE_RANGES.map((a) => <option key={a}>{a}</option>)}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="usage">Mostly used for</label>
          <select id="usage" className={inputClass} value={p.usageType} onChange={(e) => set("usageType", e.target.value as UsageType)}>
            {Object.entries(USAGE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="comfort">Comfort with tech</label>
          <select id="comfort" className={inputClass} value={p.techComfort} onChange={(e) => set("techComfort", e.target.value as TechComfort)}>
            <option value="beginner">Beginner: keep it simple</option>
            <option value="average">Average</option>
            <option value="expert">Expert: give me the details</option>
          </select>
        </div>
        <div>
          <label className={labelClass} htmlFor="hours">Screen time per day (hours)</label>
          <input id="hours" type="number" min={0} max={24} className={inputClass} value={p.dailyScreenHours ?? ""} onChange={(e) => set("dailyScreenHours", num(e.target.value))} />
        </div>
        <div>
          <label className={labelClass} htmlFor="charging">Charging habits</label>
          <input id="charging" className={inputClass} placeholder="e.g. overnight, fast charger, power bank" value={p.chargingHabits ?? ""} onChange={(e) => set("chargingHabits", e.target.value)} />
        </div>
        <div>
          <label className={labelClass} htmlFor="case">Case &amp; screen protector</label>
          <input id="case" className={inputClass} placeholder="e.g. rugged case, no protector" value={p.caseAndProtector ?? ""} onChange={(e) => set("caseAndProtector", e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className={labelClass} htmlFor="known">Anything else we should know?</label>
          <textarea id="known" rows={2} className={inputClass} placeholder="e.g. dropped in water last year, Face ID stopped once" value={p.knownIssues ?? ""} onChange={(e) => set("knownIssues", e.target.value)} />
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Repair history</legend>
        {p.repairHistory.length > 0 && (
          <ul className="mb-3 space-y-2">
            {p.repairHistory.map((r, i) => (
              <li key={i} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
                <span><strong>{r.date || "Unknown date"}</strong>: {r.issue}{r.fixedBy ? ` (${r.fixedBy})` : ""}</span>
                <button type="button" className="text-slate-500 hover:text-red-600" onClick={() => set("repairHistory", p.repairHistory.filter((_, j) => j !== i))}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="grid gap-2 sm:grid-cols-[140px_1fr_160px_auto]">
          <input aria-label="Repair date" type="month" className={inputClass} value={hist.date} onChange={(e) => setHist({ ...hist, date: e.target.value })} />
          <input aria-label="What was fixed" className={inputClass} placeholder="What was fixed?" value={hist.issue} onChange={(e) => setHist({ ...hist, issue: e.target.value })} />
          <input aria-label="Fixed by" className={inputClass} placeholder="Fixed by (optional)" value={hist.fixedBy ?? ""} onChange={(e) => setHist({ ...hist, fixedBy: e.target.value })} />
          <button
            type="button"
            className={btnSecondary}
            disabled={!hist.issue}
            onClick={() => {
              set("repairHistory", [...p.repairHistory, hist]);
              setHist({ date: "", issue: "" });
            }}
          >
            Add
          </button>
        </div>
      </fieldset>

      <div className="flex gap-3">
        <button type="submit" className={btnPrimary}>Save device</button>
        {onCancel && <button type="button" className={btnSecondary} onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
