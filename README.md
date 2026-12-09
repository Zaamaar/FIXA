# FIXA

**Phone repair that knows your phone.** FIXA connects people in Lagos to verified phone engineers, with pickup & delivery, walk-in hubs, and **FIXA AI**: a chatbot that diagnoses each phone based on the person using it. A 17-year-old gamer, a 33-year-old professional and a 77-year-old grandparent with the same iPhone get different questions, different likely causes and a different tone. When the AI can't fix it, it writes a diagnosis summary and price range for the engineer, so the engineer doesn't start from zero.

Built with Next.js (App Router), React, Tailwind CSS and the Claude API. Deploys to Vercel.

## What's in the MVP

| Area | Route | Notes |
|---|---|---|
| Landing page | `/` | Personas, how it works, top engineers, trust, hubs |
| About, Pricing, FAQ, Contact | `/about`, `/pricing`, `/faq`, `/contact` | Company story, fees and repair price guide, common questions, contact form (demo) |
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

Open http://localhost:3000. **No paid services are needed.** With no keys, FIXA AI runs on its free built-in engine; add a free Gemini key for a real LLM (see below), and everything else uses dummy data.

## Environment variables

| Name | Required | What it does |
|---|---|---|
| `GEMINI_API_KEY` | No (recommended) | Free Gemini key. Real LLM that can see photos |
| `GROQ_API_KEY` | No | Free Groq key, backup when Gemini is rate limited |
| `ANTHROPIC_API_KEY` | No | Paid Claude key, used after the free providers |
| `GEMINI_MODELS`, `GROQ_MODELS` | No | Comma-separated model IDs to try in order |
| `FIXA_MODEL` | No | Claude model ID. Default `claude-opus-5-5` |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | No | Digits only, e.g. `2348012345678` |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Phase 2 | Auth and database |
| `PAYSTACK_SECRET_KEY` | Phase 2 | Real escrow payments |

## Deploy to Vercel

1. Import the GitHub repo in Vercel (framework is detected automatically).
2. Optionally add `NEXT_PUBLIC_WHATSAPP_NUMBER` (and later `ANTHROPIC_API_KEY`) under Settings → Environment Variables. Vercel's free Hobby plan is enough.
3. Deploy.

## How the AI works

FIXA AI tries these providers in order and uses the first one that answers (`src/lib/llm.ts`):

| Order | Provider | Cost | Photos | Needs |
|---|---|---|---|---|
| 1 | **Gemini** (Google AI Studio) | Free tier | Yes | `GEMINI_API_KEY` |
| 2 | **Groq** | Free tier | No (asks the user to describe the photo) | `GROQ_API_KEY` (optional backup) |
| 3 | **Claude** | Paid | Yes | `ANTHROPIC_API_KEY` (optional) |
| 4 | **FIXA built-in engine** | Free, no limits | Notes the photo for the engineer | nothing |

If a provider is missing, errors, times out or is rate limited, FIXA rests it for a minute and moves to the next one, so the chat never breaks. The chat header shows which one answered. All providers get the same personalised system prompt built from the device profile, and the engineer handoff summary uses the same chain.

The built-in engine (`src/lib/fixa-engine.ts`) is a rule-based diagnosis engine. It detects the issue from the chat (battery, screen, water, charging, overheating, slow/storage, signal, camera, speaker/mic), reads the device profile (brand and price tier, age, battery health, usage type, tech comfort, charging habits, past repairs), and replies in stages: personalised insight and questions, then deeper steps, then a handoff to an engineer with a Naira price range. It spots danger signs (swollen battery, burning smell), uses simple step-by-step language for elders and beginners, and writes the engineer summary too.

### Get a free AI key (5 minutes, no card)

**Gemini (recommended, it can see photos):**
1. Open https://aistudio.google.com/apikey and sign in with a Google account.
2. Click **Create API key** (pick or create a project when asked) and copy the key.
3. Locally, put it in `.env.local` as `GEMINI_API_KEY=your-key`. On Vercel: Project → Settings → Environment Variables → add `GEMINI_API_KEY` → redeploy.

**Groq (optional backup, very fast, text only):**
1. Open https://console.groq.com/keys, sign up, and click **Create API Key**.
2. Add it as `GROQ_API_KEY` the same way.

**Free-tier limits** (as researched on 9 Dec 2026; Google and Groq change these often, so check your own limits at https://aistudio.google.com/rate-limit and https://console.groq.com/settings/limits):
- Gemini free tier: roughly 10 requests per minute and about 500 requests per day on the Flash-Lite models; the bigger Flash models are only about 20 per day. Limits are per Google project, and the daily count resets at midnight Pacific time. FIXA defaults to the Flash-Lite models.
- Groq free tier: about 1,000 requests per day per model (one report says this drops to 100 per day from 14 Dec 2026).
- One chat message is one request, and writing the engineer summary is another. At about 500 a day, that is roughly 100 to 200 customer chats a day before FIXA falls back to the next provider, and the built-in engine takes over when all are used up.

**Privacy:** on Google's free tier, prompts may be used to improve Google's products (not in the EU/UK/EEA). Customers' chats and photos would be sent to Google, so mention it in your privacy policy, or leave `GEMINI_API_KEY` out and use Groq (which says it doesn't train on API data) or the built-in engine. Paid tiers don't train on your data.

Model names change quickly. Override them with `GEMINI_MODELS` and `GROQ_MODELS` (comma-separated, tried in order) if one is retired.

- `src/lib/fixa-ai.ts` builds the system prompt from the device profile, and picks the tone (simple steps for elders and beginners, technical detail for experts, gaming/work/creator/student-specific priorities).
- `src/app/api/chat/route.ts` streams replies from Claude and accepts photos (resized in the browser first).
- `src/app/api/handoff/route.ts` turns the chat into a structured JSON summary for the engineer using structured outputs.

## Assumptions (please confirm)

- **Launch market:** Lagos, Nigeria first. Prices are in Naira and are rough estimates.
- **Engineers:** the engineers, reviews and hubs are mock data in `src/lib/data.ts`. Hub addresses are placeholder areas, not real FIXA locations.
- **Business model:** a 12% commission per repair, taken from the engineer's payout (`COMMISSION_RATE`), plus a ₦4,500 round-trip pickup & delivery fee and a ₦5,000 home-visit fee.
- **Warranty:** 30 days on every FIXA-booked repair.

## Pricing basis (Dec 2026)

All prices are Naira estimates in `src/lib/data.ts` (price guide, fees) and `src/lib/fixa-engine.ts` (AI estimates by price tier), and trade-in values in `src/app/trade-in/page.tsx`.

- **FX:** about ₦1,385/$ official and about ₦1,470/$ parallel (WithinNigeria, 7 Dec 2026).
- **Repair anchors:** the latest Lagos shop quotes found are from 2025 (Tecno Camon 20 screen ₦12k aftermarket / ₦17.5k–19.9k OEM, Infinix Note 12 ₦14.5k / ₦21k–22.8k, Galaxy A54 ₦25k / ₦38k–42.5k, iPhone 13 ₦48k / ₦65k high-grade / ₦80k+ Apple). We uplifted them about 15–25% for 2026 parts inflation (Omdia expects Nigerian phone prices up to 30% higher in 2026) and added a verified-engineer and warranty premium. Battery, port, water-damage, camera and flagship-screen ranges have no published source and are estimates; confirm with real engineer quotes.
- **Delivery:** Lagos bike delivery runs about ₦1,500–4,000 per trip (Kolonell 2026; Fez standard ₦2,700). A round trip is two legs, so the ₦4,500 pickup & delivery fee only roughly covers cost.
- **Commission:** 12% is in the normal marketplace range. After about 1.5% payment fees, a ₦20,000 job nets FIXA about ₦2,000, which is thin. Consider a ₦1,000 minimum commission.

## What's mocked vs real

| Real now | Mocked / stubbed (phase 2) |
|---|---|
| FIXA AI chat + handoff summaries (free LLM chain with built-in engine fallback) | Payments: escrow is simulated, no money moves (plan: Paystack) |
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
