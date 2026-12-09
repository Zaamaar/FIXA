import Link from "next/link";
import { GADGETS, type GadgetKind } from "./Gadgets";
import Reveal from "./Reveal";

const ORDER: GadgetKind[] = ["phone", "tablet", "earbuds", "watch", "charger", "powerbank"];

export default function DeviceShowcase() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <Reveal>
        <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">What&apos;s broken? Tap your gadget.</h2>
        <p className="mt-2 max-w-2xl text-slate-600">FIXA AI starts a diagnosis for the gadget you pick, then hands you to an engineer if it needs hands-on work.</p>
      </Reveal>
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
        {ORDER.map((k, i) => {
          const { label, Icon, problems } = GADGETS[k];
          return (
            <Reveal key={k} delay={i * 70}>
              <Link
                href={`/chat?gadget=${k}`}
                className="group relative block overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-400 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-500"
              >
                <span className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br from-emerald-100 to-sky-100 opacity-70 transition duration-300 group-hover:scale-150" />
                <Icon className="relative mx-auto h-24 w-24 transition duration-300 group-hover:scale-110 motion-safe:group-hover:animate-wiggle sm:h-28 sm:w-28" />
                <p className="relative mt-3 font-semibold text-slate-900">{label}</p>
                <p className="relative mt-0.5 text-xs text-slate-500">{problems}</p>
                <p className="relative mt-3 text-sm font-semibold text-emerald-700">
                  Diagnose <span className="inline-block transition group-hover:translate-x-1">→</span>
                </p>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
