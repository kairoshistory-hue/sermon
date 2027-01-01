"use client";
import { useEffect, useRef } from "react";

// 잠금 화면에 제목과 재생·멈춤 단추를 보여 줍니다. (기도의 내 음악 파일)
type Info = { title: string; sub?: string; play: () => void; pause: () => void; next?: () => void; prev?: () => void; resume?: () => void };
export function session(i: Info | null, playing: boolean) {
  const m = (navigator as any).mediaSession; if (!m) return;
  const set = (k: string, f?: () => void) => { try { m.setActionHandler(k, f ?? null); } catch {} };
  try {
    m.metadata = i ? new MediaMetadata({ title: i.title, artist: i.sub ?? "", artwork: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }] }) : null;
    m.playbackState = i ? (playing ? "playing" : "paused") : "none";
  } catch {}
  set("play", i?.play); set("pause", i?.pause); set("nexttrack", i?.next); set("previoustrack", i?.prev);
}

// 읽어 주기는 휴대폰 목소리를 쓰므로 화면을 끄면 멈춥니다. 화면을 다시 켜면 그 자리부터 이어 읽습니다.
export function useBg(on: boolean, info: Info) {
  const r = useRef(info); r.current = info;
  useEffect(() => {
    if (!on) return;
    let t: ReturnType<typeof setTimeout>;
    const f = () => { clearTimeout(t); if (document.visibilityState === "visible") t = setTimeout(() => { if (!speechSynthesis.speaking && !speechSynthesis.pending) r.current.resume?.(); }, 900); };
    document.addEventListener("visibilitychange", f);
    return () => { clearTimeout(t); document.removeEventListener("visibilitychange", f); };
  }, [on]);
}
