"use client";
import { tts } from "@/lib/tts";
import { useEffect, useState } from "react";

export type Lang = "ko" | "en";
export function getLang(): Lang {
  if (typeof document === "undefined") return "ko";
  return document.documentElement.dataset.lang === "en" ? "en" : "ko";
}
// 사이트 전체 언어 바꾸기 (모든 화면이 같은 설정을 씁니다)
export function setLang(l: Lang) {
  try { localStorage.setItem("lang", l); } catch {}
  const h = document.documentElement;
  if (l === "en") h.dataset.lang = "en"; else delete h.dataset.lang;
  h.lang = l;
  tts.cancel();
  window.dispatchEvent(new Event("langchange"));
}
export function useLang(): Lang {
  const [l, setL] = useState<Lang>("ko");
  useEffect(() => {
    const f = () => setL(getLang());
    f();
    window.addEventListener("langchange", f);
    return () => window.removeEventListener("langchange", f);
  }, []);
  return l;
}
