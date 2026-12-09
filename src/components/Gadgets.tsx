import { useId } from "react";

// Hand-drawn inline SVG gadgets. No images, no licences, tiny and crisp at any size.

export type GadgetKind = "phone" | "tablet" | "earbuds" | "charger" | "watch" | "powerbank";

type P = { className?: string; cracked?: boolean };

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-body`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#334155" />
        <stop offset="1" stopColor="#0f172a" />
      </linearGradient>
      <linearGradient id={`${id}-screen`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#34d399" />
        <stop offset="1" stopColor="#38bdf8" />
      </linearGradient>
      <linearGradient id={`${id}-light`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f8fafc" />
        <stop offset="1" stopColor="#cbd5e1" />
      </linearGradient>
    </defs>
  );
}

const Crack = () => (
  <path d="M60 46 L55 60 L63 66 L57 80 L64 90 M55 60 L46 62 M63 66 L72 63" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity=".9" />
);

export function PhoneIcon({ className, cracked }: P) {
  const id = useId();
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Smartphone">
      <Defs id={id} />
      <rect x="34" y="6" width="52" height="108" rx="11" fill={`url(#${id}-body)`} />
      <rect x="38" y="11" width="44" height="98" rx="7" fill={`url(#${id}-screen)`} />
      <rect x="52" y="14" width="16" height="4" rx="2" fill="#0f172a" opacity=".85" />
      <rect x="44" y="30" width="32" height="6" rx="3" fill="#fff" opacity=".85" />
      <rect x="44" y="42" width="22" height="6" rx="3" fill="#fff" opacity=".55" />
      <rect x="54" y="54" width="22" height="6" rx="3" fill="#fff" opacity=".85" />
      <circle cx="60" cy="84" r="9" fill="#fff" opacity=".9" />
      <path d="M55.5 84.5l3 3 6-6.5" stroke="#10b981" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {cracked && <Crack />}
    </svg>
  );
}

export function TabletIcon({ className, cracked }: P) {
  const id = useId();
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Tablet">
      <Defs id={id} />
      <rect x="12" y="20" width="96" height="80" rx="10" fill={`url(#${id}-body)`} />
      <rect x="18" y="26" width="84" height="68" rx="5" fill={`url(#${id}-screen)`} />
      <circle cx="12" cy="60" r="0" />
      <circle cx="104" cy="60" r="1.6" fill="#94a3b8" />
      <rect x="26" y="36" width="30" height="8" rx="4" fill="#fff" opacity=".85" />
      <rect x="26" y="50" width="48" height="6" rx="3" fill="#fff" opacity=".55" />
      <rect x="26" y="62" width="40" height="6" rx="3" fill="#fff" opacity=".55" />
      <rect x="70" y="68" width="24" height="18" rx="4" fill="#fff" opacity=".9" />
      <path d="M77 77l4 4 7-8" stroke="#10b981" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {cracked && <g transform="translate(14 -2)"><Crack /></g>}
    </svg>
  );
}

export function EarbudsIcon({ className }: P) {
  const id = useId();
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Wireless earbuds">
      <Defs id={id} />
      <rect x="22" y="58" width="76" height="46" rx="22" fill={`url(#${id}-light)`} stroke="#94a3b8" strokeWidth="1.5" />
      <path d="M24 80h72" stroke="#94a3b8" strokeWidth="1.5" />
      <circle cx="60" cy="92" r="3" fill="#34d399" />
      <g>
        <ellipse cx="42" cy="34" rx="12" ry="14" fill={`url(#${id}-light)`} stroke="#94a3b8" strokeWidth="1.5" />
        <rect x="38" y="42" width="8" height="22" rx="4" fill={`url(#${id}-light)`} stroke="#94a3b8" strokeWidth="1.5" />
        <circle cx="42" cy="32" r="4" fill="#0f172a" opacity=".7" />
      </g>
      <g>
        <ellipse cx="78" cy="34" rx="12" ry="14" fill={`url(#${id}-light)`} stroke="#94a3b8" strokeWidth="1.5" />
        <rect x="74" y="42" width="8" height="22" rx="4" fill={`url(#${id}-light)`} stroke="#94a3b8" strokeWidth="1.5" />
        <circle cx="78" cy="32" r="4" fill="#0f172a" opacity=".7" />
      </g>
    </svg>
  );
}

export function ChargerIcon({ className }: P) {
  const id = useId();
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Charger and cable">
      <Defs id={id} />
      <rect x="48" y="6" width="5" height="14" rx="2" fill="#94a3b8" />
      <rect x="67" y="6" width="5" height="14" rx="2" fill="#94a3b8" />
      <rect x="40" y="18" width="40" height="38" rx="9" fill={`url(#${id}-light)`} stroke="#94a3b8" strokeWidth="1.5" />
      <path d="M62 28l-8 12h7l-3 10 10-14h-7z" fill="#10b981" />
      <path d="M60 56 C60 80 92 66 90 98" stroke="#334155" strokeWidth="4" fill="none" strokeLinecap="round" />
      <rect x="83" y="96" width="14" height="14" rx="3" fill={`url(#${id}-body)`} />
      <rect x="86" y="108" width="8" height="5" rx="1.5" fill="#94a3b8" />
    </svg>
  );
}

export function WatchIcon({ className }: P) {
  const id = useId();
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Smartwatch">
      <Defs id={id} />
      <rect x="44" y="4" width="32" height="34" rx="7" fill="#475569" />
      <rect x="44" y="82" width="32" height="34" rx="7" fill="#475569" />
      <rect x="34" y="28" width="52" height="64" rx="16" fill={`url(#${id}-body)`} />
      <rect x="86" y="50" width="5" height="12" rx="2.5" fill="#64748b" />
      <rect x="38" y="32" width="44" height="56" rx="12" fill={`url(#${id}-screen)`} />
      <circle cx="60" cy="60" r="15" fill="none" stroke="#fff" strokeWidth="3" opacity=".9" />
      <path d="M60 60V50M60 60l7 4" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function PowerBankIcon({ className }: P) {
  const id = useId();
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label="Power bank">
      <Defs id={id} />
      <rect x="28" y="22" width="64" height="76" rx="12" fill={`url(#${id}-body)`} />
      <rect x="36" y="32" width="48" height="10" rx="5" fill="#1e293b" />
      <rect x="38" y="35" width="8" height="4" rx="2" fill="#34d399" />
      <rect x="48" y="35" width="8" height="4" rx="2" fill="#34d399" />
      <rect x="58" y="35" width="8" height="4" rx="2" fill="#34d399" />
      <rect x="68" y="35" width="8" height="4" rx="2" fill="#475569" />
      <path d="M62 54l-10 16h8l-3 14 13-19h-8z" fill="#fbbf24" />
      <rect x="50" y="94" width="20" height="6" rx="3" fill="#94a3b8" />
    </svg>
  );
}

export const GADGETS: Record<GadgetKind, { label: string; Icon: (p: P) => React.ReactElement; problems: string; starters: string[] }> = {
  phone: {
    label: "Smartphone",
    Icon: PhoneIcon,
    problems: "Cracked screen, battery, water, slow",
    starters: ["My battery drains really fast", "My screen is cracked", "My phone is not charging", "My phone got wet"],
  },
  tablet: {
    label: "Tablet",
    Icon: TabletIcon,
    problems: "Frozen screen, charging, slow, battery",
    starters: ["My tablet screen is cracked", "My tablet is not charging", "My tablet is very slow and hangs", "My tablet battery dies quickly"],
  },
  earbuds: {
    label: "Earbuds",
    Icon: EarbudsIcon,
    problems: "One side silent, won't pair, case dead",
    starters: ["One earbud has no sound", "My earbuds sound muffled", "The earbud charging case is not charging", "My earbuds battery drains fast"],
  },
  charger: {
    label: "Charger & cable",
    Icon: ChargerIcon,
    problems: "Slow charging, fake charger, loose port",
    starters: ["My phone is charging very slowly", "My phone only charges at an angle", "The charger gets very hot", "My phone is not charging at all"],
  },
  watch: {
    label: "Smartwatch",
    Icon: WatchIcon,
    problems: "Won't charge, dead screen, battery",
    starters: ["My smartwatch is not charging", "My smartwatch battery drains fast", "My smartwatch screen is cracked", "My smartwatch is not showing notifications"],
  },
  powerbank: {
    label: "Power bank",
    Icon: PowerBankIcon,
    problems: "Won't charge phones, swollen, hot",
    starters: ["My power bank is not charging my phone", "My power bank gets very hot", "My power bank is swollen", "My power bank drains by itself"],
  },
};
