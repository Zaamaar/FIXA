"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Avatar, Stars, TierBadge, btnPrimary, inputClass, labelClass } from "@/components/ui";
import { ENGINEERS, HOME_VISIT_FEE_NGN, HUBS, PICKUP_FEE_NGN, WARRANTY_DAYS, formatNGN, getEngineer } from "@/lib/data";
import { getAll, uid, useStore } from "@/lib/store";
import { notifyTeam } from "@/lib/notify";
import type { Booking, ServiceMode } from "@/lib/types";

const SLOTS = ["9am – 12pm", "12pm – 3pm", "3pm – 6pm"];

function tomorrow() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export default function BookingForm() {
  const params = useSearchParams();
  const router = useRouter();
  const [profiles] = useStore("profiles");
  const [handoffs] = useStore("handoffs");
  const [, setBookings] = useStore("bookings");

  const handoff = handoffs.find((h) => h.id === params.get("handoff"));
  const [engineerId, setEngineerId] = useState(params.get("engineer") ?? "");
  const [deviceId, setDeviceId] = useState(handoff?.deviceProfileId ?? "");
  const [deviceText, setDeviceText] = useState("");
  const [issue, setIssue] = useState("");
  const [mode, setMode] = useState<ServiceMode>((params.get("mode") as ServiceMode) || "pickup");
  const [hubId, setHubId] = useState(params.get("hub") ?? HUBS[0].id);
  const [address, setAddress] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState(tomorrow());
  const [slot, setSlot] = useState(SLOTS[0]);
  const [checks, setChecks] = useState({ backup: false, signout: false, sim: false });

  const engineer = getEngineer(engineerId);
  const device = profiles.find((p) => p.id === deviceId);
  const issueText = issue || handoff?.summary.likelyIssue || "";

  const estimate = useMemo(() => {
    if (handoff) return handoff.summary.estimatedCostNGN;
    const base = engineer?.startingPriceNGN ?? 10000;
    return { min: base, max: base * 3 };
  }, [handoff, engineer]);
  const fee = mode === "pickup" ? PICKUP_FEE_NGN : mode === "home-visit" ? HOME_VISIT_FEE_NGN : 0;
  const held = estimate.max + fee;
  const allChecked = checks.backup && checks.signout && checks.sim;

  const engineersForMode = ENGINEERS.filter((e) => (mode === "pickup" ? e.offersPickup : mode === "hub-dropoff" ? e.hubId === hubId : true));

  const [sending, setSending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!engineer) return;
    const now = new Date().toISOString();
    const b: Booking = {
      id: uid("FX").toUpperCase(),
      engineerId: engineer.id,
      deviceProfileId: device?.id,
      deviceLabel: device ? `${device.brand} ${device.model}` : deviceText,
      issue: issueText,
      handoffId: handoff?.id,
      mode,
      hubId: mode === "hub-dropoff" ? hubId : undefined,
      address: mode === "hub-dropoff" ? undefined : address,
      name,
      phone,
      slot: `${date}, ${slot}`,
      estimateNGN: estimate,
      paymentHeldNGN: held,
      status: "booked",
      statusHistory: [{ status: "booked", at: now }],
      createdAt: now,
    };
    setSending(true);
    setBookings([...getAll("bookings"), b]);
    const sent = await notifyTeam("booking", `${b.id} ${b.deviceLabel}`, {
      booking_id: b.id, name, phone, device: b.deviceLabel, issue: issueText, mode,
      where: mode === "hub-dropoff" ? (HUBS.find((h) => h.id === hubId)?.name ?? hubId) : address,
      slot: b.slot, engineer: engineer.name, estimate: `${formatNGN(estimate.min)} - ${formatNGN(estimate.max)}`,
    });
    router.push(`/track?id=${b.id}&sent=${sent ? 1 : 0}`);
  }

  return (
    <form onSubmit={submit} className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1fr_340px]">
      <div className="space-y-8">
        {handoff && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm">
            <p className="font-semibold text-emerald-900">FIXA AI diagnosis attached</p>
            <p className="mt-1 text-slate-700">{handoff.summary.likelyIssue}</p>
            <p className="mt-1 text-slate-600">Recommended: {handoff.summary.recommendedRepair} · {handoff.shareFullTranscript ? "Full chat shared" : "Summary only shared"}</p>
          </div>
        )}

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">1. Your phone</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="device">Device</label>
              <select id="device" className={inputClass} value={deviceId} onChange={(e) => setDeviceId(e.target.value)}>
                <option value="">Type it instead</option>
                {profiles.map((p) => <option key={p.id} value={p.id}>{p.nickname}</option>)}
              </select>
            </div>
            {!deviceId && (
              <div>
                <label className={labelClass} htmlFor="deviceText">Phone model</label>
                <input id="deviceText" required className={inputClass} placeholder="e.g. Samsung A54" value={deviceText} onChange={(e) => setDeviceText(e.target.value)} />
              </div>
            )}
            <div className="sm:col-span-2">
              <label className={labelClass} htmlFor="issue">What&apos;s wrong?</label>
              <textarea id="issue" required rows={2} className={inputClass} placeholder="e.g. Screen cracked after a fall, touch still works" value={issueText} onChange={(e) => setIssue(e.target.value)} />
              {!handoff && (
                <p className="mt-1 text-xs text-slate-500">
                  Not sure? <Link href="/chat" className="font-semibold text-emerald-700 hover:underline">Ask FIXA AI first</Link> for a free diagnosis and price range.
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">2. How should we get it?</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {([
              ["pickup", "Pickup & delivery", `Rider collects and returns · ${formatNGN(PICKUP_FEE_NGN)}`],
              ["hub-dropoff", "Drop off at a hub", "Walk in to a FIXA hub · Free"],
              ["home-visit", "Home visit", `Engineer fixes it at your place · ${formatNGN(HOME_VISIT_FEE_NGN)}`],
            ] as [ServiceMode, string, string][]).map(([m, t, d]) => (
              <label key={m} className={`cursor-pointer rounded-xl border p-4 ${mode === m ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/30" : "border-slate-200 hover:border-slate-300"}`}>
                <input type="radio" name="mode" value={m} className="sr-only" checked={mode === m} onChange={() => setMode(m)} />
                <p className="font-semibold text-slate-900">{t}</p>
                <p className="mt-1 text-xs text-slate-600">{d}</p>
              </label>
            ))}
          </div>
          {mode === "hub-dropoff" ? (
            <div>
              <label className={labelClass} htmlFor="hub">Hub</label>
              <select id="hub" className={inputClass} value={hubId} onChange={(e) => setHubId(e.target.value)}>
                {HUBS.map((h) => <option key={h.id} value={h.id}>{h.name}, {h.address}</option>)}
              </select>
            </div>
          ) : (
            <div>
              <label className={labelClass} htmlFor="address">Address in Lagos</label>
              <input id="address" required className={inputClass} placeholder="House number, street, area" value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="date">Date</label>
              <input id="date" type="date" required min={tomorrow()} className={inputClass} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <label className={labelClass} htmlFor="slot">Time window</label>
              <select id="slot" className={inputClass} value={slot} onChange={(e) => setSlot(e.target.value)}>
                {SLOTS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">3. Choose your engineer</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {engineersForMode.map((e) => (
              <label key={e.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 ${engineerId === e.id ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/30" : "border-slate-200 hover:border-slate-300"}`}>
                <input type="radio" name="engineer" className="sr-only" checked={engineerId === e.id} onChange={() => setEngineerId(e.id)} />
                <Avatar name={e.name} color={e.photo} />
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">{e.name}</p>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600"><TierBadge tier={e.tier} short /> <Stars rating={e.rating} /></div>
                  <p className="truncate text-xs text-slate-500">{e.specialties.join(" · ")}</p>
                </div>
              </label>
            ))}
          </div>
          {engineersForMode.length === 0 && <p className="text-sm text-slate-500">No engineers for this option yet. Try another.</p>}
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">4. Your details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="name">Full name</label>
              <input id="name" required className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className={labelClass} htmlFor="phone">Phone number to reach you</label>
              <input id="phone" required type="tel" className={inputClass} placeholder="+234…" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>
        </section>

        <section className="space-y-3 rounded-2xl bg-amber-50 p-5 ring-1 ring-amber-200">
          <h2 className="font-semibold text-amber-900">Before handover (required)</h2>
          {([
            ["backup", "I've backed up my photos, contacts and chats"],
            ["signout", "I've signed out of iCloud / Google or will give the engineer a passcode only if needed"],
            ["sim", "I'll remove my SIM and memory card"],
          ] as [keyof typeof checks, string][]).map(([k, t]) => (
            <label key={k} className="flex items-start gap-2 text-sm text-amber-950">
              <input type="checkbox" className="mt-1" checked={checks[k]} onChange={(e) => setChecks({ ...checks, [k]: e.target.checked })} /> {t}
            </label>
          ))}
        </section>
      </div>

      <aside className="lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-slate-900">Summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">Engineer</dt><dd className="font-medium">{engineer?.name ?? "Not chosen"}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Estimated repair</dt><dd className="font-medium">{formatNGN(estimate.min)} – {formatNGN(estimate.max)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">{mode === "pickup" ? "Pickup & delivery" : mode === "home-visit" ? "Home visit" : "Hub drop-off"}</dt><dd className="font-medium">{fee ? formatNGN(fee) : "Free"}</dd></div>
            <div className="flex justify-between border-t border-slate-100 pt-2 text-base"><dt className="font-semibold">Pay on handover (max)</dt><dd className="font-bold">{formatNGN(held)}</dd></div>
          </dl>
          <p className="mt-3 text-xs text-slate-500">
            Nothing is charged online. The engineer confirms the final price before starting, and you pay on handover only after you confirm the fix. {WARRANTY_DAYS}-day warranty included.
          </p>
          <button type="submit" className={`${btnPrimary} mt-5 w-full`} disabled={!engineer || !allChecked || sending}>
            {sending ? "Sending…" : "Request booking"}
          </button>
          <p className="mt-2 text-center text-xs text-slate-400">No payment now. Online payment protection (escrow) is coming soon.</p>
        </div>
      </aside>
    </form>
  );
}
