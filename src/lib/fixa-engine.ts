import type { ChatMessage, DeviceProfile, DiagnosisSummary } from "./types";

/**
 * FIXA's free, rule-based diagnosis engine.
 * Runs when no ANTHROPIC_API_KEY is set. It reads the device profile and the
 * conversation, works out the issue and how far along the chat is, and replies
 * with personalised questions, steps and an engineer handoff.
 */

type PriceTier = "budget" | "mid" | "premium";
type Ctx = {
  p: DeviceProfile | null;
  device: string;
  simple: boolean;
  expert: boolean;
  tier: PriceTier;
  ageYears: number | null;
  battery: number | null;
  name: string;
};

interface Issue {
  id: string;
  label: string;
  keywords: RegExp;
  severity: DiagnosisSummary["severity"];
  /** First reply: personalised insight + questions + first steps */
  first: (c: Ctx) => string;
  /** Second reply: deeper steps if the first ones didn't work */
  second: (c: Ctx, text: string) => string;
  repair: (c: Ctx) => string;
  parts: (c: Ctx) => string[];
  cost: Record<PriceTier, [number, number]>;
  turnaround: string;
  /** Messages that mean stop and see an engineer now */
  danger?: RegExp;
  dangerReply?: (c: Ctx) => string;
}

const ngn = (n: number) => `₦${n.toLocaleString("en-NG")}`;
const range = (r: [number, number]) => `${ngn(r[0])}–${ngn(r[1])}`;
const steps = (list: string[]) => list.map((s, i) => `${i + 1}. ${s}`).join("\n");
const pick = <T,>(c: Ctx, simple: T, normal: T, expert?: T) => (c.simple ? simple : c.expert && expert !== undefined ? expert : normal);

function priceTier(p: DeviceProfile | null): PriceTier {
  if (!p) return "mid";
  const b = p.brand.toLowerCase();
  const m = p.model.toLowerCase();
  if (b === "apple" || b === "google") return "premium";
  if (b === "samsung") return /\b(s\d|z|note|fold|flip|ultra)/.test(m) ? "premium" : "mid";
  if (["tecno", "infinix", "itel"].includes(b)) return /phantom|zero/.test(m) ? "mid" : "budget";
  return "mid";
}

function ctxFrom(p: DeviceProfile | null): Ctx {
  const year = new Date().getFullYear();
  return {
    p,
    device: p ? `${p.brand} ${p.model}` : "phone",
    simple: p?.usageType === "elder" || p?.techComfort === "beginner",
    expert: p?.techComfort === "expert",
    tier: priceTier(p),
    ageYears: p?.purchaseYear ? Math.max(0, year - p.purchaseYear) : null,
    battery: p?.batteryHealth ?? null,
    name: p?.nickname ?? "your phone",
  };
}

const isApple = (c: Ctx) => c.p?.brand === "Apple";
const settingsBattery = (c: Ctx) =>
  isApple(c) ? "Settings → Battery → Battery Health & Charging" : "Settings → Battery (or Device care → Battery)";
const pastRepair = (c: Ctx, re: RegExp) => c.p?.repairHistory.find((r) => re.test(r.issue));

const ISSUES: Issue[] = [
  {
    id: "battery",
    label: "Battery drain / shutting down",
    keywords: /batter|drain|dies|dying|power(s)? off|shut(s|ting)? ?down|percent|%|doesn.?t last|backup/i,
    severity: "medium",
    danger: /swell|swollen|bulg|puff|screen (is )?lift|smoke|burn/i,
    dangerReply: (c) =>
      pick(
        c,
        `Please stop using the phone now and do not charge it. A swollen battery can be dangerous.\n\nPut it on a table away from anything that can burn. Tap "Hand to an engineer" and we will collect it safely.`,
        `Stop charging and using it now. A swollen battery is a fire risk and pushes the screen up. Don't press on it or try to open it.\n\nThis needs a battery replacement (${range(ISSUES[0].cost[c.tier])} for your ${c.device}). Tap "Hand to an engineer" and choose pickup so a rider collects it in a fireproof pouch.`,
      ),
    first: (c) => {
      const insights: string[] = [];
      if (c.battery !== null && c.battery < 80) insights.push(`Your profile shows battery health at ${c.battery}%. Below 80%, the battery itself is usually the main cause, and software tweaks only help a little.`);
      else if (c.battery !== null) insights.push(`Your battery health is ${c.battery}%, which is still okay, so something is probably using more power than it should.`);
      if (c.ageYears !== null && c.ageYears >= 2) insights.push(`Your ${c.device} is about ${c.ageYears} years old, and most batteries wear noticeably by year 2.`);
      if (c.p?.usageType === "gamer") insights.push("Long gaming sessions, high refresh rate and charging while playing all wear the battery faster.");
      if (c.p?.usageType === "work") insights.push("Email sync, hotspot and constant WhatsApp calls are common drains on work phones.");
      if (c.p?.usageType === "creator") insights.push("Recording 4K video and editing on the phone uses a lot of power and heat.");
      if (c.p?.chargingHabits && /overnight|fast|power ?bank|cheap|any charger/i.test(c.p.chargingHabits)) insights.push(`You mentioned charging "${c.p.chargingHabits}", which can add heat and wear over time.`);
      return pick(
        c,
        `I'm sorry your phone is running out of power. Let's check it together, one step at a time.\n\n${steps([
          `Open the Settings app${isApple(c) ? " (the grey one with a gear)" : ""}.`,
          'Tap "Battery".',
          isApple(c) ? 'Tap "Battery Health". Tell me the number next to "Maximum Capacity".' : "Tell me which app is at the top of the list.",
        ])}\n\nTake your time. I'll wait.`,
        `${insights.join(" ") || `Let's find what's draining your ${c.device}.`}\n\nA few quick questions:\n- Roughly what time does it die if you unplug at 100% in the morning?\n- Does it shut down suddenly at 20–30%, or drain smoothly?\n\nWhile you check, try these:\n${steps([
          `Open ${settingsBattery(c)} and note the top 3 apps over the last 24 hours.`,
          "Turn off Background App Refresh / background data for apps you don't need.",
          "Lower screen brightness and turn on Battery Saver / Low Power Mode.",
          "Restart the phone once.",
        ])}`,
        `${insights.join(" ")}\n\nCheck cycle count and the per-app breakdown in ${settingsBattery(c)}. Sudden shutdowns at 20–30% point to high internal resistance (cell wear) rather than software. If one app shows outsized background use, restrict it. Does it shut down early or drain smoothly?`,
      );
    },
    second: (c, text) => {
      const n = Number(text.match(/\b(\d{2,3})\s*%?/)?.[1]);
      const reported = n >= 40 && n <= 100 ? n : null;
      const verdict = reported === null ? "" : reported < 80
        ? pick(c, `Thank you. ${reported} means the battery is tired. `, `${reported}% confirms real battery wear, so a replacement is the proper fix. `)
        : pick(c, `Thank you. ${reported} is still a healthy battery, so let's look for what is using the power. `, `${reported}% is healthy, so this is more likely software or usage. `);
      return verdict + pick(
        c,
        `Let's try two more easy things:\n\n${steps(["Hold the side button and turn the phone off. Wait 10 seconds, then turn it on again.", "Use the charger that came with the phone, not a borrowed one."])}\n\nIf it still runs out fast tomorrow, the battery is tired and needs changing. That's a quick job for an engineer, about ${range(ISSUES[0].cost[c.tier])}. Tap "Hand to an engineer" and we'll take care of it.`,
        `If it's still draining after those changes, check two more things:\n${steps([
          "Update to the latest software version and update all apps.",
          "If you play games or record video, keep the phone out of its case while charging so it stays cool.",
          "Calibrate: use it down to about 5%, then charge to 100% without unplugging.",
        ])}\n\nIf it still dies early, especially with sudden shutdowns, the battery is worn out. A replacement for your ${c.device} is ${range(ISSUES[0].cost[c.tier])} in Lagos, depending on genuine or high-grade compatible. Tap "Hand to an engineer" and I'll send them everything we've covered.`,
      );
    },
    repair: (c) => (c.battery !== null && c.battery >= 85 ? "Software check, then battery test and replacement if it fails" : "Battery replacement"),
    parts: () => ["Battery"],
    cost: { budget: [12000, 25000], mid: [25000, 45000], premium: [45000, 110000] },
    turnaround: "Same day (1–3 hours)",
  },
  {
    id: "screen",
    label: "Cracked or faulty screen",
    keywords: /screen|crack|display|touch|lines?|black ?spot|ghost|flicker|green|lcd|oled|glass|smash|broke/i,
    severity: "medium",
    first: (c) =>
      pick(
        c,
        `Oh no, I'm sorry about the screen. A few easy questions:\n\n${steps(["Can you still see pictures on it?", "When you touch it, does it respond everywhere?", "Is any glass loose or sharp?"])}\n\nIf glass is sharp, please put clear tape over it so you don't cut your finger. You can also send me a photo with the camera button.`,
        `Sorry about that. To tell glass damage from display damage, I need to know:\n- Does the display still show a clear picture, or are there lines, black spots, green tint or flicker?\n- Does touch work across the whole screen?\n- Did it fall, or did this start on its own?\n\nA photo with the screen on helps a lot. If glass is chipping, cover it with clear tape.${c.p?.caseAndProtector && /no protector|none/i.test(c.p.caseAndProtector) ? " Your profile says there's no screen protector, so it's worth adding one after the repair." : ""}`,
        `Need to separate a glass-only crack from panel damage. Any lines, dead pixels, purple/green bleed or touch dead zones? Lines or bleed = panel; clean image with cracks = glass/digitiser. A photo with a white background on screen would help.`,
      ),
    second: (c) =>
      pick(
        c,
        `Thank you. A cracked screen can't be fixed at home, but an engineer can replace it, usually on the same day. For your ${c.device}, it costs about ${range(ISSUES[1].cost[c.tier])}.\n\nTap "Hand to an engineer" and we'll take care of it. Please back up your photos first if you can.`,
        `Thanks. That needs a screen replacement, which can't be done safely at home. For a ${c.device}:\n- High-grade compatible screen: from about ${ngn(ISSUES[1].cost[c.tier][0])}\n- Genuine screen: up to about ${ngn(ISSUES[1].cost[c.tier][1])}\n\n${isApple(c) ? "On iPhones, a genuine screen keeps True Tone and avoids the \"unknown part\" message. " : ""}Before handover, back up your phone if the touch still works. Tap "Hand to an engineer" to choose someone who specialises in your model.`,
      ),
    repair: () => "Screen replacement (genuine or high-grade compatible)",
    parts: (c) => [isApple(c) || c.tier === "premium" ? "OLED display assembly" : "Display assembly"],
    cost: { budget: [15000, 65000], mid: [55000, 140000], premium: [80000, 420000] },
    turnaround: "Same day (2–4 hours)",
  },
  {
    id: "water",
    label: "Water / liquid damage",
    keywords: /water|wet|liquid|rain|pool|toilet|spill|drink|juice|sea|beach|moist|liquid detected/i,
    severity: "high",
    first: (c) =>
      pick(
        c,
        `Please don't worry, let's act quickly.\n\n${steps(["Turn the phone off now. Don't charge it.", "Dry the outside with a soft cloth.", "Take out the SIM tray if you can.", "Stand it up in a dry, airy place."])}\n\nPlease do NOT put it in rice or use a hair dryer. How long ago did it get wet?`,
        `Act fast. Water causes corrosion inside within hours.\n\n${steps([
          "Power it off right away and don't charge it, even if it still works.",
          "Remove the case, SIM tray and memory card.",
          "Wipe it and stand it upright with the charging port facing down.",
          "Don't use rice or a hair dryer. Rice doesn't pull water out and leaves dust in the port.",
        ])}\n\nWhen did it get wet, and was it plain water or something sugary or salty (drink, sea water)? ${pastRepair(c, /water/i) ? "Your history shows earlier water damage, so the seals may already be weak." : ""}`,
      ),
    second: (c) =>
      pick(
        c,
        `Thank you. Even if it seems okay, water can damage the inside slowly. The safest thing is an engineer cleaning check, about ${range(ISSUES[2].cost[c.tier])}. Tap "Hand to an engineer" and choose pickup.`,
        `Even if it turns on, liquid left inside corrodes the board over the next few days, and that's when repairs get expensive. A professional ultrasonic clean and check costs ${range(ISSUES[2].cost[c.tier])}, and it's much cheaper than a board repair later. Tap "Hand to an engineer". Water damage specialists are marked on their profiles.`,
      ),
    repair: () => "Open, ultrasonic clean, corrosion check; replace damaged parts if needed",
    parts: () => ["Possibly charging port, speaker or display depending on inspection"],
    cost: { budget: [10000, 30000], mid: [15000, 45000], premium: [25000, 80000] },
    turnaround: "1–3 days",
  },
  {
    id: "charging",
    label: "Not charging / slow charging",
    keywords: /charg|plug|port|cable|usb|lightning|won.?t charge|not charging|slow charg/i,
    severity: "medium",
    first: (c) =>
      pick(
        c,
        `Let's try some easy things first:\n\n${steps(["Try a different charger and cable if you have one.", "Try a different wall socket.", "Look inside the charging hole with a torch. Is there dust or fluff?"])}\n\nTell me what you find.`,
        `Most charging problems are the cable, the adapter or lint in the port.\n\n${steps([
          "Try a different cable and adapter (ideally the original).",
          "Shine a torch into the port. Pocket lint packs in tight and stops the plug going all the way in.",
          "If you see lint, gently scrape it out with a wooden toothpick. Never use metal or a pin.",
          "Restart the phone and try again.",
        ])}\n\nDoes the charging icon show at all, or does it come and go when you move the cable?`,
      ),
    second: (c) =>
      pick(
        c,
        `If it still won't charge, the charging part may be worn. An engineer can fix this quickly, about ${range(ISSUES[3].cost[c.tier])}. Tap "Hand to an engineer".`,
        `If a clean port and a known-good cable still don't work, or it only charges at an angle, the charging port is likely worn or damaged. ${isApple(c) ? "Wireless charging working but cable not is a classic port fault." : ""} Port replacement for your ${c.device} is ${range(ISSUES[3].cost[c.tier])}, usually same day. Tap "Hand to an engineer".`,
      ),
    repair: () => "Charging port clean or replacement",
    parts: () => ["Charging port flex"],
    cost: { budget: [6000, 15000], mid: [10000, 25000], premium: [18000, 45000] },
    turnaround: "Same day (1–2 hours)",
  },
  {
    id: "heat",
    label: "Overheating / lag",
    keywords: /hot|heat|overheat|warm|burn|lag|throttl|fps|frame|stutter|codm|pubg|free ?fire|game|gaming/i,
    severity: "medium",
    first: (c) => {
      const gamer = c.p?.usageType === "gamer";
      return pick(
        c,
        `Phones can get warm, but very hot is not good. Let's cool it down:\n\n${steps(["Take it out of its case.", "Stop using it and unplug it for 15 minutes.", "Keep it out of the sun and off the bed or pillow."])}\n\nDoes it get hot even when you're not using it?`,
        `${gamer ? `As a gamer, the usual culprits are charging while playing, max graphics with high frame rate, and a worn battery${c.battery !== null && c.battery < 85 ? ` (yours is at ${c.battery}%)` : ""}. ` : ""}Let's cool it down and find the cause:\n\n${steps([
          "Don't play or stream while charging. That's the biggest heat source.",
          "Remove the case during long sessions.",
          gamer ? "Drop graphics one level and cap frame rate at 60 for a session to compare." : "Close apps you're not using and check Settings → Battery for anything using a lot in the background.",
          "Make sure at least 10–15% of storage is free.",
        ])}\n\nDoes it get hot when idle or charging normally, or only under heavy use?`,
        `${gamer ? "Classic gaming thermal profile: SoC heat + charging heat stack, triggering throttling. " : ""}Check whether it heats at idle (points to a rogue process or a failing battery/PMIC) or only under load (thermal paste and dissipation). Try a session at 60fps without charging and compare. Idle heat = see an engineer.`,
      );
    },
    second: (c) =>
      pick(
        c,
        `If it still gets very hot when you're not using it, please don't keep charging it overnight. An engineer should check it, about ${range(ISSUES[4].cost[c.tier])}. Tap "Hand to an engineer".`,
        `If it still overheats, especially when idle or while charging normally, it's likely the battery or the cooling inside (old thermal paste). An engineer can do a thermal service and battery test for ${range(ISSUES[4].cost[c.tier])}. ${c.p?.usageType === "gamer" ? "Look for engineers with \"Gaming phones\" or \"Overheating\" on their profile." : ""} Tap "Hand to an engineer".`,
      ),
    repair: (c) => (c.battery !== null && c.battery < 85 ? "Battery replacement and thermal service" : "Thermal paste service and battery test"),
    parts: (c) => (c.battery !== null && c.battery < 85 ? ["Battery", "Thermal paste/pads"] : ["Thermal paste/pads"]),
    cost: { budget: [8000, 25000], mid: [15000, 45000], premium: [25000, 110000] },
    turnaround: "Same day",
    danger: /smoke|melt|burning smell|too hot to (hold|touch)/i,
    dangerReply: (c) =>
      pick(
        c,
        `Please unplug the phone now, turn it off and put it on a table away from anything that can burn. Don't charge it again. Tap "Hand to an engineer" and we'll collect it safely.`,
        `Unplug and power it off now, and put it on a hard surface away from anything flammable. A burning smell or a phone too hot to hold usually means a failing battery or short circuit. Don't charge it again. Tap "Hand to an engineer" for a safe pickup. Expect ${range(ISSUES[0].cost[c.tier])} if it's the battery.`,
      ),
  },
  {
    id: "slow",
    label: "Slow phone / storage full",
    keywords: /slow|hang|freez|storage|space|full|memory|crash|apps? (keep )?clos|virus|ads?|pop.?up|lag/i,
    severity: "low",
    first: (c) =>
      pick(
        c,
        `Let's make your phone faster. First, let's see how full it is:\n\n${steps(["Open Settings.", isApple(c) ? 'Tap "General", then "iPhone Storage".' : 'Tap "Storage" (or "Device care").', "Tell me how much is used and what takes the most space."])}`,
        `Slowness is usually storage, too many background apps, or old software.\n\n${steps([
          isApple(c) ? "Check Settings → General → iPhone Storage." : "Check Settings → Storage.",
          "If it's over 85% full, clear WhatsApp media (WhatsApp → Settings → Storage and data → Manage storage). It's often the biggest culprit.",
          "Delete apps you haven't used in a month.",
          "Update the software, then restart.",
        ])}\n\nAre you also seeing pop-up ads outside apps? That can mean a bad app was installed.`,
      ),
    second: (c) =>
      pick(
        c,
        `If it's still slow, an engineer can clean it up for you without losing your photos, about ${range(ISSUES[5].cost[c.tier])}. Tap "Hand to an engineer".`,
        `If it's still slow after freeing space, try:\n${steps(["Uninstall any app you don't recognise, especially \"cleaner\" or \"booster\" apps.", "Back up, then do a factory reset as a last resort."])}\n\nOr let an engineer do a full software clean-up and backup for you, ${range(ISSUES[5].cost[c.tier])}. Tap "Hand to an engineer".`,
      ),
    repair: () => "Software clean-up, malware removal and backup",
    parts: () => [],
    cost: { budget: [3500, 10000], mid: [5000, 15000], premium: [8000, 20000] },
    turnaround: "Same day (1–2 hours)",
  },
  {
    id: "signal",
    label: "No signal / network",
    keywords: /signal|network|no service|sim|bars|calls? (drop|fail)|can.?t call|data not|mobile data|emergency only|imei/i,
    severity: "medium",
    first: (c) =>
      pick(
        c,
        `Let's get your network back:\n\n${steps(["Turn Airplane Mode on, wait 10 seconds, then off.", "Turn the phone off and on again.", "Ask someone nearby with the same network if their phone works."])}`,
        `Let's narrow it down:\n\n${steps([
          "Toggle Airplane Mode on and off.",
          "Take the SIM out, check it isn't bent or dirty, and put it back.",
          "Try your SIM in another phone, and another SIM in your phone. This tells us if it's the SIM or the phone.",
          "Dial *#06#. If no IMEI shows, it's a hardware problem.",
        ])}\n\nDid this start after a drop or water, or after a software update?`,
      ),
    second: (c) =>
      pick(
        c,
        `If it's still not working, an engineer can check the phone's network part, about ${range(ISSUES[6].cost[c.tier])}. Tap "Hand to an engineer".`,
        `If other SIMs also fail in your phone, it's likely the antenna, SIM reader or baseband. Try Settings → Reset network settings first. If that fails, an engineer can diagnose it, typically ${range(ISSUES[6].cost[c.tier])}. Tap "Hand to an engineer".`,
      ),
    repair: () => "SIM reader / antenna / baseband diagnosis and repair",
    parts: () => ["Possibly SIM reader or antenna flex"],
    cost: { budget: [5000, 20000], mid: [10000, 40000], premium: [20000, 90000] },
    turnaround: "Same day to 2 days",
  },
  {
    id: "camera",
    label: "Camera problem",
    keywords: /camera|photo|blurr|focus|lens|black camera|picture/i,
    severity: "low",
    first: (c) =>
      pick(
        c,
        `Let's check the camera:\n\n${steps(["Wipe the camera glass with a soft cloth.", "Close the camera app and open it again.", "Turn the phone off and on."])}\n\nIs the picture blurry, black, or shaking?`,
        `Let's check:\n\n${steps([
          "Clean the lens with a microfibre cloth.",
          "Remove the case; some cases block the lens or interfere with focus.",
          "Force close the camera app and restart the phone.",
          "Try each lens (wide, ultra-wide, front) to see which one fails.",
        ])}\n\nIs it blurry, black, shaking/buzzing, or is the lens glass cracked?${c.p?.usageType === "creator" ? " Since you create content, I know this one matters a lot." : ""}`,
      ),
    second: (c) =>
      pick(
        c,
        `If it's still not right, an engineer can replace the camera or its glass, about ${range(ISSUES[7].cost[c.tier])}. Tap "Hand to an engineer".`,
        `If one lens stays black or keeps buzzing/shaking, the camera module (or its stabiliser) is faulty. Cracked lens glass alone is a cheap fix. Expect ${range(ISSUES[7].cost[c.tier])} for your ${c.device}. Tap "Hand to an engineer".`,
      ),
    repair: () => "Camera lens glass or camera module replacement",
    parts: () => ["Camera module or lens glass"],
    cost: { budget: [6000, 25000], mid: [15000, 60000], premium: [25000, 180000] },
    turnaround: "Same day",
  },
  {
    id: "sound",
    label: "Speaker / mic / ringing",
    keywords: /speaker|sound|ring|hear|mic|volume|audio|earpiece|muffled|not ringing|silent/i,
    severity: "low",
    first: (c) =>
      pick(
        c,
        `Let's check the sound settings first:\n\n${steps([isApple(c) ? "Look at the small switch on the left side. If you see orange, push it up to turn sound on." : "Press the volume up button a few times.", 'Check that "Do Not Disturb" is off (a moon symbol at the top).', "Turn the phone off and on."])}\n\nDid the sound come back?`,
        `Quick checks:\n\n${steps([
          isApple(c) ? "Check the ring/silent switch (orange = silent) and Focus / Do Not Disturb." : "Check sound mode and Do Not Disturb.",
          "Turn off Bluetooth in case it's sending sound to earbuds.",
          "Gently brush the speaker and mic holes with a soft, dry toothbrush.",
          "Restart the phone.",
        ])}\n\nIs it no sound at all, crackly sound, or are people unable to hear you on calls?`,
      ),
    second: (c) =>
      pick(
        c,
        `If you still can't hear it, the speaker may need changing, about ${range(ISSUES[8].cost[c.tier])}. Tap "Hand to an engineer".`,
        `If it's still silent or crackly after cleaning, the speaker or mic is likely damaged. Replacement is ${range(ISSUES[8].cost[c.tier])}, usually within an hour. Tap "Hand to an engineer".`,
      ),
    repair: () => "Speaker / microphone clean or replacement",
    parts: () => ["Speaker or microphone"],
    cost: { budget: [5000, 15000], mid: [8000, 25000], premium: [15000, 50000] },
    turnaround: "Same day (about 1 hour)",
  },
];

const YES = /\b(yes|yeah|yep|worked|works|fixed|better|solved|okay now|ok now|thank)/i;
const NO = /\b(no|nope|still|didn.?t|did not|not work|same|worse|nothing)\b/i;

function detectIssue(text: string): Issue | undefined {
  let best: { issue: Issue; score: number } | undefined;
  for (const issue of ISSUES) {
    const matches = text.match(new RegExp(issue.keywords.source, "gi"));
    const score = matches?.length ?? 0;
    if (score > (best?.score ?? 0)) best = { issue, score };
  }
  return best?.issue;
}

/** Works out which issue the conversation is about and how many replies FIXA has given on it. */
function analyse(messages: ChatMessage[]) {
  let issue: Issue | undefined;
  let repliesOnIssue = 0;
  for (const m of messages) {
    if (m.role === "user") {
      const found = detectIssue(m.content);
      if (found && found.id !== issue?.id && (!issue || !NO.test(m.content))) {
        issue = found;
        repliesOnIssue = 0;
      }
    } else if (issue) {
      repliesOnIssue++;
    }
  }
  return { issue, repliesOnIssue };
}

function greeting(c: Ctx) {
  if (!c.p) {
    return `Hi! I'm FIXA. Tell me what's going on with your phone: what's happening, when it started, and whether anything happened just before (a drop, water, an update, a new charger).\n\nTip: add your phone under "My devices" and I can tailor my advice to it.`;
  }
  const facts: string[] = [];
  if (c.ageYears !== null) facts.push(`about ${c.ageYears} year${c.ageYears === 1 ? "" : "s"} old`);
  if (c.battery !== null) facts.push(`battery health ${c.battery}%`);
  if (c.p.repairHistory.length) facts.push(`${c.p.repairHistory.length} past repair${c.p.repairHistory.length === 1 ? "" : "s"}`);
  return pick(
    c,
    `Hello! I'm FIXA, and I'm here to help with your ${c.device}. Tell me in your own words what is wrong. You can also tap the microphone and speak.`,
    `Hi! I've got your ${c.device}${facts.length ? ` (${facts.join(", ")})` : ""}. What's going on? Tell me when it started and if anything happened just before. You can upload a photo too.`,
  );
}

export function engineReply(profile: DeviceProfile | null, messages: ChatMessage[]): string {
  const c = ctxFrom(profile);
  const last = [...messages].reverse().find((m) => m.role === "user");
  const text = last?.content ?? "";
  const { issue, repliesOnIssue } = analyse(messages);
  const photoNote = last?.image
    ? pick(c, "Thank you for the photo. I've saved it with your chat for the engineer.\n\n", "Thanks for the photo. I've added it to your case so the engineer can see it.\n\n")
    : "";

  if (!issue) {
    if (/^(hi|hello|hey|good (morning|afternoon|evening))\b/i.test(text.trim()) || !text.trim()) return photoNote + greeting(c);
    return (
      photoNote +
      pick(
        c,
        `Thank you. Can you tell me a bit more? For example: is it the battery, the screen, charging, sound, or something else?`,
        `Got it. To point you the right way, which of these is closest?\n- Battery drains or it shuts down\n- Screen cracked, lines or touch issues\n- Not charging\n- Got wet\n- Overheating or lag\n- Slow / storage full\n- No signal\n- Camera, speaker or mic\n\nOr describe what you see and when it started.`,
      )
    );
  }

  if (issue.danger && issue.danger.test(text) && issue.dangerReply) return photoNote + issue.dangerReply(c);

  if (repliesOnIssue > 0 && issue.id !== "water" && YES.test(text) && !NO.test(text)) {
    return pick(
      c,
      `That's wonderful! I'm so glad it's working. If it happens again, just come back and tell me.`,
      `Great, glad that sorted it! I've noted this on your ${c.name} so I'll remember next time. If it comes back, tap "Hand to an engineer" and we'll pick it up from here.`,
    );
  }

  if (repliesOnIssue === 0) return photoNote + issue.first(c);
  if (repliesOnIssue === 1) return photoNote + issue.second(c, text);
  return (
    photoNote +
    pick(
      c,
      `I think it's time for an engineer to look at it. Tap "Hand to an engineer" at the top. I'll tell them everything, so you don't have to explain again.`,
      `We've tried the safe at-home fixes, so the next step is hands-on. Tap "Hand to an engineer" and I'll write up a summary with everything we've covered and a price range of ${range(issue.cost[c.tier])}, so they can start right away.`,
    )
  );
}

export function engineSummary(profile: DeviceProfile | null, messages: ChatMessage[]): DiagnosisSummary {
  const c = ctxFrom(profile);
  const { issue } = analyse(messages);
  const userText = messages.filter((m) => m.role === "user").map((m) => m.content).join(" ");
  const tried = messages
    .filter((m) => m.role === "assistant")
    .flatMap((m) => m.content.split("\n").filter((l) => /^\d+\. /.test(l)).map((l) => l.replace(/^\d+\. /, "")))
    .slice(0, 6);
  const tone = c.simple
    ? "Customer prefers simple, patient explanations. Show them how to use the phone after the repair."
    : c.expert
      ? "Customer is technical; share diagnostics and part grade details."
      : "Explain options clearly before starting.";
  const profileNote = profile
    ? `${c.device}${c.ageYears !== null ? `, ~${c.ageYears} yrs old` : ""}${c.battery !== null ? `, battery ${c.battery}%` : ""}; ${profile.usageType} user, age ${profile.ownerAgeRange}.${profile.repairHistory.length ? ` Past repairs: ${profile.repairHistory.map((r) => r.issue).join("; ")}.` : ""}`
    : "No device profile shared.";
  if (!issue) {
    return {
      likelyIssue: "Unclear from chat; needs in-person diagnosis",
      severity: "low",
      confidence: "low",
      stepsAlreadyTried: tried,
      recommendedRepair: "Full diagnosis at pickup or hub",
      partsLikelyNeeded: [],
      estimatedCostNGN: { min: 5000, max: 15000 },
      estimatedTurnaround: "Same day",
      dataSafetyNotes: "Customer reminded to back up and sign out of cloud accounts before handover.",
      engineerNotes: `${profileNote} Customer said: "${userText.slice(0, 200)}". ${tone}`,
    };
  }
  const [min, max] = issue.cost[c.tier];
  const dangerous = issue.danger?.test(userText) ?? false;
  return {
    likelyIssue: issue.label,
    severity: dangerous ? "high" : issue.severity,
    confidence: messages.filter((m) => m.role === "user").length >= 2 ? "medium" : "low",
    stepsAlreadyTried: tried,
    recommendedRepair: issue.repair(c),
    partsLikelyNeeded: issue.parts(c),
    estimatedCostNGN: { min, max },
    estimatedTurnaround: issue.turnaround,
    dataSafetyNotes:
      issue.id === "water"
        ? "Phone may not power on; back up may not be possible. Customer advised to keep it off."
        : "Customer reminded to back up and sign out of iCloud/Google before handover.",
    engineerNotes: `${dangerous ? "SAFETY: possible swollen battery / overheating, handle with care. " : ""}${profileNote} ${tone}`,
  };
}
