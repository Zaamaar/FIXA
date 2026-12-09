import { Suspense } from "react";
import ChatClient from "./ChatClient";

export default function ChatPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-slate-500">Loading FIXA AI…</div>}>
      <ChatClient />
    </Suspense>
  );
}
