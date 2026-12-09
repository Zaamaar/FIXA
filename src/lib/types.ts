export type UsageType =
  | "everyday"
  | "gamer"
  | "work"
  | "creator"
  | "elder"
  | "student";

export type TechComfort = "beginner" | "average" | "expert";

export interface RepairHistoryItem {
  date: string; // ISO date
  issue: string;
  fixedBy?: string;
}

export interface DeviceProfile {
  id: string;
  nickname: string;
  brand: string;
  model: string;
  storage?: string;
  purchaseYear?: number;
  ownerAgeRange: string; // e.g. "18-24"
  usageType: UsageType;
  techComfort: TechComfort;
  batteryHealth?: number; // percent, if known
  dailyScreenHours?: number;
  chargingHabits?: string;
  caseAndProtector?: string;
  knownIssues?: string;
  repairHistory: RepairHistoryItem[];
  createdAt: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  image?: { mediaType: string; data: string }; // base64, no data: prefix
}

export interface DiagnosisSummary {
  likelyIssue: string;
  severity: "low" | "medium" | "high";
  confidence: "low" | "medium" | "high";
  stepsAlreadyTried: string[];
  recommendedRepair: string;
  partsLikelyNeeded: string[];
  estimatedCostNGN: { min: number; max: number };
  estimatedTurnaround: string;
  dataSafetyNotes: string;
  engineerNotes: string;
}

export interface Handoff {
  id: string;
  deviceProfileId: string;
  createdAt: string;
  summary: DiagnosisSummary;
  transcript: ChatMessage[];
  shareFullTranscript: boolean;
}

export type EngineerTier = "id-verified" | "skills-tested" | "fixa-certified";

export interface Engineer {
  id: string;
  name: string;
  photo: string; // initials avatar color
  tier: EngineerTier;
  rating: number;
  reviews: number;
  jobsCompleted: number;
  yearsExperience: number;
  specialties: string[];
  brands: string[];
  area: string;
  hubId?: string;
  languages: string[];
  bio: string;
  responseTime: string;
  startingPriceNGN: number;
  offersPickup: boolean;
}

export interface Hub {
  id: string;
  name: string;
  area: string;
  address: string;
  hours: string;
  phone: string;
  services: string[];
  mapQuery: string;
}

export type ServiceMode = "pickup" | "hub-dropoff" | "home-visit";

export type BookingStatus =
  | "booked"
  | "picked-up"
  | "diagnosing"
  | "repairing"
  | "quality-check"
  | "out-for-delivery"
  | "delivered"
  | "confirmed";

export interface HandoverProof {
  imei: string;
  photos: number; // count of photos logged (stub)
  loggedAt: string;
}

export interface Booking {
  id: string;
  engineerId: string;
  deviceProfileId?: string;
  deviceLabel: string;
  issue: string;
  handoffId?: string;
  mode: ServiceMode;
  hubId?: string;
  address?: string;
  phone: string;
  name: string;
  slot: string;
  estimateNGN: { min: number; max: number };
  paymentHeldNGN: number;
  status: BookingStatus;
  statusHistory: { status: BookingStatus; at: string }[];
  pickupProof?: HandoverProof;
  returnProof?: HandoverProof;
  warrantyEndsAt?: string;
  createdAt: string;
}
