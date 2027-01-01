"use client";
import { setVoiceKind, tts, voiceKind, type VoiceKind } from "@/lib/tts";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "./Icon";
import { useBg } from "@/lib/bg";
import { askMenu } from "./VerseMenu";

// 성경 장 읽어 주기 (성경읽기 앱과 같은 방식)
// 한 절씩 읽으며 표시하고 따라갑니다. 장이 끝나면 다음 장으로 넘어가 이어 읽습니다.
export type Verse = { n: number; text: string };
const RATE = "bibleRate";
const MINS = [5, 10, 30, 60];

// 장을 넘겨도 이어지는 값: 이어 읽을 장, 타이머(min 분, left 남은 ms, at 재기 시작한 때)
let resume: { id: string; n: number } | null = null; // n: 시작할 절 (0이면 처음부터)
const nap = { min: 0, left: 0, at: 0 };
const napLeft = () => nap.left - (nap.at ? Date.now() - nap.at : 0);
const napRun = (on: boolean) => { nap.left = napLeft(); nap.at = on && nap.min ? Date.now() : 0; };

// 소리 내어 읽으면 어색한 기호를 빼고, 긴 절은 문장부호나 띄어쓰기에서 나눕니다.
function chunks(text: string): string[] {
  let t = text.replace(/[\u2020-\u2022\u203B\u2190-\u21FF\u25A0-\u27BF\u2B00-\u2BFF\u3003\u3007\uFFEE*#]/g, " ").replace(/^\s*[ㅇOo0]\s+(?=[가-힣])/, "").replace(/\s+/g, " ").trim();
  const out: string[] = [];
  while (t.length > 110) {
    const h = t.slice(0, 110);
    let c = Math.max(h.lastIndexOf(". "), h.lastIndexOf("? "), h.lastIndexOf("! "), h.lastIndexOf(", "));
    if (c < 40) c = h.lastIndexOf(" ");
    if (c < 1) c = 109;
    out.push(t.slice(0, c + 1).trim()); t = t.slice(c + 1).trim();
  }
  if (t) out.push(t);
  return out;
}
// 쭉 읽기 화면처럼 여러 장이 함께 있는 곳에서 쓰는 연결 고리
export type ListenHost = {
  row: (n: number) => HTMLElement | null;
  visible: (el: HTMLElement | null) => boolean;
  mark: (n: number) => void;                         // 읽는 절 표시 (0이면 지움)
  follow: (n: number) => void;                       // 읽는 절이 보이게 화면을 옮김
  first: () => { ch: number; n: number } | null;     // 지금 화면에 보이는 첫 절
  jump: (ch: number, n: number) => string;           // 다른 장부터 읽기: 그 장의 id
  turn: (dir: number, auto: boolean) => void;        // 앞뒤 장 (auto: 읽다가 저절로 넘어감)
  active: (on: boolean) => void;
  edge: (x: number) => boolean;                      // 책장을 넘기는 자리인지
};
// 화면을 손으로(버튼으로) 넘겼을 때: 잠시 따라가지 않습니다.
export const holdFollow = () => dispatchEvent(new Event("bible-hold"));
const unlock = () => { try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; tts.speak(u); } catch {} };

const row = (n: number) => document.querySelector<HTMLElement>(`.chap-row[data-v="${n}"]`);
const topEdge = () => (document.querySelector(".chap-bar")?.getBoundingClientRect().bottom ?? 60);
const bottomEdge = () => (document.querySelector(".bible-player")?.getBoundingClientRect().top ?? innerHeight);
const visible = (el: HTMLElement | null) => { if (!el) return false; const r = el.getBoundingClientRect(); return r.top >= topEdge() - 2 && r.bottom <= bottomEdge() + 2; };

export default function BibleListen({ id, verses, voice, title, version, prev, next, E, ch = 0, host, label, chapter, onDone }: {
  onDone?: () => void; // 장이 끝났고 5분의 4 넘게 들었을 때
  label: (n: number) => string; chapter: number; ch?: number; host?: ListenHost;
  id: string; verses: Verse[]; voice: "ko" | "en"; title: string; version: string; prev?: string; next?: string; E: boolean;
}) {
  const router = useRouter();
  const [on, setOn] = useState(false);
  const [k, setK] = useState(-1);
  const [rate, setRate] = useState(1);
  const [info, setInfo] = useState("");
  const [menu, setMenu] = useState(false);
  const [, tick] = useState(0);
  const r = useRef({ run: 0, on: false, k: -1, rate: 1, touch: 0, watch: 0 as any, utt: null as any, lock: null as any });
  const h: ListenHost = host ?? {
    row, visible,
    mark: (n) => { document.querySelectorAll(".chap-row.now").forEach((e) => e.classList.remove("now")); if (n) row(n)?.classList.add("now"); },
    follow: (n) => { const el = row(n); if (el && !visible(el)) scrollTo({ top: scrollY + el.getBoundingClientRect().top - topEdge() - 24, behavior: "smooth" }); },
    first: () => null, jump: () => "", active: () => {}, edge: () => false,
    turn: (d) => { const t = d < 0 ? prev : next; if (t) router.push(t); },
  };
  const p = useRef({ verses, voice, title, next, E, h, ch, onDone }); p.current = { verses, voice, title, next, E, h, ch, onDone };
  const heard = useRef(new Set<number>());
  const napName = (m: number) => (E ? (m === 60 ? "1 hour" : `${m} min`) : m === 60 ? "1시간" : `${m}분`);

  const cancel = () => { r.current.run++; clearTimeout(r.current.watch); if ("speechSynthesis" in window && (tts.speaking || tts.pending)) tts.cancel(); };
  // 읽는 동안 화면이 꺼지지 않게 합니다.
  const wake = (want: boolean) => {
    const c = r.current;
    if (!want) { c.lock?.release?.().catch(() => {}); c.lock = null; return; }
    if (c.lock || document.visibilityState !== "visible") return;
    (navigator as any).wakeLock?.request("screen").then((l: any) => {
      if (!c.on) { l.release().catch(() => {}); return; }
      c.lock = l; l.addEventListener("release", () => { if (c.lock === l) c.lock = null; });
    }).catch(() => {});
  };
  const pause = useCallback((msg = "") => { cancel(); r.current.on = false; setOn(false); napRun(false); wake(false); setInfo(msg); }, []);

  const say = useCallback((parts: { text: string; lang: string }[], done: () => void) => {
    const run = r.current.run; let j = 0;
    const step = () => {
      if (run !== r.current.run) return;
      if (j >= parts.length) { done(); return; }
      const part = parts[j++], u = new SpeechSynthesisUtterance(part.text);
      const vs = tts.getVoices().filter((v) => v.lang?.toLowerCase().replace("_", "-").startsWith(part.lang));
      const v = vs.find((x) => x.localService) ?? vs[0];
      if (v) u.voice = v;
      u.lang = v ? v.lang.replace("_", "-") : part.lang === "en" ? "en-US" : "ko-KR";
      u.rate = r.current.rate;
      u.onstart = () => { if (run === r.current.run) clearTimeout(r.current.watch); };
      u.onend = () => { if (run === r.current.run) { clearTimeout(r.current.watch); step(); } };
      u.onerror = () => { if (run === r.current.run) pause(p.current.E ? "Stopped. Tap play to go on." : "멈췄어요. 재생을 누르면 이어서 읽어요."); };
      r.current.utt = u; // 읽는 도중 정리되어 끝 신호가 사라지는 것을 막음
      clearTimeout(r.current.watch);
      r.current.watch = setTimeout(() => { if (run === r.current.run) pause(p.current.E ? "No sound. Try Chrome." : "음성이 나오지 않아요. Chrome에서 열어 보세요."); }, 45000); // 목소리를 만드는 시간까지 기다림
      tts.speak(u);
      tts.ahead([...parts.slice(j).map((x) => x.text), ...p.current.verses.slice(r.current.k + 1, r.current.k + 9).flatMap((x) => chunks(x.text))], u.lang);
    };
    step();
  }, [pause]);

  const speak = useCallback((i: number, announce: boolean) => {
    const { verses, voice, title, next, E, h } = p.current, v = verses[i], c = r.current;
    // 시간이 다 되어도 읽던 절은 끝까지 읽고 멈춥니다.
    if (nap.min && napLeft() <= 0) { const t = nap.min; nap.min = 0; nap.left = 0; pause(E ? "Timer finished." : `${t === 60 ? "1시간" : `${t}분`}이 지나 멈췄어요`); return; }
    if (!v) {
      h.mark(0); c.k = -1; setK(-1);
      if (heard.current.size >= verses.length * 0.8) p.current.onDone?.();
      if (next) { resume = { id: next, n: 0 }; setInfo(E ? "Next chapter…" : "다음 장으로 넘어갑니다…"); h.turn(1, true); }
      else { pause(E ? "Finished." : "끝까지 읽었어요."); h.active(false); }
      return;
    }
    c.k = i; setK(i); h.mark(v.n);
    // 손으로 넘겨 보는 동안에는 잠시 따라가지 않습니다.
    if (Date.now() - c.touch > 6000) h.follow(v.n);
    const parts = chunks(v.text).map((text) => ({ text, lang: voice as string }));
    if (announce) parts.unshift({ text: title, lang: voice });
    say(parts, () => { heard.current.add(i); speak(i + 1, false); });
  }, [pause, say]);

  const begin = useCallback((i: number) => {
    const E = p.current.E, c = r.current;
    if (!("speechSynthesis" in window)) { setInfo(E ? "Read-aloud is not supported here." : "이 브라우저는 읽어주기를 지원하지 않아요."); return; }
    const busy = tts.speaking || tts.pending;
    cancel(); p.current.h.active(true); c.on = true; setOn(true); setInfo(""); napRun(true); wake(true);
    const run = c.run;
    if (busy) setTimeout(() => { if (run === c.run) speak(i, i === 0); }, 120); // 취소 직후 바로 읽으면 무시하는 브라우저가 있음
    else speak(i, i === 0); // 아이폰은 누른 순간 소리를 시작해야 함
  }, [speak]);

  const toggle = () => {
    const c = r.current;
    if (c.on) { pause(E ? "Paused" : "멈췄어요"); return; }
    c.touch = 0;
    if (c.k >= 0 && h.visible(h.row(verses[c.k]?.n))) { begin(c.k); return; }
    const f = h.first(); // 지금 화면에 보이는 첫 절부터
    if (f && f.ch !== ch) { from(f.ch, f.n); return; }
    const i = f ? verses.findIndex((v) => v.n === f.n) : verses.findIndex((v) => h.visible(h.row(v.n)));
    begin(Math.max(0, i));
  };
  const from = (c: number, n: number) => { unlock(); resume = { id: p.current.h.jump(c, n), n }; };
  const go = (d: number) => { const t = d < 0 ? prev : next; if (!t) return; if (r.current.on) resume = { id: t, n: 0 }; cancel(); h.turn(d, false); };
  const back = () => {
    if (r.current.k < 2) { go(-1); return; }
    r.current.touch = 0;
    if (r.current.on) begin(0); else { r.current.k = 0; setK(0); h.mark(verses[0].n); h.follow(verses[0].n); }
  };
  const speed = (d: number) => {
    const n = Math.round(Math.min(2, Math.max(0.5, rate + d)) * 10) / 10;
    if (n === rate) return;
    setRate(n); r.current.rate = n; try { localStorage.setItem(RATE, String(n)); } catch {}
    if (r.current.on && r.current.k >= 0) begin(r.current.k); // 지금 절부터 새 속도로
  };
  useBg(on, { title, sub: version, play: () => { if (!r.current.on) begin(Math.max(0, r.current.k)); }, pause: () => pause(E ? "Paused" : "멈췄어요"), next: next ? () => go(1) : undefined, prev: prev ? () => go(-1) : undefined });
  const setNap = (m: number) => { nap.min = m; nap.left = m * 60000; nap.at = 0; napRun(r.current.on); setMenu(false); tick((x) => x + 1); if (!r.current.on) setInfo(m ? (E ? `Plays for ${napName(m)}` : `재생을 누르면 ${napName(m)} 동안 읽어요`) : ""); };

  useEffect(() => {
    try { const v = Number(localStorage.getItem(RATE)); if (v >= 0.5 && v <= 2) { setRate(v); r.current.rate = v; } } catch {}
    if ("speechSynthesis" in window) tts.getVoices();
    // 앞 장에서 이어 읽던 중이면 바로 시작
    if (resume?.id === id) { const n = resume.n; begin(Math.max(0, n ? p.current.verses.findIndex((v) => v.n === n) : 0)); }
    resume = null;
    const touch = () => { r.current.touch = Date.now(); };
    const tap = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>(".chap-row[data-v]");
      if (!el || String(getSelection() || "") || p.current.h.edge(e.clientX)) return; // 글자를 골라 복사하는 중에는 제외
      const c = Number(el.closest<HTMLElement>("[data-ch]")?.dataset.ch || 0), n = Number(el.dataset.v);
      if (c && c !== p.current.ch) { from(c, n); return; }
      const i = p.current.verses.findIndex((v) => v.n === n); if (i >= 0) { r.current.touch = 0; begin(i); }
    };
    const play = (e: Event) => {
      const { ch: c, n } = (e as CustomEvent).detail; r.current.touch = 0;
      if (p.current.ch && c !== p.current.ch) { from(c, n); return; }
      const i = p.current.verses.findIndex((v) => v.n === n); if (i >= 0) begin(i);
    };
    addEventListener("bible-play", play);
    const vis = () => {
      if (document.visibilityState !== "visible" || !r.current.on) return;
      wake(true); if (r.current.k >= 0 && !tts.speaking && !tts.pending) begin(r.current.k);
    };
    const hide = () => { if (r.current.on) pause(); };
    addEventListener("touchmove", touch, { passive: true }); addEventListener("bible-hold", touch); addEventListener("wheel", touch, { passive: true });
    document.addEventListener("click", tap); document.addEventListener("visibilitychange", vis); addEventListener("pagehide", hide);
    const t = setInterval(() => tick((x) => x + 1), 5000);
    return () => {
      removeEventListener("bible-play", play);
      removeEventListener("touchmove", touch); removeEventListener("bible-hold", touch); removeEventListener("wheel", touch);
      document.removeEventListener("click", tap); document.removeEventListener("visibilitychange", vis); removeEventListener("pagehide", hide);
      clearInterval(t); cancel(); r.current.on = false; napRun(false); wake(false);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // 번역본을 바꾸면 같은 절부터 새 번역본으로 읽습니다.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (r.current.on && r.current.k >= 0) begin(r.current.k);
  }, [version]); // eslint-disable-line react-hooks/exhaustive-deps

  const [kind, setKind] = useState<VoiceKind>("f"); // 목소리
  useEffect(() => setKind(voiceKind()), []);
  const pickVoice = (v: VoiceKind) => { setKind(v); setVoiceKind(v); if (r.current.on && r.current.k >= 0) begin(r.current.k); };
  const left = Math.max(1, Math.ceil(napLeft() / 60000));
  return (
    <div className="dock">
      {menu && (
        <div className="nap-menu">
          <p>{E ? "Voice" : "목소리"}{kind === "phone" && (E ? " · the phone voice stops when the screen is off" : " · 휴대폰 목소리는 화면을 끄면 멈춥니다")}</p>
          <div className="nap-voice">{(["f", "m", "phone"] as const).map((v) => <button key={v} className={kind === v ? "on" : ""} onClick={() => pickVoice(v)}>{v === "f" ? (E ? "Female" : "여성") : v === "m" ? (E ? "Male" : "남성") : (E ? "Phone" : "휴대폰")}</button>)}</div>
          <p>{nap.min ? (E ? `${left} min left` : `${left}분 남았어요. 멈춰 둔 동안에는 줄지 않아요.`) : (E ? "Stop reading after" : "고른 시간만큼 읽고 저절로 멈춰요")}</p>
          <div>{MINS.map((m) => <button key={m} className={nap.min === m ? "on" : ""} onClick={() => setNap(m)}>{napName(m)}</button>)}{nap.min > 0 && <button onClick={() => setNap(0)}>{E ? "Off" : "끄기"}</button>}</div>
        </div>
      )}
      <div className="player bible-player">
        <button className="play" onClick={toggle} aria-label={on ? (E ? "Pause" : "읽어주기 멈춤") : (E ? "Read aloud" : "읽어주기 시작")}><Icon name={on ? "pause" : "play"} /></button>
        <button onClick={back} disabled={!prev && k < 1} aria-label={E ? "Previous chapter" : "앞 장"}><Icon name="back" /></button>
        <button onClick={() => go(1)} disabled={!next} aria-label={E ? "Next chapter" : "다음 장"}><Icon name="forward" /></button>
        <span className="bp-info" aria-live="off">{info || (k >= 0 ? <button className="bp-mark" onClick={() => askMenu({ ch: chapter, n: verses[k].n })}><b>{label(verses[k]?.n)}</b>{E ? "Save · Share ›" : "저장·공유 ›"}</button> : <><b>{E ? "Listen" : "듣기"}</b>{version}</>)}</span>
        <button className={`nap${nap.min ? " on" : ""}`} onClick={() => setMenu(!menu)} aria-label={E ? "Voice and sleep timer" : "목소리와 읽기 타이머"}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="7.5" /><path d="M12 9v4l2.5 2M9.5 2.5h5" /></svg>
          {nap.min > 0 && <small>{E ? `${left}m` : `${left}분`}</small>}
        </button>
        <span className="bp-rate">
          <button onClick={() => speed(-0.1)} disabled={rate <= 0.5} aria-label={E ? "Slower" : "느리게"}>−</button>
          <b>{rate.toFixed(1)}{E ? "×" : "배"}</b>
          <button onClick={() => speed(0.1)} disabled={rate >= 2} aria-label={E ? "Faster" : "빠르게"}>+</button>
        </span>
      </div>
    </div>
  );
}
