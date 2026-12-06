"use client";
import { useEffect, useState } from "react";
import SermonReader from "./SermonReader";

type Body = { title: string; content: string; summary?: string };

// 한글 / English 전환. 영어판(.en.md)이 있는 설교에서만 버튼이 보입니다.
export default function SermonLang({ ko, en, passage }: { ko: Body; en?: Body; passage?: string }) {
  const [lang, setLang] = useState<"ko" | "en">("ko");
  useEffect(() => {
    if (!en) return;
    const q = new URLSearchParams(location.search).get("lang");
    let saved: string | null = null; try { saved = localStorage.getItem("lang"); } catch {}
    if (q === "en" || (!q && saved === "en")) setLang("en");
  }, [en]);
  const pick = (l: "ko" | "en") => { setLang(l); try { localStorage.setItem("lang", l); } catch {} window.speechSynthesis?.cancel(); };
  const b = lang === "en" && en ? en : ko;
  return (
    <>
      {en && (
        <div className="langsw" role="tablist" aria-label="언어">
          <button className={lang === "ko" ? "on" : ""} onClick={() => pick("ko")}>한글</button>
          <button className={lang === "en" ? "on" : ""} onClick={() => pick("en")}>English</button>
        </div>
      )}
      {lang === "en" && en && <h2 className="en-title" lang="en">{en.title}</h2>}
      <div lang={lang}>
        <SermonReader key={lang} lang={lang} content={b.content} summary={b.summary} passage={passage} title={b.title} />
      </div>
    </>
  );
}
