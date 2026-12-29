import Icon from "@/components/Icon";
import ReactMarkdown from "react-markdown";
import Link from "next/link";
import T from "./T";
import QtTools from "./QtTools";
import VerseBox from "./VerseBox";
import { Qt, qtDateLabel, qtDateLabelEn, qtRefs, youtubeId } from "@/lib/qt";
import { QtDaySave } from "./QtOffline";
import BookIntro from "./BookIntro";
import { parseRelated } from "@/lib/related";
import { bookInfoFor } from "@/lib/bookInfo";

// ```bible 블록은 성경 구절 상자로 바꿔 보여 줍니다. (영어판은 NIV)
const parts = (lang: "ko" | "en") => ({
  pre({ children }: any) {
    const c = Array.isArray(children) ? children[0] : children;
    if (c?.props?.className === "language-bible") return <VerseBox passage={String(c.props.children).trim()} lang={lang} />;
    return <pre>{children}</pre>;
  },
  // "함께 읽을 말씀": 구절 · 설명 아래에 실제 성경 구절(개역개정 / 영어판은 NIV)을 붙입니다.
  li({ children }: any) {
    const c = Array.isArray(children) ? (children.length === 1 ? children[0] : null) : children;
    const r = typeof c === "string" ? parseRelated(c) : null;
    if (!r) return <li>{children}</li>;
    return (
      <li className="rel">
        <p className="rel-head"><b>{r.label}</b> {r.desc}</p>
        <VerseBox passage={r.passage} lang={lang} related />
      </li>
    );
  },
});
const mdKo = parts("ko");
const mdEn = parts("en");

export default function QtView({ qt, prev, next }: { qt: Qt; prev?: string; next?: string }) {
  const vid = youtubeId(qt.youtube);
  return (
    <article className="paper qt">
      <header className="hero">
        <div className="hero-top"><span className="eyebrow"><T ko={`오늘의 큐티 · ${qtDateLabel(qt.date)}`} en={`Daily QT · ${qtDateLabelEn(qt.date)}`} /></span><QtDaySave date={qt.date} refs={qtRefs(qt)} /></div>
        <h1><T ko={qt.title} en={qt.en?.title} /></h1>
        <QtTools passage={qt.passage} reading={qt.reading} date={qt.date} link={qt.link} />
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
