import { Suspense } from "react";
import { PageHeader } from "@/components/ui";
import { HUBS } from "@/lib/data";
import ContactForm from "./ContactForm";

export const metadata = { title: "Contact FIXA" };

export default function ContactPage() {
  const wa = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2348166113469";
  return (
    <>
      <PageHeader title="Contact us" subtitle="Questions, complaints, partnerships, or want to join as an engineer? We reply within a few hours." />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-[1fr_320px]">
        <Suspense fallback={null}><ContactForm /></Suspense>
        <aside className="space-y-4 text-sm">
          <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="block rounded-2xl bg-[#25D366] p-5 font-semibold text-white hover:brightness-95">
            Chat on WhatsApp →<span className="mt-1 block text-xs font-normal">Fastest way to reach us</span>
          </a>
          <div className="rounded-2xl border border-slate-200 p-5">
            <p className="font-semibold text-slate-900">Email</p>
            <p className="mt-1 text-slate-600"><a href="mailto:contact@fixa.com" className="hover:underline">contact@fixa.com</a> · <a href="tel:+2348166113469" className="hover:underline">+234 816 611 3469</a></p>
          </div>
          <div className="rounded-2xl border border-slate-200 p-5">
            <p className="font-semibold text-slate-900">Hubs</p>
            <ul className="mt-2 space-y-2 text-slate-600">{HUBS.map((h) => <li key={h.id}><strong className="text-slate-800">{h.area}</strong> · {h.phone}</li>)}</ul>
          </div>
        </aside>
      </div>
    </>
  );
}
