"use client";
import { useEffect, useState } from "react";
import { getLang } from "./lang";

// 번역본 순서는 성경 API 순서와 같습니다: 개역개정 · 우리말성경 · NIV
export const VERSIONS = ["개역개정", "우리말성경", "NIV"];
const KEY = "bibleVersions", FS = "bibleFs";

// 켠 번역본과 글자 크기 (장 화면과 쭉 읽기 화면이 함께 쓰고 기억)
export function useBiblePrefs() {
  const [sel, setSel] = useState<number[]>([0]);
  const [fs, setFs] = useState(17);
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "null");
      const ok = Array.isArray(v) ? VERSIONS.map((_, i) => i).filter((i) => v.includes(i)) : [];
      setSel(ok.length ? ok : getLang() === "en" ? [2] : [0]);
      const f = Number(localStorage.getItem(FS)); if (f >= 13 && f <= 28) setFs(f);
    } catch {}
  }, []);
  // 켜기/끄기 (하나는 항상 남깁니다)
  const toggle = (i: number) => {
    const n = sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i].sort();
    if (!n.length) return;
    setSel(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {}
  };
  const size = (d: number) => { const n = Math.min(28, Math.max(13, fs + d)); setFs(n); try { localStorage.setItem(FS, String(n)); } catch {} };
  return { sel, fs, toggle, size };
}

// 책마다 마지막으로 읽던 곳
export type Spot = { ch: number; n: number };
export const loadSpot = (code: number): Spot | null => { try { const s = JSON.parse(localStorage.getItem(`bibleAt:${code}`) || "null"); return s?.ch ? s : null; } catch { return null; } };
export const saveSpot = (code: number, s: Spot) => { try { localStorage.setItem(`bibleAt:${code}`, JSON.stringify(s)); } catch {} };
