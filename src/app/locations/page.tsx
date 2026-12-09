import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { ENGINEERS, HUBS } from "@/lib/data";

export const metadata = { title: "FIXA hubs in Lagos | FIXA" };

export default function LocationsPage() {
  return (
    <>
      <PageHeader title="FIXA hubs" subtitle="Walk in for a free diagnosis, drop off your phone, or pick it up after a repair." />
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 md:grid-cols-2">
        {HUBS.map((h) => {
          const engineers = ENGINEERS.filter((e) => e.hubId === h.id);
          return (
            <div key={h.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <iframe
                title={`Map of ${h.name}`}
                className="h-48 w-full border-0"
                loading="lazy"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(h.mapQuery)}&z=15&output=embed`}
              />
              <div className="p-5">
                <h2 className="text-lg font-semibold text-slate-900">{h.name}</h2>
                <p className="text-sm text-slate-600">{h.address}</p>
                <p className="mt-1 text-sm text-slate-500">{h.hours} · {h.phone}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {h.services.map((s) => <span key={s} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700">{s}</span>)}
                </div>
                {engineers.length > 0 && (
                  <p className="mt-3 text-sm text-slate-600">
                    Engineers here: {engineers.map((e, i) => (
                      <span key={e.id}>{i > 0 && ", "}<Link href={`/engineers/${e.id}`} className="font-medium text-emerald-700 hover:underline">{e.name}</Link></span>
                    ))}
                  </p>
                )}
                <div className="mt-4 flex gap-2">
                  <Link href={`/book?mode=hub-dropoff&hub=${h.id}`} className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Book a drop-off</Link>
                  <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(h.mapQuery)}`} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Directions</a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
