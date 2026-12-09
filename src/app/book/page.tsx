import { Suspense } from "react";
import { PageHeader } from "@/components/ui";
import BookingForm from "./BookingForm";

export const metadata = { title: "Book a repair | FIXA" };

export default function BookPage() {
  return (
    <>
      <PageHeader title="Book a repair" subtitle="Pickup & delivery, hub drop-off or a home visit. Your money is held in escrow until you confirm the fix." />
      <Suspense fallback={<div className="p-10 text-center text-slate-500">Loading…</div>}>
        <BookingForm />
      </Suspense>
    </>
  );
}
