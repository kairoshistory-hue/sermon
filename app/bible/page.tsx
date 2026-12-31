import T from "@/components/T";
import PlanCard from "@/components/PlanCard";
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
  // 성경별 설교: 설교가 있는 책만 누를 수 있음
  const grid = (from: number, to: number) => (
    <div className="books">
      {BOOKS.slice(from, to).map((name, i) => {
        const code = from + i + 1, n = counts.get(code) ?? 0;
        const inner = (<><b><T ko={ABBR[code - 1]} en={ABBR_EN[code - 1]} /></b><span><T ko={name} en={passageEn(name + " x").replace(/ x$/, "")} /></span>{n > 0 && <i>{n}</i>}</>);
        return n > 0
          ? <Link key={code} href={`/bible/${code}#sermons`} className="book has">{inner}</Link>
          : <div key={code} className="book">{inner}</div>;
      })}
    </div>
  );
  // 좁은 칸에 맞춰 긴 이름만 줄여 적습니다.
  const SHORT: Record<string, string> = { 예레미야애가: "애가", 데살로니가전서: "데살전서", 데살로니가후서: "데살후서" };
  const half = (from: number, to: number) => (
    <div className="tbooks">
      {BOOKS.slice(from, to).map((name, i) => {
        const code = from + i + 1;
        return <Link key={code} href={`/bible/${code}#intro`} prefetch={false} aria-label={name}><b><T ko={ABBR[code - 1]} en={ABBR_EN[code - 1]} /></b><span className="l-ko">{SHORT[name] ?? name}</span></Link>;
      })}
    </div>
  );
  const both = () => (
    <>
      <h3 className="testament"><T ko="구약" en="Old Testament" /></h3>{grid(0, OT_COUNT)}
      <h3 className="testament"><T ko="신약" en="New Testament" /></h3>{grid(OT_COUNT, 66)}
    </>
  );
  return (
    <BibleTabs
      marks={<MarksList />}
      sermons={<>
        <p className="muted small"><T ko="색이 있는 책을 누르면 그 책의 설교를 볼 수 있습니다. 숫자는 설교 수입니다." en="Tap a highlighted book to see its sermons. The number shows how many." /></p>
        {both()}
      </>}
      intro={<>
        <PlanCard />
        {/* 가운데 선을 기준으로 왼쪽 구약, 오른쪽 신약 */}
        <div className="twocol">
          <section><h3><T ko="구약" en="Old Testament" /> <small>{OT_COUNT}</small></h3>{half(0, OT_COUNT)}</section>
          <section><h3><T ko="신약" en="New Testament" /> <small>{66 - OT_COUNT}</small></h3>{half(OT_COUNT, 66)}</section>
        </div>
        <p className="muted small"><T ko="책을 누르면 성경 본문과 소개, 영상을 볼 수 있습니다." en="Tap a book to read it, with an introduction and video." /></p>
      </>}
    />
  );
}
