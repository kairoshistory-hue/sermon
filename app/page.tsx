import Icon from "@/components/Icon";
import { sermonItems } from "@/lib/sermonIndex";
import OfflineAll from "@/components/OfflineAll";
import ChurchBody from "@/components/ChurchBody";
import ChurchScene from "@/components/ChurchScene";
import { CONTACT } from "@/lib/contact";
import T from "@/components/T";

// 메인 = 용인온누리교회. (서빙고는 하단 메뉴 맨 오른쪽 바로가기)
const HOME_CHURCH = "yongin";

export default function Home() {
  const mine = sermonItems().filter((s) => s.church === HOME_CHURCH);
  return (
    <>
      <ChurchScene />
      <a href="/search" className="searchbar link"><Icon name="search" /><span className="muted"><T ko="설교 찾기" en="Search sermons" /></span></a>
      <ChurchBody churchId={HOME_CHURCH} latestExtra={<OfflineAll items={mine.map((x) => ({ slug: x.slug, passage: x.passage }))} />} />
      <footer className="cinfo">
        <img src="/onnuri-logo.png" alt="Onnuri Church" height={40} />
        <address>
          <strong><T ko={CONTACT.name} en={CONTACT.nameEn} /></strong>
          <span><T ko={CONTACT.address.replace(` ${CONTACT.name}`, "")} en={CONTACT.addressEn} /></span>
          <span className="clinks">
            <a href={`tel:${CONTACT.tel}`}><Icon name="phone" /> {CONTACT.tel}</a>
            <a href={CONTACT.web} target="_blank" rel="noreferrer"><Icon name="link" /> <T ko="교회 홈페이지" en="Church website" /></a>
          </span>
        </address>
      </footer>
    </>
  );
}
