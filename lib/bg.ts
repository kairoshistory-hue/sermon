"use client";
import { tts } from "@/lib/tts";
import { useEffect, useRef } from "react";

// 화면을 꺼도 읽어 주기가 이어지게 돕습니다.
// 읽는 동안 사람에게 들리지 않는 아주 작고 낮은 소리를 함께 틀어, 휴대폰이 이 화면을 '재생 중'으로 보고 재우지 않게 합니다.
// 잠금 화면에는 제목과 재생·멈춤 단추가 나옵니다. (기기에 따라 안 될 수 있음)
type Info = { title: string; sub?: string; play: () => void; pause: () => void; next?: () => void; prev?: () => void; resume?: () => void };
let hum: HTMLAudioElement | null = null, want = false, off: ReturnType<typeof setTimeout> | undefined;

function humUrl() {
  const rate = 8000, n = rate * 20, b = new DataView(new ArrayBuffer(44 + n * 2));
  const s = (o: number, t: string) => { for (let i = 0; i < t.length; i++) b.setUint8(o + i, t.charCodeAt(i)); };
  s(0, "RIFF"); b.setUint32(4, 36 + n * 2, true); s(8, "WAVEfmt "); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
  b.setUint32(24, rate, true); b.setUint32(28, rate * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); s(36, "data"); b.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) b.setInt16(44 + i * 2, Math.round(50 * Math.sin((2 * Math.PI * 20 * i) / rate)), true); // 20Hz, -56dB
  return URL.createObjectURL(new Blob([b.buffer], { type: "audio/wav" }));
}
export function session(i: Info | null, playing: boolean) {
  const m = (navigator as any).mediaSession; if (!m) return;
  const set = (k: string, f?: () => void) => { try { m.setActionHandler(k, f ?? null); } catch {} };
  try {
    m.metadata = i ? new MediaMetadata({ title: i.title, artist: i.sub ?? "", artwork: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }] }) : null;
    m.playbackState = i ? (playing ? "playing" : "paused") : "none";
  } catch {}
  set("play", i?.play); set("pause", i?.pause); set("nexttrack", i?.next); set("previoustrack", i?.prev);
}
function start() {
  clearTimeout(off); want = true;
  if (!hum) {
    hum = new Audio(humUrl()); hum.loop = true;
    // 읽는 목소리 때문에 잠깐 멈춰지면 다시 켭니다.
    hum.addEventListener("pause", () => { if (want) setTimeout(() => { if (want && tts.speaking) hum?.play().catch(() => {}); }, 1200); });
  }
  hum.play().catch(() => {});
}
function stop() { want = false; hum?.pause(); }

export function useBg(on: boolean, info: Info) {
  const r = useRef(info), was = useRef(false); r.current = info;
  const wrap = (): Info => ({ title: r.current.title, sub: r.current.sub, play: () => r.current.play(), pause: () => r.current.pause(), next: r.current.next && (() => r.current.next?.()), prev: r.current.prev && (() => r.current.prev?.()) });
  useEffect(() => {
    if (on) { was.current = true; start(); session(wrap(), true); }
    else if (was.current) { stop(); session(wrap(), false); }
  }, [on, info.title, info.sub]); // eslint-disable-line react-hooks/exhaustive-deps
  // 다른 데 갔다 왔는데 읽기가 끊겨 있으면 그 자리부터 다시
  useEffect(() => {
    if (!on) return;
    let t: ReturnType<typeof setTimeout>;
    const f = () => { clearTimeout(t); if (document.visibilityState === "visible") t = setTimeout(() => { if (!tts.speaking && !tts.pending) r.current.resume?.(); }, 900); };
    document.addEventListener("visibilitychange", f);
    return () => { clearTimeout(t); document.removeEventListener("visibilitychange", f); };
  }, [on]);
  // 다음 장으로 넘어가는 동안에는 끊기지 않게 잠시 기다렸다 끕니다.
  useEffect(() => () => { if (!was.current) return; clearTimeout(off); off = setTimeout(() => { stop(); session(null, false); }, 8000); }, []);
}
