import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-50">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm text-slate-600 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <p className="text-base font-bold text-slate-900">FIXA</p>
          <p className="mt-2">Verified phone engineers, AI diagnosis, and pickup &amp; delivery across Lagos.</p>
        </div>
        <div>
          <p className="font-semibold text-slate-900">Customers</p>
          <ul className="mt-2 space-y-1">
            <li><Link href="/chat" className="hover:text-emerald-700">Ask FIXA AI</Link></li>
            <li><Link href="/book" className="hover:text-emerald-700">Book a repair</Link></li>
            <li><Link href="/track" className="hover:text-emerald-700">Track a repair</Link></li>
            <li><Link href="/trade-in" className="hover:text-emerald-700">Trade in a phone</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-slate-900">Trust</p>
          <ul className="mt-2 space-y-1">
            <li><Link href="/trust" className="hover:text-emerald-700">How we verify engineers</Link></li>
            <li><Link href="/trust#escrow" className="hover:text-emerald-700">Escrow payments</Link></li>
            <li><Link href="/trust#warranty" className="hover:text-emerald-700">30-day warranty</Link></li>
            <li><Link href="/trust#handover" className="hover:text-emerald-700">Handover proof</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-semibold text-slate-900">Engineers</p>
          <ul className="mt-2 space-y-1">
            <li><Link href="/engineer-dashboard" className="hover:text-emerald-700">Engineer dashboard</Link></li>
            <li><Link href="/locations" className="hover:text-emerald-700">FIXA hubs</Link></li>
            <li><Link href="/contact?topic=engineer" className="hover:text-emerald-700">Join as an engineer</Link></li>
          </ul>
          <p className="mt-4 font-semibold text-slate-900">Company</p>
          <ul className="mt-2 space-y-1">
            <li><Link href="/about" className="hover:text-emerald-700">About</Link></li>
            <li><Link href="/pricing" className="hover:text-emerald-700">Pricing</Link></li>
            <li><Link href="/faq" className="hover:text-emerald-700">FAQ</Link></li>
            <li><Link href="/contact" className="hover:text-emerald-700">Contact</Link></li>
          </ul>
        </div>
      </div>
      <p className="border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        © FIXA. Prices shown are estimates in Naira. MVP preview.
      </p>
    </footer>
  );
}
