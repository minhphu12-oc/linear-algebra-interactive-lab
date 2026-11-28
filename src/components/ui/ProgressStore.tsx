"use client";

import { useSyncExternalStore } from "react";

const KEY = "linalg-mastered-v1";
const subs = new Set<() => void>();
let cachedRaw = "";
let cachedList: string[] = [];

function readList(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY) ?? "[]";
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      const parsed = JSON.parse(raw);
      cachedList = Array.isArray(parsed) ? parsed : [];
    }
    return cachedList;
  } catch {
    return [];
  }
}

const emptyArr: string[] = [];

export function useMasteredSlugs(): string[] {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    readList,
    () => emptyArr,
  );
}

export function toggleMasteredSlug(slug: string) {
  const cur = new Set(readList());
  if (cur.has(slug)) cur.delete(slug);
  else cur.add(slug);
  const next = Array.from(cur);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  subs.forEach((fn) => fn());
}
