import { Suspense } from "react";
import { PageHeader } from "@/components/ui";
import Tracker from "./Tracker";

export const metadata = { title: "Track your repair | FIXA" };

export default function TrackPage() {
  return (
    <>
      <PageHeader title="Track your repair" subtitle="Every step, like a parcel. Handover proof, escrow and warranty in one place." />
      <Suspense fallback={<div className="p-10 text-center text-slate-500">Loading…</div>}>
        <Tracker />
      </Suspense>
    </>
  );
}
