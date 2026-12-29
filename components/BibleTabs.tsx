"use client";
import { useEffect, useState, type ReactNode } from "react";
import T from "./T";

// 성경 화면 위쪽 전환: [성경 읽기 | 성경별 설교]. 처음에는 성경 읽기, 보고 있는 동안만 고른 쪽을 기억합니다.
export default function BibleTabs({ sermons, intro }: { sermons: ReactNode; intro: ReactNode }) {
  const [tab, setTab] = useState<"sermon" | "intro">("intro");
  useEffect(() => { try { if (sessionStorage.getItem("bibleTab2") === "sermon") setTab("sermon"); } catch {} }, []);
  const pick = (t: "sermon" | "intro") => { setTab(t); try { sessionStorage.setItem("bibleTab2", t); } catch {} };
  return (
    <>
      <div className="btabs" role="tablist">
        <button role="tab" aria-selected={tab === "intro"} className={tab === "intro" ? "on" : ""} onClick={() => pick("intro")}><T ko="성경 읽기" en="Read the Bible" /></button>
        <button role="tab" aria-selected={tab === "sermon"} className={tab === "sermon" ? "on" : ""} onClick={() => pick("sermon")}><T ko="성경별 설교" en="Sermons by Book" /></button>
      </div>
      <div hidden={tab !== "sermon"}>{sermons}</div>
      <div hidden={tab !== "intro"}>{intro}</div>
    </>
  );
}
