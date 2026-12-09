import { Suspense } from "react";
import { PageHeader } from "@/components/ui";
import BookingForm from "./BookingForm";

export const metadata = { title: "Book a repair | FIXA" };

export default function BookPage() {
  return (
    <>
      <PageHeader title="Book a repair" subtitle="Pickup & delivery, hub drop-off or a home visit. You pay only after your phone is back and working." />
      <Suspense fallback={<div className="p-10 text-center text-slate-500">Loading…</div>}>
        <BookingForm />
      </Suspense>
    </>
  );
}
