"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { btnPrimary, inputClass, labelClass } from "@/components/ui";

export default function ContactForm() {
  const params = useSearchParams();
  const [sent, setSent] = useState(false);
  if (sent) {
    return (
      <div className="rounded-2xl bg-emerald-50 p-8 text-center ring-1 ring-emerald-200">
        <p className="text-lg font-semibold text-emerald-900">Thanks for reaching out.</p>
        <p className="mt-1 text-slate-600">Our message inbox is opening soon. For anything urgent, please use the WhatsApp button.</p>
      </div>
    );
  }
  return (
    <form className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className={labelClass} htmlFor="cname">Name</label><input id="cname" required className={inputClass} /></div>
        <div><label className={labelClass} htmlFor="cphone">Phone or email</label><input id="cphone" required className={inputClass} /></div>
      </div>
      <div>
        <label className={labelClass} htmlFor="topic">Topic</label>
        <select id="topic" className={inputClass} defaultValue={params.get("topic") ?? "question"}>
          <option value="question">General question</option>
          <option value="repair">About a repair</option>
          <option value="complaint">Complaint</option>
          <option value="engineer">I want to join as an engineer</option>
          <option value="partner">Partnership</option>
        </select>
      </div>
      <div><label className={labelClass} htmlFor="msg">Message</label><textarea id="msg" required rows={5} className={inputClass} /></div>
      <button className={btnPrimary}>Send message</button>
    </form>
  );
}
