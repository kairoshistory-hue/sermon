"use client";
import { useEffect, useState } from "react";
import { useLang } from "@/lib/lang";

// 읽어 주기 목소리를 만드는 동안 잠깐 보이는 알림
export default function VoiceNote() {
  const E = useLang() === "en", [on, setOn] = useState(false);
  useEffect(() => { const f = (e: Event) => setOn((e as CustomEvent).detail); addEventListener("tts-wait", f); return () => removeEventListener("tts-wait", f); }, []);
  return on ? <p className="voice-note" role="status">{E ? "Preparing the voice…" : "목소리를 준비하고 있습니다…"}</p> : null;
}
