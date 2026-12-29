import Icon from "@/components/Icon";
import { notFound } from "next/navigation";
import { getAllSermons, readSermon, readSummary, readEnglish } from "@/lib/sermons";
import { churchOf } from "@/lib/churches";
import { cleanPreacher } from "@/lib/preachers";
import { seriesName, seriesSlug } from "@/lib/series";
import Link from "next/link";
import SermonNav from "@/components/SermonNav";
import PassageButton from "@/components/PassageButton";
import SermonLang from "@/components/SermonLang";
import LangSwitch from "@/components/LangSwitch";
import OfflineChip from "@/components/OfflineChip";
import EditSermon from "@/components/EditSermon";
import T from "@/components/T";
import BookIntro from "@/components/BookIntro";
import { bookInfoFor } from "@/lib/bookInfo";
import { seriesEn, preacherEn, churchEn, serviceEn, dateEn } from "@/lib/i18n";

export function generateStaticParams() { return getAllSermons().map((s) => ({ slug: s.slug })); }

export default function SermonPage({ params }: { params: { slug: string } }) {
  let s;
  try { s = readSermon(params.slug); } catch { notFound(); }
  const mine = getAllSermons().filter((x) => x.church === s.church && seriesName(x.series) === seriesName(s.series)).sort((a, b) => (a.date === b.date ? (a.slug < b.slug ? -1 : 1) : a.date < b.date ? -1 : 1));
  const i = mine.findIndex((x) => x.slug === s.slug);
  const prev = i > 0 ? mine[i - 1] : undefined;
  const next = i >= 0 && i < mine.length - 1 ? mine[i + 1] : undefined;
  const church = churchOf(s.preacher, s.church);
  const metaKo = [church?.name, s.preacher ? `${cleanPreacher(s.preacher)} 목사` : "", s.service, s.date].filter(Boolean).join(" · ");
  const metaEn = [churchEn(church?.id, church?.name), preacherEn(s.preacher), serviceEn(s.service), dateEn(s.date)].filter(Boolean).join(" · ");
  const eyebrow = <><T ko={s.series} en={seriesEn(s.series)} /></>;
  return (
    <article className="paper">
      <header className="hero">
        {/* 1줄: 시리즈 · 오프라인 저장 ··· 한글/English */}
        <div className="hero-top">
          {s.series && (s.church && seriesName(s.series) ? <Link href={`/church/${s.church}/${seriesSlug(seriesName(s.series))}`} className="eyebrow">{eyebrow}</Link> : <span className="eyebrow">{eyebrow}</span>)}
          <OfflineChip slug={s.slug} passage={s.passage} />
          <LangSwitch place="hero" />
        </div>
        <h1><T ko={s.title} en={s.titleEn} /></h1>
        {/* 2줄: 본문 구절 · 유튜브 · PDF */}
        <div className="hero-row">
          {s.passage && <PassageButton passage={s.passage} />}
          {s.youtube && <a className="yt" href={s.youtube} target="_blank" rel="noreferrer"><Icon name="play" /> <T ko="유튜브" en="YouTube" /></a>}
          <Link className="yt" href={`/sermons/${s.slug}/pdf`}><Icon name="file" /> <T ko="PDF 카톡 보내기" en="Share PDF" /></Link>
        </div>
        <BookIntro info={bookInfoFor(s.passage)} />
        <p className="meta"><T ko={metaKo} en={metaEn} /></p>
        <SermonNav prev={prev} next={next} compact />
      </header>
      <SermonLang ko={{ title: s.title, content: s.content, summary: readSummary(s.slug) }} en={readEnglish(s.slug)} passage={s.passage} />
      <SermonNav prev={prev} next={next} />
      <EditSermon slug={s.slug} content={s.content} summary={readSummary(s.slug)} />
    </article>
  );
}
