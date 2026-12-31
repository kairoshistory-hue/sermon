import Icon from "@/components/Icon";
import Link from "next/link";
import T from "@/components/T";
import QtView from "@/components/QtView";
import QtCalendar from "@/components/QtCalendar";
import QtBooks from "@/components/QtBooks";
import { getQtBooks, getAllQt, qtDateLabel, qtRefs } from "@/lib/qt";

export const metadata = { title: "큐티 · Yongin Onnuri Church Sermon" };

export default function QtHome() {
  const all = getAllQt();
  if (all.length === 0) return <><h2 className="pagehead"><T ko="큐티" en="Daily QT" /></h2><p className="muted"><T ko="아직 올라온 큐티가 없습니다." en="No QT yet." /></p></>;
  const [today, ...rest] = all;
  return (
    <>
      <p className="qt-alarm-link"><Link href="/qt/alarm"><Icon name="alarm" /> <T ko="큐티 알람" en="QT alarm" /></Link></p>
      {/* 1) 달력 → 2) 책별로 이어 읽기 → 3) 오늘의 큐티 (지난 큐티 목록은 달력으로 대신) */}
      <QtCalendar days={all.map((q) => ({ date: q.date, title: q.title, passage: q.passage, label: qtDateLabel(q.date), refs: qtRefs(q) }))} />
      <QtBooks books={getQtBooks().map((g) => ({ code: g.code, book: g.book, from: g.from, to: g.to, days: g.days.map((q) => ({ date: q.date, passage: q.passage })) }))} />
      <QtView qt={today} prev={rest[0]?.date} />
    </>
  );
}
