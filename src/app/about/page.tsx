import Link from "next/link";
import { PageHeader } from "@/components/ui";

export const metadata = { title: "About FIXA" };

const VALUES = [
  { t: "Every phone is personal", d: "The same model lives a different life in every hand. We diagnose the phone and the person together." },
  { t: "Trust before everything", d: "Verified engineers, escrow payments, handover proof and a warranty on every repair." },
  { t: "Fix first, sell never", d: "FIXA AI solves what it safely can for free. We only send you to an engineer when you need one." },
  { t: "Built for Lagos", d: "Naira pricing, Pidgin- and Yoruba-speaking engineers, WhatsApp support and pickup that beats traffic." },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader title="About FIXA" subtitle="We're making phone repair in Nigeria honest, personal and stress-free." />
      <div className="mx-auto max-w-4xl space-y-12 px-4 py-10">
        <section className="space-y-4 text-lg text-slate-700">
          <p>
            Most people in Lagos have a story about a phone repair gone wrong: a part swapped, a price that doubled, a phone
            that came back worse. FIXA exists to end that.
          </p>
          <p>
            We start with FIXA AI, an assistant that has learned from phone problems reported by all kinds of users around
            the world. It asks about your phone and how you use it, then fixes what it can with you. When the phone needs
            hands-on work, it passes a clear diagnosis to a verified engineer, so you never have to explain twice.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-bold">What we believe</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {VALUES.map((v) => (
              <div key={v.t} className="rounded-2xl border border-slate-200 p-5">
                <p className="font-semibold text-slate-900">{v.t}</p>
                <p className="mt-1 text-sm text-slate-600">{v.d}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="rounded-2xl bg-emerald-900 p-8 text-white">
          <h2 className="text-2xl font-bold">Are you a phone engineer?</h2>
          <p className="mt-2 text-emerald-100">Join FIXA to get steady jobs, customers who arrive with a diagnosis, and guaranteed payment through escrow.</p>
          <Link href="/contact?topic=engineer" className="mt-5 inline-block rounded-lg bg-white px-5 py-3 font-semibold text-emerald-900 hover:bg-emerald-50">Apply to join</Link>
        </section>
      </div>
    </>
  );
}
