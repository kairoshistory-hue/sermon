import Icon from "@/components/Icon";
import Link from "next/link";
import T from "@/components/T";
import QtView from "@/components/QtView";
import { getAllQt, qtDateLabel } from "@/lib/qt";

export const metadata = { title: "큐티 · Yongin Onnuri Church Sermon" };

export default function QtHome() {
  const all = getAllQt();
  if (all.length === 0) return <><h2 className="pagehead"><T ko="큐티" en="Daily QT" /></h2><p className="muted"><T ko="아직 올라온 큐티가 없습니다." en="No QT yet." /></p></>;
  const [today, ...rest] = all;
  return (
    <>
      <p className="qt-alarm-link"><Link href="/qt/alarm"><Icon name="alarm" /> <T ko="큐티 알람" en="QT alarm" /></Link></p>
      <QtView qt={today} prev={rest[0]?.date} />
      {rest.length > 0 && (
        <>
          <h3 className="testament"><T ko="지난 큐티" en="Earlier" /></h3>
          <div className="cards">
            {rest.map((q) => (
              <Link key={q.date} href={`/qt/${q.date}`} className="card">
                <span className="eyebrow">{qtDateLabel(q.date)}</span>
                <strong>{q.title}</strong>
                <span className="ref">{q.passage}</span>
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  );
}
