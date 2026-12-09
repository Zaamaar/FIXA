"use client";

import { whatsappLink } from "@/lib/notify";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Avatar, TierBadge, btnPrimary, btnSecondary, inputClass } from "@/components/ui";
import { WARRANTY_DAYS, formatNGN, getEngineer, getHub } from "@/lib/data";
import { getAll, useStore } from "@/lib/store";
import { STATUS_FLOW, nextStatus, statusLabel } from "@/lib/tracking";
import type { Booking, HandoverProof } from "@/lib/types";

function fmt(iso: string) {
  return new Date(iso).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" });
}

function maskImei(imei: string) {
  return imei.length > 6 ? `${imei.slice(0, 4)}••••••${imei.slice(-4)}` : imei;
}

export default function Tracker() {
  const params = useSearchParams();
  const router = useRouter();
  const [bookings, setBookings] = useStore("bookings");
  const [handoffs] = useStore("handoffs");
  const [imei, setImei] = useState("");
  const [lookup, setLookup] = useState("");
  const id = params.get("id");
  const b = bookings.find((x) => x.id === id);
  const sentParam = params.get("sent");

  function update(patch: Partial<Booking>) {
    if (!b) return;
    setBookings(getAll("bookings").map((x) => (x.id === b.id ? { ...x, ...patch } : x)));
  }

  function advance() {
    if (!b) return;
    const next = nextStatus(b.status);
    if (!next) return;
    const now = new Date().toISOString();
    const patch: Partial<Booking> = { status: next, statusHistory: [...b.statusHistory, { status: next, at: now }] };
    const proof: HandoverProof = { imei: imei || "356938035643809", photos: 4, loggedAt: now };
    if (next === "picked-up") patch.pickupProof = proof;
    if (next === "delivered") patch.returnProof = { ...proof, imei: b.pickupProof?.imei ?? proof.imei };
    if (next === "confirmed") {
      const w = new Date();
      w.setDate(w.getDate() + WARRANTY_DAYS);
      patch.warrantyEndsAt = w.toISOString();
    }
    update(patch);
  }

  if (!b) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(`/track?id=${lookup.trim().toUpperCase()}`);
          }}
        >
          <input className={inputClass} placeholder="Enter booking ID, e.g. FX_AB12CD…" value={lookup} onChange={(e) => setLookup(e.target.value)} aria-label="Booking ID" />
          <button className={btnPrimary}>Track</button>
        </form>
        {id && <p className="mt-3 text-sm text-red-600">We couldn&apos;t find booking {id} on this device.</p>}
        <h2 className="mt-10 font-semibold text-slate-900">Your bookings</h2>
        {bookings.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">No bookings yet. <Link href="/book" className="font-semibold text-emerald-700 hover:underline">Book a repair</Link></p>
        ) : (
          <ul className="mt-3 space-y-2">
            {[...bookings].reverse().map((x) => (
              <li key={x.id}>
                <Link href={`/track?id=${x.id}`} className="flex items-center justify-between rounded-xl border border-slate-200 p-4 hover:border-emerald-400">
                  <span>
                    <span className="font-semibold">{x.deviceLabel}</span>
                    <span className="block text-sm text-slate-500">{x.id} · {getEngineer(x.engineerId)?.name}</span>
                  </span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">{statusLabel(x.status, x.mode).split(" (")[0]}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  const e = getEngineer(b.engineerId);
  const hub = getHub(b.hubId);
  const handoff = handoffs.find((h) => h.id === b.handoffId);
  const currentIdx = STATUS_FLOW.indexOf(b.status);
  const reachedAt = (s: string) => b.statusHistory.find((h) => h.status === s)?.at;

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1fr_340px]">
      <div>
        <Link href="/track" className="text-sm font-semibold text-emerald-700 hover:underline">← All bookings</Link>
        <h2 className="mt-3 text-2xl font-bold text-slate-900">{b.deviceLabel}</h2>
        <p className="text-sm text-slate-500">Booking {b.id} · {b.slot}</p>
        <p className="mt-2 text-slate-700">{b.issue}</p>
        {sentParam === "1" && (
          <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900 ring-1 ring-emerald-200">Your booking request has been sent to the FIXA team. We&apos;ll contact you on {b.phone} to confirm.</p>
        )}
        {sentParam === "0" && (
          <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-950 ring-1 ring-amber-200">
            Your request is saved on this device. To confirm it with the FIXA team,{" "}
            <a className="font-semibold underline" target="_blank" rel="noopener noreferrer" href={whatsappLink(`Hi FIXA, please confirm my booking ${b.id}: ${b.deviceLabel}, ${b.issue}. ${b.slot}. I'm ${b.name}, ${b.phone}.`)}>send it on WhatsApp</a>.
          </p>
        )}

        <ol className="mt-8 space-y-0">
          {STATUS_FLOW.map((s, i) => {
            const done = i <= currentIdx;
            const at = reachedAt(s);
            return (
              <li key={s} className="relative flex gap-4 pb-6 last:pb-0">
                {i < STATUS_FLOW.length - 1 && <span className={`absolute left-[11px] top-6 h-full w-0.5 ${i < currentIdx ? "bg-emerald-500" : "bg-slate-200"}`} />}
                <span className={`z-10 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${done ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-500"}`}>
                  {done ? "✓" : i + 1}
                </span>
                <div>
                  <p className={`font-medium ${done ? "text-slate-900" : "text-slate-400"}`}>{statusLabel(s, b.mode)}</p>
                  {at && <p className="text-xs text-slate-500">{fmt(at)}</p>}
                  {s === "picked-up" && b.pickupProof && (
                    <p className="mt-1 text-xs text-slate-600">IMEI {maskImei(b.pickupProof.imei)} · {b.pickupProof.photos} photos logged</p>
                  )}
                  {s === "delivered" && b.returnProof && (
                    <p className={`mt-1 text-xs ${b.returnProof.imei === b.pickupProof?.imei ? "text-emerald-700" : "text-red-600"}`}>
                      IMEI {maskImei(b.returnProof.imei)} · {b.returnProof.photos} photos · {b.returnProof.imei === b.pickupProof?.imei ? "Matches pickup ✓" : "Does not match pickup"}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        {b.status !== "confirmed" && (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-5">
            <p className="text-sm font-semibold text-slate-700">Repair progress preview</p>
            <p className="mt-1 text-xs text-slate-500">Live updates from your rider and engineer are coming soon. Move through the steps to see how tracking will work.</p>
            {b.status === "booked" && (
              <input className={`${inputClass} mt-3`} placeholder="IMEI logged at pickup (dial *#06#)" value={imei} onChange={(ev) => setImei(ev.target.value.replace(/\D/g, "").slice(0, 15))} />
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              {b.status === "delivered" ? (
                <>
                  <button className={btnPrimary} onClick={advance}>It works: confirm repair</button>
                  <button className={btnSecondary} onClick={() => alert("A FIXA agent will call you. You do not pay until this is resolved.")}>Report a problem</button>
                </>
              ) : (
                <button className={btnSecondary} onClick={advance}>Preview next step →</button>
              )}
            </div>
          </div>
        )}
      </div>

      <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        {e && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <Avatar name={e.name} color={e.photo} />
              <div>
                <p className="font-semibold">{e.name}</p>
                <TierBadge tier={e.tier} short />
              </div>
            </div>
            <p className="mt-3 text-sm text-slate-600">
              {b.mode === "pickup" ? `Pickup & delivery to ${b.address}` : b.mode === "home-visit" ? `Home visit at ${b.address}` : `Drop-off at ${hub?.name}, ${hub?.address}`}
            </p>
          </div>
        )}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm text-sm">
          <p className="font-semibold text-slate-900">Payment due on handover</p>
          <p className="mt-1 text-2xl font-bold">{formatNGN(b.paymentHeldNGN)}</p>
          <p className="mt-1 text-slate-600">{b.status === "confirmed" ? "Thank you! Your repair is complete." : "Estimated upper amount. The engineer confirms the final price before starting. Nothing is charged online."}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm text-sm">
          <p className="font-semibold text-slate-900">Warranty</p>
          <p className="mt-1 text-slate-600">
            {b.warrantyEndsAt ? `Covered until ${new Date(b.warrantyEndsAt).toLocaleDateString("en-NG", { dateStyle: "long" })}` : `${WARRANTY_DAYS} days, starts when you confirm the fix.`}
          </p>
        </div>
        {handoff && (
          <div className="rounded-2xl bg-emerald-50 p-5 text-sm ring-1 ring-emerald-200">
            <p className="font-semibold text-emerald-900">AI diagnosis shared with engineer</p>
            <p className="mt-1 text-slate-700">{handoff.summary.likelyIssue}</p>
          </div>
        )}
      </aside>
    </div>
  );
}
