"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Icon from "./Icon";
import { useLang } from "@/lib/lang";
import { bookNameEn } from "@/lib/i18n";
import { loadQtSpot } from "@/lib/qtSpot";

type G = { code: number; book: string; from: number; to: number; days: { date: string; passage: string }[] };
const SHOW = 3;

// 큐티 첫 화면: 책별로 이어 읽기
export default function QtBooks({ books }: { books: G[] }) {
  const E = useLang() === "en";
  const [at, setAt] = useState<Record<number, string>>({});
  const [all, setAll] = useState(false);
  useEffect(() => {
    const o: Record<number, string> = {};
    books.forEach((g) => { const s = loadQtSpot(g.code), i = g.days.findIndex((d) => d.date === s?.date); if (s && (i > 0 || (i === 0 && s.i > 0))) o[g.code] = g.days[i].passage.split(" ").slice(1).join(" "); });
    setAt(o);
  }, [books]);
  if (!books.length) return null;
  return (
    <section className="qbooks">
      <h3>{E ? "Read by book" : "책별로 이어 읽기"}</h3>
      {(all ? books : books.slice(0, SHOW)).map((g) => {
        const range = g.from === g.to ? `${g.from}` : `${g.from}–${g.to}`;
        return (
          <div key={g.code} className="qbook">
            <Link className="qbook-t" href={`/qt/book/${g.code}?front=1`} prefetch={false}><b>{E ? bookNameEn(g.book) : g.book}</b> <small>{E ? `ch. ${range} · ${g.days.length} days` : `${range}${g.code === 19 ? "편" : "장"} · ${g.days.length}일치`}{at[g.code] && <i>{E ? `Continue at ${at[g.code]}` : `읽던 곳 ${at[g.code]}`}</i>}<i>{E ? "Contents" : "목차 보기"} ›</i></small></Link>
            <Link href={`/qt/book/${g.code}?view=scroll`} prefetch={false}>{E ? "Scroll" : "스크롤"}</Link>
            <Link href={`/qt/book/${g.code}?view=book`} prefetch={false}><Icon name="book" /> {E ? "Book" : "책"}</Link>
          </div>
        );
      })}
      {!all && books.length > SHOW && <button className="vbox-more" onClick={() => setAll(true)}>{E ? `Show all ${books.length} books` : `${books.length}권 모두 보기`}</button>}
    </section>
  );
}
