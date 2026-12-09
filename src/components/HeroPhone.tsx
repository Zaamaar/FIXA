"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { EarbudsIcon, ChargerIcon, TabletIcon, WatchIcon, PowerBankIcon } from "./Gadgets";

// A looping story on the phone screen: chat → diagnosis → repair tracker.
const DURATIONS = [1300, 900, 2100, 1400, 900, 2800, 1300, 1300, 1300, 2200];
const STATIC_STEP = 5; // what reduced-motion users see: the finished diagnosis

const TRACK = ["Rider picked up your phone", "Engineer is replacing the battery", "Quality check passed", "Delivered. Payment released"];

function Typing() {
  return (
    <div className="flex w-12 items-center gap-1 rounded-2xl rounded-bl-sm bg-slate-100 px-3 py-2.5">
      {[0, 1, 2].map((i) => (
        <span key={i} className="h-1.5 w-1.5 rounded-full bg-slate-400 motion-safe:animate-dot" style={{ animationDelay: `${i * 0.15}s` }} />
      ))}
    </div>
  );
}

export default function HeroPhone() {
  const reduced = useReducedMotion();
  const [tick, setTick] = useState(0);
  const step = reduced ? STATIC_STEP : tick;
  const tiltRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced) return;
    const t = setTimeout(() => setTick((s) => (s + 1) % DURATIONS.length), DURATIONS[tick]);
    return () => clearTimeout(t);
  }, [tick, reduced]);

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reduced || e.pointerType !== "mouse" || !tiltRef.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    tiltRef.current.style.transform = `rotateY(${x * 22}deg) rotateX(${-y * 16}deg)`;
  }
  function onLeave() {
    if (tiltRef.current) tiltRef.current.style.transform = "rotateY(-10deg) rotateX(4deg)";
  }

  const tracking = step >= 6;

  return (
    <div className="relative mx-auto w-full max-w-md select-none" onPointerMove={onMove} onPointerLeave={onLeave} aria-label="Animated preview of the FIXA app" role="img">
      {/* glow */}
      <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-emerald-300 to-sky-300 blur-3xl motion-safe:animate-glow" />

      {/* floating gadgets */}
      <EarbudsIcon className="absolute -left-2 top-4 hidden h-20 w-20 motion-safe:animate-float sm:block lg:-left-8 lg:h-24 lg:w-24" />
      <WatchIcon className="absolute -right-1 top-10 h-16 w-16 motion-safe:animate-float-slow sm:h-20 sm:w-20 lg:-right-6" />
      <ChargerIcon className="absolute -left-2 bottom-16 h-16 w-16 motion-safe:animate-float-slow sm:h-20 sm:w-20 lg:-left-10" />
      <TabletIcon className="absolute -right-3 bottom-6 hidden h-24 w-24 motion-safe:animate-float sm:block lg:-right-12 lg:h-28 lg:w-28" />
      <PowerBankIcon className="absolute bottom-0 left-1/3 hidden h-14 w-14 motion-safe:animate-float lg:block" />

      <div className="relative mx-auto" style={{ perspective: "1100px", width: "min(260px, 70vw)" }}>
        <div
          ref={tiltRef}
          className="motion-safe:animate-float"
          style={{ transform: "rotateY(-10deg) rotateX(4deg)", transformStyle: "preserve-3d", transition: "transform 0.25s ease-out" }}
        >
          {/* phone body */}
          <div className="relative aspect-[9/18.5] rounded-[2.6rem] bg-gradient-to-br from-slate-700 to-slate-950 p-[7px] shadow-[0_30px_60px_-15px_rgba(15,23,42,0.55),inset_0_0_0_1.5px_rgba(255,255,255,0.12)]">
            <span className="absolute -left-[2px] top-24 h-10 w-[3px] rounded-l bg-slate-600" />
            <span className="absolute -right-[2px] top-32 h-14 w-[3px] rounded-r bg-slate-600" />
            <div className="relative flex h-full flex-col overflow-hidden rounded-[2.1rem] bg-white">
              {/* island */}
              <div className="absolute left-1/2 top-2 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-slate-950" />
              {/* app bar */}
              <div className="flex items-center gap-2 bg-emerald-600 px-4 pb-2.5 pt-8 text-white">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-white/20 text-[10px] font-bold">F</span>
                <div className="leading-tight">
                  <p className="text-[11px] font-semibold">{tracking ? "Repair tracker" : "FIXA AI"}</p>
                  <p className="text-[8px] text-emerald-100">{tracking ? "Booking FX-4821" : "iPhone 13 · 2 yrs · Work phone"}</p>
                </div>
              </div>

              {!tracking ? (
                <div className="flex flex-1 flex-col justify-end gap-1.5 px-2.5 pb-3 text-[10.5px] leading-snug">
                  <p className="max-w-[88%] rounded-2xl rounded-bl-sm bg-slate-100 px-3 py-1.5 text-slate-800">
                    Hi! I&apos;m FIXA. Tell me what&apos;s wrong with your phone.
                  </p>
                  {step >= 0 && (
                    <p key="u1" className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-emerald-600 px-3 py-1.5 text-white motion-safe:animate-pop-in">
                      My battery dies by 3pm
                    </p>
                  )}
                  {step === 1 && <Typing />}
                  {step >= 2 && (
                    <p key="a1" className="max-w-[88%] rounded-2xl rounded-bl-sm bg-slate-100 px-3 py-1.5 text-slate-800 motion-safe:animate-pop-in">
                      Battery health is 79%, so it&apos;s worn. Try Low Power Mode first.
                    </p>
                  )}
                  {step >= 3 && (
                    <p key="u2" className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-emerald-600 px-3 py-1.5 text-white motion-safe:animate-pop-in">
                      Still dying 😕
                    </p>
                  )}
                  {step === 4 && <Typing />}
                  {step >= 5 && (
                    <div key="card" className="rounded-xl border border-emerald-200 bg-emerald-50 p-2 text-emerald-950 motion-safe:animate-pop-in">
                      <p className="text-[9px] font-semibold uppercase tracking-wide text-emerald-700">Diagnosis for engineer</p>
                      <p className="mt-0.5 font-semibold">Worn battery</p>
                      <p className="text-[9.5px] text-emerald-900">Replace battery · ₦35k–60k · Same day</p>
                      <p className="mt-1.5 rounded-lg bg-emerald-600 py-1 text-center text-[9.5px] font-semibold text-white">Hand to an engineer</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-1 flex-col gap-2.5 px-3 py-4 text-[10.5px]">
                  {TRACK.map((t, i) => {
                    const done = step - 6 > i;
                    const active = step - 6 === i;
                    if (step - 6 < i) return <div key={t} className="h-6" />;
                    return (
                      <div key={t} className="flex items-start gap-2 motion-safe:animate-pop-in">
                        <span className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full text-[8px] font-bold ${done ? "bg-emerald-600 text-white" : "bg-emerald-100 text-emerald-700"}`}>
                          {done ? "✓" : "•"}
                        </span>
                        <div className="flex-1">
                          <p className={done ? "text-slate-500" : "font-semibold text-slate-900"}>{t}</p>
                          {active && i === 1 && (
                            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                              <div className="h-full rounded-full bg-emerald-500 motion-safe:animate-fill" />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {step === 9 && <p className="mt-auto rounded-lg bg-emerald-50 p-2 text-center text-[9.5px] font-semibold text-emerald-800 motion-safe:animate-pop-in">IMEI matched ✓ · 30-day warranty started</p>}
                </div>
              )}
            </div>
          </div>
          {/* reflection */}
          <div className="pointer-events-none absolute inset-0 rounded-[2.6rem] bg-gradient-to-tr from-white/0 via-white/10 to-white/0" />
        </div>
      </div>
    </div>
  );
}
