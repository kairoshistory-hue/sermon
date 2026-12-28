"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Icon from "./Icon";
import T from "./T";
import { ABBR, BOOKS } from "@/lib/bible";

export type QtDay = { date: string; title: string; passage: string; label: string };

const KO = ["일", "월", "화", "수", "목", "금", "토"];
const EN = ["S", "M", "T", "W", "T", "F", "S"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// "2026-12" 에서 n달 뒤(앞)
function addMonth(ym: string, n: number) {
  const [y, m] = ym.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
}
// "데살로니가전서 1:2-10" → ["살전", "1:2-10"]  (네 글자까지는 책 이름 그대로)
function shortRef(passage: string): [string, string] {
  const [book, ...rest] = passage.trim().split(/\s+/);
  const i = BOOKS.indexOf(book);
  return [book.length > 4 && i >= 0 ? ABBR[i] : book, rest.join(" ")];
}

// 큐티 달력: 날짜 칸에 성경 본문을 보여 주고, 누르면 그날 큐티로 갑니다.
export default function QtCalendar({ days }: { days: QtDay[] }) {
  const last = days[0].date.slice(0, 7);
  const first = days[days.length - 1].date.slice(0, 7);
  const [ym, setYm] = useState(last);
  const [today, setToday] = useState("");
  useEffect(() => {
    setToday(new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" }));
    // 지난 큐티에서 '달력'을 누르면(#cal-2026-12) 그 달을 펼칩니다.
    const jump = () => {
      const m = location.hash.match(/^#cal-(\d{4}-\d{2})$/);
      if (!m) return;
      if (m[1] >= first && m[1] <= last) setYm(m[1]);
      document.getElementById("calendar")?.scrollIntoView();
    };
    jump();
    window.addEventListener("hashchange", jump);
    return () => window.removeEventListener("hashchange", jump);
  }, [first, last]);

  const [y, m] = ym.split("-").map(Number);
  const lead = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const total = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const month = days.filter((d) => d.date.startsWith(ym));
  const byDate = new Map(month.map((d) => [d.date, d]));

  return (
    <section id="calendar" className="qcal">
      <div className="qcal-head">
        <button onClick={() => setYm(addMonth(ym, -1))} disabled={ym <= first} aria-label="이전 달"><Icon name="chevron" /></button>
        <h3 aria-live="polite"><T ko={`${y}년 ${m}월`} en={`${MONTHS[m - 1]} ${y}`} /></h3>
        <button onClick={() => setYm(addMonth(ym, 1))} disabled={ym >= last} aria-label="다음 달"><Icon name="chevron" /></button>
      </div>
      <div className="qcal-grid qcal-week" aria-hidden="true">{KO.map((d, i) => <span key={d}><T ko={d} en={EN[i]} /></span>)}</div>
      <div className="qcal-grid">
        {Array.from({ length: lead }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length: total }, (_, i) => {
          const date = `${ym}-${String(i + 1).padStart(2, "0")}`;
          const q = byDate.get(date);
          const cls = `qday${date === today ? " today" : ""}`;
          if (!q) return <span key={date} className={cls}><b>{i + 1}</b></span>;
          const [book, ref] = shortRef(q.passage);
          const cut = ref.indexOf("-") + 1;
          return (
            <Link key={date} href={`/qt/${date}`} prefetch={false} className={`${cls} has`} aria-label={`${q.label} ${q.passage} ${q.title}`}>
              <b>{i + 1}</b><span>{book}</span><span>{ref.slice(0, cut)}<wbr />{ref.slice(cut)}</span>
            </Link>
          );
        })}
      </div>
      <div className="cards">
        {month.map((q) => (
          <Link key={q.date} href={`/qt/${q.date}`} prefetch={false} className="card">
            <span className="eyebrow">{q.label}</span>
            <strong>{q.title}</strong>
            <span className="ref">{q.passage}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
