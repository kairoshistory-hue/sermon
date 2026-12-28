import Icon from "@/components/Icon";
import Link from "next/link";
import T from "@/components/T";
import QtView from "@/components/QtView";
import QtCalendar from "@/components/QtCalendar";
import { getAllQt, qtDateLabel } from "@/lib/qt";

export const metadata = { title: "큐티 · Yongin Onnuri Church Sermon" };

export default function QtHome() {
  const all = getAllQt();
  if (all.length === 0) return <><h2 className="pagehead"><T ko="큐티" en="Daily QT" /></h2><p className="muted"><T ko="아직 올라온 큐티가 없습니다." en="No QT yet." /></p></>;
  const [today, ...rest] = all;
  return (
    <>
      <p className="qt-alarm-link"><a href="#calendar"><Icon name="calendar" /> <T ko="큐티 달력" en="QT calendar" /></a><Link href="/qt/alarm"><Icon name="alarm" /> <T ko="큐티 알람" en="QT alarm" /></Link></p>
      <QtView qt={today} prev={rest[0]?.date} />
      <QtCalendar days={all.map((q) => ({ date: q.date, title: q.title, passage: q.passage, label: qtDateLabel(q.date) }))} />
    </>
  );
}
