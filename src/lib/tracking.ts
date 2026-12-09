import type { BookingStatus, ServiceMode } from "./types";

export const STATUS_FLOW: BookingStatus[] = [
  "booked",
  "picked-up",
  "diagnosing",
  "repairing",
  "quality-check",
  "out-for-delivery",
  "delivered",
  "confirmed",
];

export function statusLabel(s: BookingStatus, mode: ServiceMode) {
  const map: Record<BookingStatus, string> = {
    booked: "Booked",
    "picked-up": mode === "pickup" ? "Picked up (IMEI + photos logged)" : mode === "hub-dropoff" ? "Dropped at hub (IMEI + photos logged)" : "Engineer arrived (IMEI + photos logged)",
    diagnosing: "Engineer confirming diagnosis",
    repairing: "Repair in progress",
    "quality-check": "Quality check",
    "out-for-delivery": mode === "pickup" ? "Out for delivery" : mode === "hub-dropoff" ? "Ready for collection" : "Final checks with you",
    delivered: "Returned to you (IMEI + photos logged)",
    confirmed: "You confirmed it works · Payment released",
  };
  return map[s];
}

export function nextStatus(s: BookingStatus): BookingStatus | null {
  const i = STATUS_FLOW.indexOf(s);
  return i >= 0 && i < STATUS_FLOW.length - 1 ? STATUS_FLOW[i + 1] : null;
}
