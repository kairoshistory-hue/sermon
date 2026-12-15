import Link from "next/link";
import { churchOf } from "@/lib/churches";
import { cleanPreacher } from "@/lib/preachers";
import T from "./T";
import { seriesEn, passageEn, preacherEn, churchEn, dateEn } from "@/lib/i18n";

type Item = { slug: string; title: string; titleEn?: string; series?: string; passage?: string; preacher?: string; church?: string; date: string };

export default function SermonList({ sermons, showChurch }: { sermons: Item[]; showChurch?: boolean }) {
  if (sermons.length === 0) return <p className="muted"><T ko="아직 올라온 설교가 없습니다." en="No sermons yet." /></p>;
  return (
    <div className="cards">
      {sermons.map((s) => {
        const c = churchOf(s.preacher, s.church);
        const who = s.preacher ? `${cleanPreacher(s.preacher)} 목사` : "";
        return (
          <Link key={s.slug} href={`/sermons/${s.slug}`} className="card">
            <span className="eyebrow"><T ko={s.series} en={seriesEn(s.series)} /></span>
            <strong><T ko={s.title} en={s.titleEn} /></strong>
            <span className="ref"><T ko={s.passage} en={passageEn(s.passage)} /></span>
            <span className="muted small"><T
              ko={[s.date, showChurch && c?.name, who].filter(Boolean).join(" · ")}
              en={[dateEn(s.date), showChurch && churchEn(c?.id, c?.name), preacherEn(s.preacher)].filter(Boolean).join(" · ")} /></span>
          </Link>
        );
      })}
    </div>
  );
}
