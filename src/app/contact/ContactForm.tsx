"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { btnPrimary, inputClass, labelClass } from "@/components/ui";
import { notifyTeam, whatsappLink } from "@/lib/notify";

export default function ContactForm() {
  const params = useSearchParams();
  const [state, setState] = useState<"idle" | "sending" | "sent" | "fallback">("idle");
  const [summary, setSummary] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const fields = { name: String(f.get("name")), contact: String(f.get("contact")), topic: String(f.get("topic")), message: String(f.get("message")) };
    setSummary(`Hi FIXA, I'm ${fields.name} (${fields.contact}). Topic: ${fields.topic}. ${fields.message}`);
    setState("sending");
    setState((await notifyTeam("contact", fields.topic, fields)) ? "sent" : "fallback");
  }

  if (state === "sent") {
    return (
      <div className="rounded-2xl bg-emerald-50 p-8 text-center ring-1 ring-emerald-200">
        <p className="text-lg font-semibold text-emerald-900">Message sent. Thank you!</p>
        <p className="mt-1 text-slate-600">The FIXA team will get back to you within a few hours.</p>
      </div>
    );
  }
  if (state === "fallback") {
    return (
      <div className="rounded-2xl bg-amber-50 p-8 text-center ring-1 ring-amber-200">
        <p className="text-lg font-semibold text-amber-900">One quick step to finish</p>
        <p className="mt-1 text-slate-700">We couldn&apos;t send this from the website just now. Tap below to send the same message to us on WhatsApp.</p>
        <a href={whatsappLink(summary)} target="_blank" rel="noopener noreferrer" className={`${btnPrimary} mt-4 inline-block`}>Send on WhatsApp</a>
      </div>
    );
  }
  return (
    <form className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" onSubmit={submit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className={labelClass} htmlFor="cname">Name</label><input id="cname" name="name" required className={inputClass} /></div>
        <div><label className={labelClass} htmlFor="cphone">Phone or email</label><input id="cphone" name="contact" required className={inputClass} /></div>
      </div>
      <div>
        <label className={labelClass} htmlFor="topic">Topic</label>
        <select id="topic" name="topic" className={inputClass} defaultValue={params.get("topic") ?? "question"}>
          <option value="question">General question</option>
          <option value="repair">About a repair</option>
          <option value="complaint">Complaint</option>
          <option value="engineer">I want to join as an engineer</option>
          <option value="partner">Partnership</option>
        </select>
      </div>
      <div><label className={labelClass} htmlFor="msg">Message</label><textarea id="msg" name="message" required rows={5} className={inputClass} /></div>
      <button className={btnPrimary} disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send message"}</button>
    </form>
  );
}
