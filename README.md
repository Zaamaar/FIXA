# FIXA

**Phone repair that knows your phone.** FIXA connects people in Lagos to verified phone engineers, with pickup & delivery, walk-in hubs, and **FIXA AI**: a chatbot that diagnoses each phone based on the person using it. A 17-year-old gamer, a 33-year-old professional and a 77-year-old grandparent with the same iPhone get different questions, different likely causes and a different tone. When the AI can't fix it, it writes a diagnosis summary and price range for the engineer, so the engineer doesn't start from zero.

Built with Next.js (App Router), React, Tailwind CSS and the Claude API. Deploys to Vercel.

## What's in the MVP

| Area | Route | Notes |
|---|---|---|
| Landing page | `/` | Personas, how it works, top engineers, trust, hubs |
| Device profiles | `/devices` | Model, age, battery health, usage type, tech comfort, charging habits, repair history |
| FIXA AI chat | `/chat` | Streams from Claude, personalised by the device profile; photo upload; voice input and read-aloud; simple mode for elders and beginners |
| Engineer handoff | `/chat` → "Hand to an engineer" | Structured diagnosis summary (likely issue, parts, ₦ range, turnaround); customer chooses full chat or summary only |
| Engineers | `/engineers`, `/engineers/[id]` | Verification tiers (ID Verified, Skills Tested, FIXA Certified), ratings, specialties, filters |
| Booking | `/book` | Pickup & delivery, hub drop-off or home visit; data-safety checklist; escrow payment summary |
| Repair tracking | `/track` | Parcel-style timeline, IMEI + photo handover proof at pickup and return, escrow release, warranty |
| Hubs | `/locations` | 4 Lagos hubs with maps and directions |
| Trust | `/trust` | Tiers, escrow, 30-day warranty, handover proof, privacy, spare-part price guide |
| Engineer dashboard (preview) | `/engineer-dashboard` | Job queue with AI handoffs, earnings after commission, inventory |
| Trade-in (preview) | `/trade-in` | Rough estimator |
| WhatsApp | Floating button | `wa.me` link |

## Run it locally

```bash
npm install
cp .env.example .env.local   # add your ANTHROPIC_API_KEY
npm run dev
```

Open http://localhost:3000. Without `ANTHROPIC_API_KEY` the chat and handoff run in **demo mode** with canned replies, so every page still works.

## Environment variables

| Name | Required | What it does |
|---|---|---|
| `ANTHROPIC_API_KEY` | For real AI | Claude API key from https://console.anthropic.com/ |
| `FIXA_MODEL` | No | Claude model ID. Default `claude-opus-5-5` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | No | Digits only, e.g. `2348012345678` |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Phase 2 | Auth and database |
| `PAYSTACK_SECRET_KEY` | Phase 2 | Real escrow payments |

## Deploy to Vercel

1. Import the GitHub repo in Vercel (framework is detected automatically).
2. Add `ANTHROPIC_API_KEY` (and optionally `NEXT_PUBLIC_WHATSAPP_NUMBER`) under Settings → Environment Variables.
3. Deploy.

## How the AI works

- `src/lib/fixa-ai.ts` builds the system prompt from the device profile, and picks the tone (simple steps for elders and beginners, technical detail for experts, gaming/work/creator/student-specific priorities).
- `src/app/api/chat/route.ts` streams replies from Claude and accepts photos (resized in the browser first).
- `src/app/api/handoff/route.ts` turns the chat into a structured JSON summary for the engineer using structured outputs.
- Both routes enable Claude's server-side refusal fallback.

## Assumptions (please confirm)

- **Launch market:** Lagos, Nigeria first. Prices are in Naira and are rough estimates.
- **Engineers:** the engineers, reviews and hubs are mock data in `src/lib/data.ts`. Hub addresses are placeholder areas, not real FIXA locations.
- **Business model:** a 12% commission per repair, taken from the engineer's payout (`COMMISSION_RATE`), plus a ₦2,500 pickup fee.
- **Warranty:** 30 days on every FIXA-booked repair.

## What's mocked vs real

| Real now | Mocked / stubbed (phase 2) |
|---|---|
| Claude chat, photo diagnosis, handoff summaries | Payments: escrow is simulated, no money moves (plan: Paystack) |
| All UI flows end to end | Data is saved in the browser's localStorage (plan: Supabase, schema in `supabase/schema.sql`) |
| Voice input / read-aloud (browser APIs) | No user accounts yet; engineer dashboard is a preview without login |
| | Rider/engineer status updates are simulated with "Simulate next step" on `/track` |
| | Handover photos are counted, not uploaded (plan: Supabase Storage) |
| | Trade-in prices are a static table |

## Project structure

```
src/
  app/            # pages and API routes (App Router)
  components/     # Navbar, Footer, EngineerCard, DeviceForm, UI helpers
  lib/            # types, mock data, localStorage store, AI prompt helpers, tracking flow
supabase/schema.sql
```
