"use client";
import { useSyncExternalStore } from "react";
import { BOOKS } from "./bible";
import { bookNameEn } from "./i18n";

// 책갈피 · 마음에 든 구절. 이 기기(브라우저)에 저장합니다.
// 열쇠: "책번호_장_절" / b: 책갈피 꽂은 때, f: 마음에 든 구절로 담은 때, v: 번역본 순서, x: 구절
export type Mark = { b?: number; f?: number; v: number; x: string };
export type Marks = Record<string, Mark>;
const KEY = "bibleMarks", NONE: Marks = {};
let cache: Marks | null = null;
const subs = new Set<() => void>();

function read(): Marks {
  if (!cache) { try { const m = JSON.parse(localStorage.getItem(KEY) || "{}"); cache = m && typeof m === "object" ? m : {}; } catch { cache = {}; } }
  return cache!;
}
export const getMarks = read;
export function putMark(id: string, m: Mark | null) {
  cache = null; const all = { ...read() }; // 다른 창에서 담은 것을 덮어쓰지 않게 다시 읽음
  if (m && (m.b || m.f)) all[id] = m; else delete all[id];
  cache = all; let ok = true;
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { ok = false; }
  subs.forEach((f) => f());
  return ok;
}
const onStore = (e: StorageEvent) => { if (e.key === KEY) { cache = null; subs.forEach((f) => f()); } };
export function useMarks(): Marks {
  return useSyncExternalStore((f) => { if (!subs.size) addEventListener("storage", onStore); subs.add(f); return () => { subs.delete(f); if (!subs.size) removeEventListener("storage", onStore); }; }, read, () => NONE);
}
export const markId = (code: number, ch: number, n: number) => `${code}_${ch}_${n}`;
export function markRef(id: string) {
  const [code, ch, n] = id.split("_").map(Number), book = BOOKS[code - 1] ?? "";
  return { code, ch, n, ko: `${book} ${ch}:${n}`, en: `${bookNameEn(book)} ${ch}:${n}` };
}
