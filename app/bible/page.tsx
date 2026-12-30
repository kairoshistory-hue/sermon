import T from "@/components/T";
import MarksList from "@/components/MarksList";
import BibleTabs from "@/components/BibleTabs";
import { passageEn, ABBR_EN } from "@/lib/i18n";
import Link from "next/link";
import { BOOKS, ABBR, OT_COUNT } from "@/lib/bible";
import { sermonItems } from "@/lib/sermonIndex";

export const metadata = { title: "성경 · Yongin Onnuri Church Sermon" };

export default function BiblePage() {
  const counts = new Map<number, number>();
  for (const s of sermonItems()) if (s.book) counts.set(s.book, (counts.get(s.book) ?? 0) + 1);
  // intro=false: 설교가 있는 책만 누를 수 있음 / intro=true: 66권 모두 소개로 연결
  const grid = (from: number, to: number, intro: boolean) => (
    <div className="books">
      {BOOKS.slice(from, to).map((name, i) => {
        const code = from + i + 1, n = counts.get(code) ?? 0;
        const inner = (<><b><T ko={ABBR[code - 1]} en={ABBR_EN[code - 1]} /></b><span><T ko={name} en={passageEn(name + " x").replace(/ x$/, "")} /></span>{!intro && n > 0 && <i>{n}</i>}</>);
        return intro || n > 0
          ? <Link key={code} href={`/bible/${code}${intro ? "#intro" : "#sermons"}`} className={`book has${intro ? " info" : ""}`}>{inner}</Link>
          : <div key={code} className="book">{inner}</div>;
      })}
    </div>
  );
  const both = (intro: boolean) => (
    <>
      <h3 className="testament"><T ko="구약" en="Old Testament" /></h3>{grid(0, OT_COUNT, intro)}
      <h3 className="testament"><T ko="신약" en="New Testament" /></h3>{grid(OT_COUNT, 66, intro)}
    </>
  );
  return (
    <BibleTabs
      marks={<MarksList />}
      sermons={<>
        <p className="muted small"><T ko="색이 있는 책을 누르면 그 책의 설교를 볼 수 있습니다. 숫자는 설교 수입니다." en="Tap a highlighted book to see its sermons. The number shows how many." /></p>
        {both(false)}
      </>}
      intro={<>
        <p className="muted small"><T ko="책을 누르면 성경 본문(개역개정·우리말성경·NIV)과 책 소개, 개요 영상, 장별 요약을 볼 수 있습니다." en="Tap a book to read it (NIV and Korean versions), with an introduction, overview video, and chapter summaries in Korean." /></p>
        {both(true)}
      </>}
    />
  );
}
