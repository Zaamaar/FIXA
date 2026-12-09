"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Booking, DeviceProfile, Handoff } from "./types";

// MVP persistence: localStorage. Replace with Supabase tables (supabase/schema.sql)
// once auth is wired up. All reads/writes go through this file.

const KEYS = {
  profiles: "fixa.profiles",
  handoffs: "fixa.handoffs",
  bookings: "fixa.bookings",
} as const;

type Key = keyof typeof KEYS;
type ValueOf<K extends Key> = K extends "profiles"
  ? DeviceProfile[]
  : K extends "handoffs"
    ? Handoff[]
    : Booking[];

const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; parsed: unknown }>();
const EMPTY: never[] = [];

function read<K extends Key>(key: K): ValueOf<K> {
  if (typeof window === "undefined") return EMPTY as unknown as ValueOf<K>;
  const raw = window.localStorage.getItem(KEYS[key]);
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.parsed as ValueOf<K>;
  let parsed: unknown = EMPTY;
  try {
    parsed = raw ? JSON.parse(raw) : EMPTY;
  } catch {
    parsed = EMPTY;
  }
  cache.set(key, { raw, parsed });
  return parsed as ValueOf<K>;
}

export function write<K extends Key>(key: K, value: ValueOf<K>) {
  window.localStorage.setItem(KEYS[key], JSON.stringify(value));
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = () => cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useStore<K extends Key>(key: K) {
  const value = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => EMPTY as unknown as ValueOf<K>,
  );
  const set = useCallback((next: ValueOf<K>) => write(key, next), [key]);
  return [value, set] as const;
}

export function getAll<K extends Key>(key: K) {
  return read(key);
}

export function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
}
