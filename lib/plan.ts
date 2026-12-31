"use client";
import { useSyncExternalStore } from "react";
import RAW from "@/data/plan-2027.json"; // 성경읽기 앱(bible-2026)의 2027년 읽기표와 같은 표

// 2027년 성경읽기. 성경읽기 앱과 같은 자리(users/이름/y2027/checked)에 같은 열쇠("월_일_순서")로 읽은 기록을 남깁니다.
export const PLAN_YEAR = 2027;
const DB = "https://bible2026-d4264-default-rtdb.firebaseio.com";
const ABBR = "창 출 레 민 신 수 삿 룻 삼상 삼하 열상 열하 대상 대하 스 느 에 욥 시 잠 전 아 사 렘 애 겔 단 호 욜 암 옵 욘 미 나 합 습 학 슥 말 마 막 눅 요 행 롬 고전 고후 갈 엡 빌 골 살전 살후 딤전 딤후 딛 몬 히 약 벧전 벧후 요일 요이 요삼 유 계".split(" ");
export type PlanItem = { key: string; code: number; ch: number };
export type PlanDay = { m: number; d: number; items: PlanItem[] };

export const PLAN: PlanDay[] = Object.entries(RAW as Record<string, string[]>).flatMap(([m, days]) => days.map((r, i) => {
  const items: PlanItem[] = [];
  for (const p of r.split(", ")) {
    const q = p.match(/^(\S+) (\d+)(?:-(\d+))?$/); if (!q) continue;
    for (let ch = +q[2]; ch <= +(q[3] ?? q[2]); ch++) items.push({ key: `${m}_${i + 1}_${items.length}`, code: ABBR.indexOf(q[1]) + 1, ch });
  }
  return { m: +m, d: i + 1, items };
}));
export const PLAN_TOTAL = PLAN.reduce((n, x) => n + x.items.length, 0);
export const planDay = (m: number, d: number) => PLAN.find((x) => x.m === m && x.d === d);
export const planHref = (x: PlanDay, it: PlanItem) => `/bible/${it.code}/${it.ch}?plan=${x.m}-${x.d}`;
// 한국 날짜로 오늘 (2027년이 아니면 null)
export function planToday(): PlanDay | null {
  const [y, m, d] = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" }).split("-").map(Number);
  return y === PLAN_YEAR ? planDay(m, d) ?? null : null;
}
export const weekday = (x: PlanDay) => new Date(Date.UTC(PLAN_YEAR, x.m - 1, x.d)).getUTCDay();

// ── 읽은 기록: 이 기기에 저장 + 이름을 연결하면 앱과 함께 씀
type Checked = Record<string, true>;
export type PlanState = { checked: Checked; name: string; sync: "off" | "busy" | "ok" | "fail" };
const KEY = "plan2027", NAME = "planName", WAIT = "plan2027wait"; // WAIT: 아직 앱에 못 보낸 것
const EMPTY: PlanState = { checked: {}, name: "", sync: "off" };
let state: PlanState | null = null;
const subs = new Set<() => void>();
const get = <X,>(k: string, z: X): X => { try { return JSON.parse(localStorage.getItem(k) || "null") ?? z; } catch { return z; } };
const put = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
function read(): PlanState { if (!state) { const name = get(NAME, ""); state = { checked: get<Checked>(KEY, {}), name, sync: name ? "busy" : "off" }; } return state; }
function set(p: Partial<PlanState>) { state = { ...read(), ...p }; if (p.checked) put(KEY, p.checked); subs.forEach((f) => f()); }

const nameKey = (n: string) => n.trim().replace(/[.#$[\]/]/g, "_").slice(0, 40); // 앱과 같은 규칙
const url = (n: string, path: string) => `${DB}/users/${encodeURIComponent(nameKey(n))}${path}.json`;
async function call(u: string, init?: RequestInit) { const r = await fetch(u, { cache: "no-store", ...init }); if (!r.ok) throw new Error(String(r.status)); return r.json(); }
const own = (o: unknown): Checked => { const out: Checked = {}; if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) if (v) out[k] = true; return out; };

// 못 보낸 것을 보내고, 앱의 기록을 받아 옵니다. 한 번에 하나씩만.
let job: Promise<void> | null = null, more = false;
export function syncPlan(): Promise<void> {
  const name = read().name; if (!name) return Promise.resolve();
  if (job) { more = true; return job; }
  job = (async () => {
    try {
      const wait = get<Record<string, true | null>>(WAIT, {}), ks = Object.keys(wait);
      if (ks.length) {
        const body: Record<string, unknown> = { updatedAt: Date.now() };
        ks.forEach((k) => { body[`checked/${k}`] = wait[k]; });
        await call(url(name, "/y2027"), { method: "PATCH", body: JSON.stringify(body) });
        if (read().name !== name) return;
        const now = get<Record<string, true | null>>(WAIT, {});
        ks.forEach((k) => { if (now[k] === wait[k]) delete now[k]; }); put(WAIT, now);
      }
      const remote = own(await call(url(name, "/y2027/checked")));
      if (read().name !== name) return;
      const left = get<Record<string, true | null>>(WAIT, {}); // 받는 사이에 누른 것
      for (const k in left) if (left[k]) remote[k] = true; else delete remote[k];
      set({ checked: remote, sync: "ok" });
    } catch { if (read().name === name) set({ sync: "fail" }); }
  })().finally(() => { job = null; if (more) { more = false; syncPlan(); } });
  return job;
}
export function checkPlan(keys: string[], on: boolean) {
  const checked = { ...get<Checked>(KEY, {}) }; // 다른 창에서 누른 것을 덮어쓰지 않게 다시 읽음
  keys.forEach((k) => { if (on) checked[k] = true; else delete checked[k]; });
  if (read().name) { const w = get<Record<string, true | null>>(WAIT, {}); keys.forEach((k) => { w[k] = on ? true : null; }); put(WAIT, w); }
  set({ checked }); syncPlan();
}
// 앱에 등록된 이름일 때만 연결합니다. (틀린 이름으로 새 참여자가 생기지 않게)
export async function linkPlan(name: string): Promise<"ok" | "none" | "fail"> {
  name = name.trim(); if (!nameKey(name)) return "none";
  try {
    if ((await call(url(name, "/name"))) == null) return "none";
    const remote = own(await call(url(name, "/y2027/checked"))), w: Record<string, true> = {};
    Object.keys(read().checked).forEach((k) => { if (!remote[k]) w[k] = true; }); // 연결 전에 이 기기에서 읽은 것도 더함
    put(WAIT, w); put(NAME, name); set({ name, sync: "busy" });
    await syncPlan(); return "ok";
  } catch { return "fail"; }
}
export function unlinkPlan() { put(WAIT, {}); put(NAME, ""); set({ name: "", checked: {}, sync: "off" }); }

const seen = () => { if (document.visibilityState === "visible") syncPlan(); };
const other = (e: StorageEvent) => { if (e.key === KEY || e.key === NAME) { state = null; subs.forEach((f) => f()); } };
// (밖에 둬야 화면이 바뀔 때마다 다시 연결하지 않습니다)
function subscribe(f: () => void) {
  if (!subs.size) { document.addEventListener("visibilitychange", seen); addEventListener("online", seen); addEventListener("storage", other); syncPlan(); }
  subs.add(f);
  return () => { subs.delete(f); if (!subs.size) { document.removeEventListener("visibilitychange", seen); removeEventListener("online", seen); removeEventListener("storage", other); } };
}
const empty = () => EMPTY;
export function usePlan(): PlanState { return useSyncExternalStore(subscribe, read, empty); }
