import Icon from "@/components/Icon";
import ReactMarkdown from "react-markdown";
import Link from "next/link";
import T from "./T";
import QtTools from "./QtTools";
import { mdEn, mdKo } from "./qtMd";
import { Qt, qtDateLabel, qtDateLabelEn, qtBookOf, qtRefs, youtubeId } from "@/lib/qt";
import { QtDaySave } from "./QtOffline";
import BookIntro from "./BookIntro";
import { bookNameEn } from "@/lib/i18n";
import { bookInfoFor } from "@/lib/bookInfo";

export default function QtView({ qt, prev, next }: { qt: Qt; prev?: string; next?: string }) {
  const vid = youtubeId(qt.youtube);
  const bk = qtBookOf(qt.passage);
  return (
    <article className="paper qt">
      <header className="hero">
        <div className="hero-top"><span className="eyebrow"><T ko={`오늘의 큐티 · ${qtDateLabel(qt.date)}`} en={`Daily QT · ${qtDateLabelEn(qt.date)}`} /></span><QtDaySave date={qt.date} refs={qtRefs(qt)} /></div>
        <h1><T ko={qt.title} en={qt.en?.title} /></h1>
        <QtTools passage={qt.passage} reading={qt.reading} date={qt.date} link={qt.link} />
        {bk && <Link className="qb-link" href={`/qt/book/${bk.code}?d=${qt.date}`}><Icon name="book" /> <T ko={`${bk.book} 큐티 이어 읽기`} en={`Read all ${bookNameEn(bk.book)} QTs`} /> <small><T ko={`${bk.n}일치`} en={`${bk.n} days`} /></small></Link>}
        <BookIntro info={bookInfoFor(qt.passage)} />
        {qt.hymn && <p className="meta"><T ko="오늘의 찬송" en="Hymn" /> · {qt.hymn}</p>}
      </header>
      {vid && (
        <section className="qt-video">
          <p className="eyebrow"><T ko={`영상 큐티${qt.speaker ? ` · ${qt.speaker}` : ""}`} en={`Video QT${(qt.en?.speaker ?? qt.speaker) ? ` · ${qt.en?.speaker ?? qt.speaker}` : ""}`} /></p>
          <div className="qt-frame"><iframe src={`https://www.youtube-nocookie.com/embed/${vid}`} title="영상 큐티" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /></div>
          <a className="yt" href={qt.youtube} target="_blank" rel="noreferrer"><Icon name="play" /> <T ko="유튜브에서 보기" en="Open in YouTube" /></a>
        </section>
      )}
      {/* 본문: 화면 언어(한글/English)에 맞는 쪽만 보입니다 */}
      <div className="qt-body l-ko"><ReactMarkdown components={mdKo}>{qt.content}</ReactMarkdown></div>
      <div className="qt-body l-en" lang="en">
        {qt.en ? <ReactMarkdown components={mdEn}>{qt.en.content}</ReactMarkdown>
          : <><p className="en-missing">The English version of this QT is not ready yet. The Korean original is shown below.</p><ReactMarkdown components={mdKo}>{qt.content}</ReactMarkdown></>}
      </div>
      {qt.source && <p className="muted small qt-src"><T ko={qt.source} en={qt.en?.source} /></p>}
      <nav className="qt-nav">
        {prev ? <Link href={`/qt/${prev}`}>‹ {prev.replace(/-/g, ".")}</Link> : <span />}
        <a href={`/qt#cal-${qt.date.slice(0, 7)}`}><T ko="달력" en="Calendar" /></a>
        {next ? <Link href={`/qt/${next}`}>{next.replace(/-/g, ".")} ›</Link> : <span />}
      </nav>
    </article>
  );
}
