import Icon from "@/components/Icon";
import { sermonItems } from "@/lib/sermonIndex";
import OfflineAll from "@/components/OfflineAll";
import ChurchBody from "@/components/ChurchBody";
import T from "@/components/T";

// 메인 = 용인온누리교회. (서빙고는 하단 메뉴 맨 오른쪽 바로가기)
const HOME_CHURCH = "yongin";

export default function Home() {
  const mine = sermonItems().filter((s) => s.church === HOME_CHURCH);
  return (
    <>
      <section className="homehero">
        <p className="cname"><T ko="용인온누리교회" en="Yongin Onnuri Church" /></p>
        <h1><T ko="말씀을 읽고, 듣고, 묵상합니다" en="Read, listen, and meditate on the Word" /></h1>
      </section>
      <a href="/search" className="searchbar link"><Icon name="search" /><span className="muted"><T ko="설교 찾기" en="Search sermons" /></span></a>
      <ChurchBody churchId={HOME_CHURCH} latestExtra={<OfflineAll items={mine.map((x) => ({ slug: x.slug, passage: x.passage }))} />} />
    </>
  );
}
