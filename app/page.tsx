import Link from "next/link";
import { CHURCHES } from "@/lib/churches";
import { sermonItems } from "@/lib/sermonIndex";
import SermonList from "@/components/SermonList";
import OfflineAll from "@/components/OfflineAll";
import T from "@/components/T";
import { churchShortEn, sermonsEn, shortDateEn } from "@/lib/i18n";

export default function Home() {
  const all = sermonItems();
  return (
    <>
      <section className="homehero">
        <p className="kicker">Yongin Onnuri Church</p>
        <h1>Sermon</h1>
        <p><T ko="말씀을 읽고, 듣고, 묵상합니다." en="Read, listen, and meditate on the Word." /></p>
      </section>
      <a href="/search" className="searchbar link"><span>🔍</span><span className="muted"><T ko="설교 찾기" en="Search sermons" /></span></a>
      <div className="subrow">
        <h3 className="subhead"><T ko="교회 선택" en="Choose a church" /></h3>
        <OfflineAll items={all.map((x) => ({ slug: x.slug, passage: x.passage }))} />
      </div>
      <div className="churches">
        {CHURCHES.map((c) => {
          const list = all.filter((s) => s.church === c.id);
          return (
            <Link key={c.id} href={`/church/${c.id}`} className="church">
              <span className="logo-tile"><img src="/onnuri-logo.png" alt={c.name} /></span>
              <strong><T ko={c.short} en={churchShortEn(c.id, c.short)} /></strong>
              <span className="muted small"><T
                ko={`설교 ${list.length}편${list[0] ? ` · 최근 ${list[0].date.slice(5).replace("-", "/")}` : ""}`}
                en={`${sermonsEn(list.length)}${list[0] ? ` · latest ${shortDateEn(list[0].date)}` : ""}`} /></span>
            </Link>
          );
        })}
      </div>
      <h3 className="subhead"><T ko="최근 설교" en="Recent sermons" /></h3>
      <SermonList sermons={all.slice(0, 5)} showChurch />
    </>
  );
}
