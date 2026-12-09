import { PageHeader } from "@/components/ui";
import { WARRANTY_DAYS } from "@/lib/data";

export const metadata = { title: "FAQ | FIXA" };

const FAQS = [
  ["Is FIXA AI really free?", "Yes. Chatting with FIXA AI and getting a diagnosis and price range costs nothing."],
  ["How does FIXA AI know about my phone?", "You create a device profile: model, age, battery health, how you use it and past repairs. FIXA AI uses it to tailor every answer."],
  ["Who are the engineers?", "Independent engineers who pass FIXA's checks. Look for the badge: ID Verified, Skills Tested or FIXA Certified."],
  ["How do I know my parts won't be swapped?", "The IMEI and photos of your phone are logged at pickup and again at return. You can see both in your repair tracker."],
  ["When does the engineer get paid?", "You pay on handover, after the phone is back with you and you confirm it works. In-app escrow payments are coming soon."],
  ["What if the problem comes back?", `Every FIXA repair has a ${WARRANTY_DAYS}-day warranty. We fix the same fault again for free, including pickup.`],
  ["What happens to my data?", "We remind you to back up and sign out before handover. You choose whether the engineer sees your full AI chat or just the summary."],
  ["Which areas do you cover?", "We're starting in Lagos: pickup across the mainland and island, plus hubs in Yaba, Ikeja, Lekki and Surulere."],
];

export default function FaqPage() {
  return (
    <>
      <PageHeader title="Frequently asked questions" />
      <div className="mx-auto max-w-3xl space-y-3 px-4 py-10">
        {FAQS.map(([q, a]) => (
          <details key={q} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-slate-900">
              {q}<span className="text-emerald-600 transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-slate-600">{a}</p>
          </details>
        ))}
      </div>
    </>
  );
}
