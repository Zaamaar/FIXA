import Link from "next/link";
import type { Engineer } from "@/lib/types";
import { formatNGN } from "@/lib/data";
import { Avatar, Stars, TierBadge } from "./ui";

export default function EngineerCard({ e }: { e: Engineer }) {
  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start gap-3">
        <Avatar name={e.name} color={e.photo} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/engineers/${e.id}`} className="font-semibold text-slate-900 hover:text-emerald-700">
              {e.name}
            </Link>
            <TierBadge tier={e.tier} short />
          </div>
          <p className="mt-0.5 text-sm text-slate-500">
            {e.area}, Lagos · {e.yearsExperience} yrs
          </p>
          <div className="mt-1 flex items-center gap-2 text-sm text-slate-500">
            <Stars rating={e.rating} /> ({e.reviews}) · {e.jobsCompleted} jobs
          </div>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {e.specialties.map((s) => (
          <span key={s} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
            {s}
          </span>
        ))}
      </div>
      <div className="mt-auto flex items-center justify-between pt-5">
        <div className="text-sm">
          <span className="text-slate-500">From </span>
          <span className="font-semibold text-slate-900">{formatNGN(e.startingPriceNGN)}</span>
          {e.offersPickup && <span className="ml-2 text-xs text-emerald-700">Pickup available</span>}
        </div>
        <Link
          href={`/book?engineer=${e.id}`}
          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Book
        </Link>
      </div>
    </div>
  );
}
