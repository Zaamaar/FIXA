import type { Engineer, EngineerTier, Hub } from "./types";

// Mock data for the MVP. Swap for Supabase queries (see supabase/schema.sql).

export const TIERS: Record<
  EngineerTier,
  { label: string; short: string; description: string; color: string }
> = {
  "id-verified": {
    label: "ID Verified",
    short: "Verified",
    description: "Government ID, address and guarantor checked by FIXA.",
    color: "bg-sky-100 text-sky-800 ring-sky-200",
  },
  "skills-tested": {
    label: "Skills Tested",
    short: "Skills Tested",
    description:
      "Passed FIXA's hands-on repair test for the devices they list, plus ID checks.",
    color: "bg-violet-100 text-violet-800 ring-violet-200",
  },
  "fixa-certified": {
    label: "FIXA Certified",
    short: "Certified",
    description:
      "Top tier: skills tested, 100+ FIXA jobs, 4.7+ rating, and mystery-shopper audited.",
    color: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  },
};

export const HUBS: Hub[] = [
  {
    id: "yaba",
    name: "FIXA Hub Yaba",
    area: "Yaba",
    address: "Herbert Macaulay Way, Yaba, Lagos",
    hours: "Mon–Sat, 9am–7pm",
    phone: "+234 800 000 0001",
    services: ["Walk-in diagnosis", "Screen & battery", "Board repair", "Drop-off point"],
    mapQuery: "Herbert Macaulay Way Yaba Lagos",
  },
  {
    id: "ikeja",
    name: "FIXA Hub Ikeja",
    area: "Ikeja",
    address: "Computer Village, Ikeja, Lagos",
    hours: "Mon–Sat, 8am–7pm",
    phone: "+234 800 000 0002",
    services: ["Walk-in diagnosis", "Genuine parts counter", "Water damage", "Drop-off point"],
    mapQuery: "Computer Village Ikeja Lagos",
  },
  {
    id: "lekki",
    name: "FIXA Hub Lekki",
    area: "Lekki Phase 1",
    address: "Admiralty Way, Lekki Phase 1, Lagos",
    hours: "Mon–Sun, 10am–8pm",
    phone: "+234 800 000 0003",
    services: ["Express screen (2 hrs)", "iPhone specialists", "Trade-in desk", "Drop-off point"],
    mapQuery: "Admiralty Way Lekki Phase 1 Lagos",
  },
  {
    id: "surulere",
    name: "FIXA Hub Surulere",
    area: "Surulere",
    address: "Adeniran Ogunsanya Street, Surulere, Lagos",
    hours: "Mon–Sat, 9am–6pm",
    phone: "+234 800 000 0004",
    services: ["Walk-in diagnosis", "Elder-friendly help desk", "Battery swaps", "Drop-off point"],
    mapQuery: "Adeniran Ogunsanya Street Surulere Lagos",
  },
];

export const ENGINEERS: Engineer[] = [
  {
    id: "tunde-a",
    name: "Tunde A.",
    photo: "bg-emerald-600",
    tier: "fixa-certified",
    rating: 4.9,
    reviews: 412,
    jobsCompleted: 638,
    yearsExperience: 9,
    specialties: ["Board-level repair", "Face ID", "Water damage"],
    brands: ["Apple", "Samsung"],
    area: "Ikeja",
    hubId: "ikeja",
    languages: ["English", "Yoruba", "Pidgin"],
    bio: "Micro-soldering specialist. If another shop said your phone is dead, bring it to me.",
    responseTime: "~10 min",
    startingPriceNGN: 15000,
    offersPickup: true,
  },
  {
    id: "chiamaka-o",
    name: "Chiamaka O.",
    photo: "bg-violet-600",
    tier: "fixa-certified",
    rating: 4.8,
    reviews: 289,
    jobsCompleted: 401,
    yearsExperience: 7,
    specialties: ["Screens", "Batteries", "Charging ports"],
    brands: ["Apple", "Google", "Samsung"],
    area: "Lekki",
    hubId: "lekki",
    languages: ["English", "Igbo"],
    bio: "Express screen and battery jobs, usually same day. Genuine and high-grade options explained clearly.",
    responseTime: "~15 min",
    startingPriceNGN: 12000,
    offersPickup: true,
  },
  {
    id: "musa-i",
    name: "Musa I.",
    photo: "bg-sky-600",
    tier: "skills-tested",
    rating: 4.7,
    reviews: 156,
    jobsCompleted: 210,
    yearsExperience: 6,
    specialties: ["Tecno & Infinix", "Software flashing", "FRP / account issues"],
    brands: ["Tecno", "Infinix", "itel", "Xiaomi"],
    area: "Yaba",
    hubId: "yaba",
    languages: ["English", "Hausa", "Pidgin"],
    bio: "Android software and hardware. I fix the phones most of Lagos actually uses.",
    responseTime: "~20 min",
    startingPriceNGN: 6000,
    offersPickup: true,
  },
  {
    id: "funke-b",
    name: "Funke B.",
    photo: "bg-rose-600",
    tier: "skills-tested",
    rating: 4.9,
    reviews: 98,
    jobsCompleted: 133,
    yearsExperience: 5,
    specialties: ["Elder & first-time users", "Setup & data transfer", "Batteries"],
    brands: ["Samsung", "Tecno", "Apple"],
    area: "Surulere",
    hubId: "surulere",
    languages: ["English", "Yoruba"],
    bio: "Patient, clear and kind. I explain every step and make sure you can use your phone before I leave.",
    responseTime: "~25 min",
    startingPriceNGN: 7000,
    offersPickup: true,
  },
  {
    id: "emeka-n",
    name: "Emeka N.",
    photo: "bg-amber-600",
    tier: "fixa-certified",
    rating: 4.8,
    reviews: 344,
    jobsCompleted: 520,
    yearsExperience: 11,
    specialties: ["Gaming phones", "Overheating", "Thermal paste & fans"],
    brands: ["Samsung", "ASUS ROG", "Apple", "Xiaomi"],
    area: "Ikeja",
    hubId: "ikeja",
    languages: ["English", "Igbo", "Pidgin"],
    bio: "Gamer myself. Throttling, overheating and touch latency issues are my thing.",
    responseTime: "~10 min",
    startingPriceNGN: 10000,
    offersPickup: true,
  },
  {
    id: "aisha-k",
    name: "Aisha K.",
    photo: "bg-teal-600",
    tier: "id-verified",
    rating: 4.6,
    reviews: 41,
    jobsCompleted: 57,
    yearsExperience: 3,
    specialties: ["Screen protectors", "Charging ports", "Speakers & mics"],
    brands: ["Tecno", "Infinix", "Samsung"],
    area: "Yaba",
    languages: ["English", "Hausa"],
    bio: "Fast, honest small repairs. Home visits around Yaba and Akoka.",
    responseTime: "~30 min",
    startingPriceNGN: 4000,
    offersPickup: false,
  },
  {
    id: "segun-o",
    name: "Segun O.",
    photo: "bg-indigo-600",
    tier: "skills-tested",
    rating: 4.7,
    reviews: 187,
    jobsCompleted: 265,
    yearsExperience: 8,
    specialties: ["Back glass", "Cameras", "Face ID"],
    brands: ["Apple"],
    area: "Lekki",
    hubId: "lekki",
    languages: ["English", "Yoruba"],
    bio: "iPhone-only workshop. Laser back-glass removal and camera module swaps.",
    responseTime: "~15 min",
    startingPriceNGN: 14000,
    offersPickup: true,
  },
  {
    id: "blessing-e",
    name: "Blessing E.",
    photo: "bg-fuchsia-600",
    tier: "id-verified",
    rating: 4.5,
    reviews: 22,
    jobsCompleted: 30,
    yearsExperience: 2,
    specialties: ["Software issues", "Storage cleanup", "Virus removal"],
    brands: ["Tecno", "Infinix", "Xiaomi", "Samsung"],
    area: "Surulere",
    languages: ["English", "Pidgin"],
    bio: "Slow phone? Pop-up ads? Storage full? I sort it without losing your photos.",
    responseTime: "~20 min",
    startingPriceNGN: 3500,
    offersPickup: false,
  },
];

export const PRICE_GUIDE: {
  repair: string;
  genuine: [number, number];
  compatible: [number, number];
}[] = [
  { repair: "iPhone screen (OLED)", genuine: [180000, 420000], compatible: [65000, 140000] },
  { repair: "iPhone battery", genuine: [55000, 110000], compatible: [25000, 45000] },
  { repair: "Samsung AMOLED screen", genuine: [120000, 380000], compatible: [55000, 120000] },
  { repair: "Tecno / Infinix screen", genuine: [28000, 65000], compatible: [15000, 32000] },
  { repair: "Charging port", genuine: [12000, 40000], compatible: [6000, 18000] },
  { repair: "Water damage clean + diagnosis", genuine: [15000, 35000], compatible: [15000, 35000] },
];

export const PICKUP_FEE_NGN = 2500;
export const COMMISSION_RATE = 0.12; // assumption: 12% platform commission
export const WARRANTY_DAYS = 30;

export function getEngineer(id: string) {
  return ENGINEERS.find((e) => e.id === id);
}

export function getHub(id?: string) {
  return HUBS.find((h) => h.id === id);
}

export function formatNGN(n: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(n);
}

export const USAGE_LABELS: Record<string, string> = {
  everyday: "Everyday use",
  gamer: "Gamer",
  work: "Work / business",
  creator: "Content creator",
  elder: "Elder / simple use",
  student: "Student",
};
