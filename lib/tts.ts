"use client";
// 읽어 주기 소리. 안드로이드 크롬은 화면이 꺼지면 휴대폰 목소리(speechSynthesis)를 멈추므로,
// 서버에서 만든 소리 파일(/api/tts)을 음악처럼 재생합니다. 인터넷이 안 되면 휴대폰 목소리로 읽습니다.
// 쓰는 법은 speechSynthesis 와 같고, ahead()로 다음에 읽을 글을 미리 받아 둡니다.
export type VoiceKind = "f" | "m" | "phone";
const KEY = "ttsVoice", MAX = 75;
export const voiceKind = (): VoiceKind => { try { const v = localStorage.getItem(KEY); return v === "m" || v === "phone" ? v : "f"; } catch { return "f"; } };
export const setVoiceKind = (v: VoiceKind) => { try { localStorage.setItem(KEY, v); } catch {} };

const native = () => (typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null);
// 첫소리가 빨리 나오도록 문장·쉼표·띄어쓰기에서 짧게 나눕니다.
function cut(t: string): string[] {
  const out: string[] = []; t = t.replace(/\s+/g, " ").trim();
  while (t.length > MAX) {
    const h = t.slice(0, MAX); let c = Math.max(h.lastIndexOf(". "), h.lastIndexOf("? "), h.lastIndexOf("! "));
    if (c < 20) c = h.lastIndexOf(", "); if (c < 20) c = h.lastIndexOf(" "); if (c < 1) c = MAX - 1;
    out.push(t.slice(0, c + 1).trim()); t = t.slice(c + 1).trim();
  }
  if (t) out.push(t); return out;
}

const got = new Map<string, Promise<string>>(); // 글 → 소리 파일 주소("" = 읽을 것 없음)
const say = (w: boolean) => dispatchEvent(new CustomEvent("tts-wait", { detail: w }));
function file(t: string, l: string): Promise<string> {
  const k = `l=${l}&v=${voiceKind()}&t=${encodeURIComponent(t)}`; let p = got.get(k);
  if (p) { got.delete(k); got.set(k, p); return p; }
  p = (async () => {
    for (let i = 0; ; i++) {
      try { const r = await fetch(`/api/tts?${k}`); if (r.status === 204) return ""; if (!r.ok) throw new Error(String(r.status)); return URL.createObjectURL(await r.blob()); }
      catch (e) { if (i >= 2 || !navigator.onLine) throw e; await new Promise((ok) => setTimeout(ok, 700 * (i + 1))); }
    }
  })();
  got.set(k, p); p.catch(() => got.delete(k));
  if (got.size > 60) { const [o, v] = got.entries().next().value!; got.delete(o); v.then((u) => { if (u) setTimeout(() => URL.revokeObjectURL(u), 60000); }).catch(() => {}); }
  return p;
}

let el: HTMLAudioElement | null = null, run = 0, busy = false, sounding = false, free = false, phone = false;
const SILENT = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQQAAACAgICA";
function audio() { if (!el) { el = new Audio(); el.preload = "auto"; (el as any).preservesPitch = true; } return el; }
// 아이폰은 누른 순간에 한 번 소리를 내 두어야 나중에 재생할 수 있습니다.
function unlock() { if (free || !(navigator as any).userActivation?.isActive) return; free = true; const a = audio(); a.src = SILENT; a.play().catch(() => { free = false; }); }

let next: { t: string; l: string }[] = [], filling = false;
async function fill() { // 앞으로 읽을 것을 하나씩 차례로 받아 둠
  if (filling) return; filling = true;
  while (next.length) { const n = next.shift()!; try { await file(n.t, n.l); } catch { next = []; } }
  filling = false;
}

export const tts = {
  get speaking() { return phone ? !!native()?.speaking : busy && (!sounding || !audio().paused); },
  get pending() { return phone ? !!native()?.pending : false; },
  getVoices: () => native()?.getVoices() ?? [],
  addEventListener: (k: string, f: () => void) => native()?.addEventListener(k, f),
  removeEventListener: (k: string, f: () => void) => native()?.removeEventListener(k, f),
  cancel() {
    run++; busy = sounding = false; next = []; say(false); native()?.cancel(); phone = false;
    if (el && !el.paused && el.src !== SILENT) el.pause();
    unlock();
  },
  speak(u: SpeechSynthesisUtterance) {
    const me = ++run, l = u.lang.startsWith("en") ? "en" : "ko", ev = {} as any;
    if (!u.text.trim()) { unlock(); return; }
    const onPhone = (text: string, started: boolean) => { // 휴대폰 목소리로
      const s = native(); if (!s) { u.onerror?.({ error: "network" } as any); return; }
      phone = true; busy = sounding = false; say(false);
      const n = new SpeechSynthesisUtterance(text); n.lang = u.lang; n.rate = u.rate; if (u.voice) n.voice = u.voice;
      (tts as any).keep = n; // 읽는 도중 정리되지 않게
      n.onstart = () => { if (me === run && !started) u.onstart?.(ev); };
      n.onend = () => { if (me === run) { phone = false; u.onend?.(ev); } };
      n.onerror = (e) => { if (me === run) { phone = false; u.onerror?.(e); } };
      s.speak(n);
    };
    if (voiceKind() === "phone") { onPhone(u.text, false); return; }
    phone = false; busy = true; sounding = false;
    const parts = cut(u.text), a = audio(); let j = 0;
    const wait = setTimeout(() => { if (me === run && !sounding) say(true); }, 600);
    const step = async () => {
      if (me !== run) return;
      if (j >= parts.length) { busy = sounding = false; u.onend?.(ev); return; }
      const i = j++; let src = "";
      sounding = false;
      try { src = await file(parts[i], l); } catch { clearTimeout(wait); if (me === run) onPhone(parts.slice(i).join(" "), i > 0); return; }
      if (me !== run) return;
      if (parts[i + 1]) file(parts[i + 1], l).catch(() => {});
      if (!src) { step(); return; }
      a.onended = () => { if (me === run) step(); };
      a.onerror = () => { if (me === run) { a.onerror = null; onPhone(parts.slice(i).join(" "), i > 0); } };
      a.src = src; a.defaultPlaybackRate = u.rate; a.playbackRate = u.rate;
      try { await a.play(); } catch (e: any) { if (me === run && e?.name !== "AbortError") { busy = false; clearTimeout(wait); say(false); u.onerror?.({ error: "not-allowed" } as any); } return; }
      if (me !== run) return;
      free = true; sounding = true; clearTimeout(wait); say(false); if (i === 0) u.onstart?.(ev);
    };
    step();
  },
  // 다음에 읽을 글: 1분 남짓(약 400자)까지만 미리 받습니다.
  ahead(texts: string[], lang: string) {
    if (voiceKind() === "phone" || !navigator.onLine) return;
    const l = lang.startsWith("en") ? "en" : "ko"; let n = 0; const list: typeof next = [];
    for (const t of texts) for (const p of cut(t)) { if (n > 400) break; list.push({ t: p, l }); n += p.length; }
    next = list; fill();
  },
};
