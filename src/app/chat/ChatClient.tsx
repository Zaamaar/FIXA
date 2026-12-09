"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { GADGETS, type GadgetKind } from "@/components/Gadgets";
import { btnPrimary, btnSecondary, inputClass } from "@/components/ui";
import { USAGE_LABELS, formatNGN } from "@/lib/data";
import { fileToResizedBase64 } from "@/lib/image";
import { getAll, uid, useStore } from "@/lib/store";
import type { ChatMessage, DiagnosisSummary, Handoff } from "@/lib/types";

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  onresult: (e: { results: { 0: { transcript: string } }[] }) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
};

const STARTERS = [
  "My battery drains really fast",
  "My phone gets hot when I play games",
  "My screen is cracked",
  "My phone is not charging",
  "WhatsApp keeps saying storage is full",
];

export default function ChatClient() {
  const params = useSearchParams();
  const gadgetParam = params.get("gadget");
  const gadget = gadgetParam && gadgetParam in GADGETS ? GADGETS[gadgetParam as GadgetKind] : null;
  const [profiles] = useStore("profiles");
  const [, setHandoffs] = useStore("handoffs");
  const [chosenDevice, setDeviceId] = useState<string | null>(params.get("device"));
  // Default to the first saved device until the user picks one.
  const deviceId = chosenDevice ?? profiles[0]?.id ?? "";
  const profile = profiles.find((p) => p.id === deviceId) ?? null;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [image, setImage] = useState<{ mediaType: string; data: string; preview: string } | null>(null);
  const [streaming, setStreaming] = useState(false);
  const [summary, setSummary] = useState<DiagnosisSummary | null>(null);
  const [summarising, setSummarising] = useState(false);
  const [shareTranscript, setShareTranscript] = useState(true);
  const [savedHandoff, setSavedHandoff] = useState<Handoff | null>(null);
  const [listening, setListening] = useState(false);
  const [provider, setProvider] = useState<string>("");
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (messages.length === 0 && !summary) return; // don't scroll the page on first load
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, summary]);

  const simpleMode = profile?.usageType === "elder" || profile?.techComfort === "beginner";

  async function send(text: string) {
    if ((!text.trim() && !image) || streaming) return;
    const userMsg: ChatMessage = {
      role: "user",
      content: text.trim(),
      ...(image ? { image: { mediaType: image.mediaType, data: image.data } } : {}),
    };
    const next = [...messages, userMsg];
    setMessages([...next, { role: "assistant", content: "" }]);
    setInput("");
    setImage(null);
    setStreaming(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, messages: next }),
      });
      if (!res.body) throw new Error("No response");
      setProvider(res.headers.get("x-fixa-provider") ?? "");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages([...next, { role: "assistant", content: acc }]);
      }
    } catch {
      setMessages([...next, { role: "assistant", content: "Sorry, I couldn't connect. Please try again." }]);
    } finally {
      setStreaming(false);
    }
  }

  async function handToEngineer() {
    setSummarising(true);
    try {
      const res = await fetch("/api/handoff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, messages }),
      });
      const json = await res.json();
      if (json.summary) setSummary(json.summary);
    } finally {
      setSummarising(false);
    }
  }

  function saveHandoff() {
    if (!summary) return;
    const h: Handoff = {
      id: uid("hand"),
      deviceProfileId: deviceId,
      createdAt: new Date().toISOString(),
      summary,
      // Images are not stored in the handoff to keep storage small and private.
      transcript: shareTranscript ? messages.map(({ role, content, image }) => ({ role, content: image ? `${content} [photo shared]` : content })) : [],
      shareFullTranscript: shareTranscript,
    };
    setHandoffs([...getAll("handoffs"), h]);
    setSavedHandoff(h);
  }

  function readAloud(text: string) {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = simpleMode ? 0.9 : 1;
    window.speechSynthesis.speak(u);
  }

  function toggleMic() {
    const w = window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike };
    const Rec = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Rec) {
      alert("Voice input isn't supported in this browser. Try Chrome.");
      return;
    }
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const rec = new Rec();
    rec.lang = "en-NG";
    rec.interimResults = false;
    rec.onresult = (e) => setInput((prev) => `${prev} ${e.results[0][0].transcript}`.trim());
    rec.onend = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  }

  const canHandOff = messages.filter((m) => m.role === "user").length > 0 && !streaming;

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[280px_1fr]">
      {/* Sidebar: device profile */}
      <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm font-semibold text-slate-900">Device profile</p>
          {profiles.length ? (
            <select className={`${inputClass} mt-2`} value={deviceId} onChange={(e) => { setDeviceId(e.target.value); setMessages([]); setSummary(null); setSavedHandoff(null); }}>
              {profiles.map((p) => <option key={p.id} value={p.id}>{p.nickname}</option>)}
              <option value="">No profile</option>
            </select>
          ) : (
            <p className="mt-2 text-sm text-slate-500">No device saved yet. A profile makes FIXA much smarter.</p>
          )}
          {profile && (
            <dl className="mt-3 space-y-1 text-sm text-slate-600">
              <div><dt className="inline font-medium text-slate-800">Phone: </dt><dd className="inline">{profile.brand} {profile.model}</dd></div>
              <div><dt className="inline font-medium text-slate-800">Use: </dt><dd className="inline">{USAGE_LABELS[profile.usageType]}, age {profile.ownerAgeRange}</dd></div>
              {profile.batteryHealth && <div><dt className="inline font-medium text-slate-800">Battery: </dt><dd className="inline">{profile.batteryHealth}%</dd></div>}
              <div><dt className="inline font-medium text-slate-800">Past repairs: </dt><dd className="inline">{profile.repairHistory.length}</dd></div>
            </dl>
          )}
          <Link href="/devices" className="mt-3 inline-block text-sm font-semibold text-emerald-700 hover:underline">
            {profiles.length ? "Manage devices" : "+ Add your phone"}
          </Link>
        </div>
        {simpleMode && (
          <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
            <p className="font-semibold">Simple mode is on</p>
            <p className="mt-1">FIXA will use short steps. Tap “Read aloud” to hear any answer, or the microphone to speak.</p>
          </div>
        )}
        <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600 ring-1 ring-slate-200">
          <p className="font-semibold text-slate-800">Before any repair</p>
          <ul className="mt-1 list-disc space-y-1 pl-4">
            <li>Back up your photos and chats</li>
            <li>Sign out of iCloud / Google if you can</li>
            <li>Remove your SIM and memory card</li>
          </ul>
        </div>
      </aside>

      {/* Chat */}
      <section className="flex min-h-[70vh] flex-col rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-emerald-600 font-bold text-white">F</span>
          <div>
            <p className="font-semibold text-slate-900">FIXA AI</p>
            <p className="text-xs text-slate-500">
              {profile ? `Personalised for ${profile.nickname}` : "General diagnosis"}
              {provider && ` · ${{ gemini: "Gemini AI", groq: "Groq AI", claude: "Claude AI", engine: "FIXA built-in" }[provider] ?? provider}`}
            </p>
          </div>
          <button className={`${btnSecondary} ml-auto`} disabled={!canHandOff || summarising} onClick={handToEngineer}>
            {summarising ? "Writing summary…" : "Hand to an engineer"}
          </button>
        </div>

        <div className={`flex-1 space-y-4 overflow-y-auto px-5 py-5 ${simpleMode ? "text-lg" : "text-sm"}`}>
          {messages.length === 0 && (
            <div className="py-8 text-center">
              {gadget && <gadget.Icon className="mx-auto mb-2 h-24 w-24 motion-safe:animate-float" />}
              <p className="text-lg font-semibold text-slate-900">{gadget ? `What's wrong with your ${gadget.label.toLowerCase()}?` : "What's going on with your phone?"}</p>
              <p className="mt-1 text-slate-500">Describe it in your own words or upload a photo.</p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {(gadget ? gadget.starters : STARTERS).map((s) => (
                  <button key={s} onClick={() => send(s)} className="rounded-full border border-slate-200 px-3 py-1.5 text-sm text-slate-700 hover:border-emerald-400 hover:bg-emerald-50">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
              <div className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 ${m.role === "user" ? "rounded-br-sm bg-emerald-600 text-white" : "rounded-bl-sm bg-slate-100 text-slate-800"}`}>
                {m.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={`data:${m.image.mediaType};base64,${m.image.data}`} alt="Uploaded phone photo" className="mb-2 max-h-48 rounded-lg" />
                )}
                {m.content || (streaming && i === messages.length - 1 ? <span className="animate-pulse">Thinking…</span> : null)}
                {m.role === "assistant" && m.content && !(streaming && i === messages.length - 1) && (
                  <button onClick={() => readAloud(m.content)} className="mt-2 block text-xs font-semibold text-emerald-700 hover:underline">
                    🔊 Read aloud
                  </button>
                )}
              </div>
            </div>
          ))}

          {summary && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-slate-800">
              <p className="text-base font-semibold text-emerald-900">Diagnosis summary for your engineer</p>
              <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">
                <div className="sm:col-span-2"><dt className="font-medium">Likely issue</dt><dd>{summary.likelyIssue}</dd></div>
                <div><dt className="font-medium">Recommended repair</dt><dd>{summary.recommendedRepair}</dd></div>
                <div><dt className="font-medium">Estimated cost</dt><dd>{formatNGN(summary.estimatedCostNGN.min)} – {formatNGN(summary.estimatedCostNGN.max)}</dd></div>
                <div><dt className="font-medium">Severity / confidence</dt><dd className="capitalize">{summary.severity} / {summary.confidence}</dd></div>
                <div><dt className="font-medium">Turnaround</dt><dd>{summary.estimatedTurnaround}</dd></div>
                {summary.partsLikelyNeeded.length > 0 && <div className="sm:col-span-2"><dt className="font-medium">Parts likely needed</dt><dd>{summary.partsLikelyNeeded.join(", ")}</dd></div>}
                <div className="sm:col-span-2"><dt className="font-medium">Data safety</dt><dd>{summary.dataSafetyNotes}</dd></div>
              </dl>
              {savedHandoff ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href={`/book?handoff=${savedHandoff.id}`} className={btnPrimary}>Book an engineer with this summary</Link>
                  <Link href="/engineers" className={btnSecondary}>Browse engineers</Link>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  <label className="flex items-start gap-2">
                    <input type="checkbox" className="mt-1" checked={shareTranscript} onChange={(e) => setShareTranscript(e.target.checked)} />
                    <span>Share the full chat with my engineer. Untick to share only this summary (photos are never stored).</span>
                  </label>
                  <button className={btnPrimary} onClick={saveHandoff}>Save &amp; continue to booking</button>
                </div>
              )}
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form
          className="border-t border-slate-100 p-3"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          {image && (
            <div className="mb-2 flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.preview} alt="Selected photo" className="h-14 w-14 rounded-lg object-cover" />
              <button type="button" className="text-sm text-slate-500 hover:text-red-600" onClick={() => setImage(null)}>Remove photo</button>
            </div>
          )}
          <div className="flex items-end gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) setImage(await fileToResizedBase64(f));
                e.target.value = "";
              }}
            />
            <button type="button" aria-label="Upload a photo" className="rounded-lg p-2.5 text-slate-600 hover:bg-slate-100" onClick={() => fileRef.current?.click()}>
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 8h3l2-3h6l2 3h3v11H4z" strokeLinejoin="round" /><circle cx="12" cy="13" r="3.5" /></svg>
            </button>
            <button type="button" aria-label={listening ? "Stop voice input" : "Speak your message"} className={`rounded-lg p-2.5 hover:bg-slate-100 ${listening ? "text-red-600" : "text-slate-600"}`} onClick={toggleMic}>
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0014 0M12 18v3" strokeLinecap="round" /></svg>
            </button>
            <textarea
              rows={1}
              className={`${inputClass} resize-none`}
              placeholder={listening ? "Listening…" : "Describe the problem…"}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
            />
            <button type="submit" className={btnPrimary} disabled={streaming || (!input.trim() && !image)}>
              Send
            </button>
          </div>
        </form>
      </section>
      <p className="sr-only" aria-live="polite">{streaming ? "FIXA is replying" : ""}</p>
    </div>
  );
}
