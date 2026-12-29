"use client";
import { useEffect, useState, type ReactNode } from "react";
import T from "./T";

// 성경 화면 위쪽 전환: [성경별 설교 | 성경별 소개]. 고른 쪽을 기억합니다.
export default function BibleTabs({ sermons, intro }: { sermons: ReactNode; intro: ReactNode }) {
  const [tab, setTab] = useState<"sermon" | "intro">("sermon");
  useEffect(() => { try { if (localStorage.getItem("bibleTab") === "intro") setTab("intro"); } catch {} }, []);
  const pick = (t: "sermon" | "intro") => { setTab(t); try { localStorage.setItem("bibleTab", t); } catch {} };
  return (
    <>
      <div className="btabs" role="tablist">
        <button role="tab" aria-selected={tab === "sermon"} className={tab === "sermon" ? "on" : ""} onClick={() => pick("sermon")}><T ko="성경별 설교" en="Sermons by Book" /></button>
        <button role="tab" aria-selected={tab === "intro"} className={tab === "intro" ? "on" : ""} onClick={() => pick("intro")}><T ko="성경별 소개" en="About the Books" /></button>
      </div>
      <div hidden={tab !== "sermon"}>{sermons}</div>
      <div hidden={tab !== "intro"}>{intro}</div>
    </>
  );
}
