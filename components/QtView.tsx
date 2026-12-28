import Icon from "@/components/Icon";
import ReactMarkdown from "react-markdown";
import Link from "next/link";
import T from "./T";
import QtTools from "./QtTools";
import VerseBox from "./VerseBox";
import { Qt, qtDateLabel, youtubeId } from "@/lib/qt";

// ```bible 블록은 성경 구절 상자로 바꿔 보여 줍니다.
const mdParts = {
  pre({ children }: any) {
    const c = Array.isArray(children) ? children[0] : children;
    if (c?.props?.className === "language-bible") return <VerseBox passage={String(c.props.children).trim()} />;
    return <pre>{children}</pre>;
  },
};

export default function QtView({ qt, prev, next }: { qt: Qt; prev?: string; next?: string }) {
  const vid = youtubeId(qt.youtube);
  return (
    <article className="paper qt">
      <header className="hero">
        <div className="hero-top"><span className="eyebrow"><T ko="오늘의 큐티" en="Daily QT" /> · {qtDateLabel(qt.date)}</span></div>
        <h1>{qt.title}</h1>
        <QtTools passage={qt.passage} reading={qt.reading} date={qt.date} link={qt.link} />
        {qt.hymn && <p className="meta"><T ko="오늘의 찬송" en="Hymn" /> · {qt.hymn}</p>}
      </header>
      {vid && (
        <section className="qt-video">
          <p className="eyebrow"><T ko="영상 큐티" en="Video QT" />{qt.speaker ? ` · ${qt.speaker}` : ""}</p>
          <div className="qt-frame"><iframe src={`https://www.youtube-nocookie.com/embed/${vid}`} title="영상 큐티" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /></div>
          <a className="yt" href={qt.youtube} target="_blank" rel="noreferrer"><Icon name="play" /> <T ko="유튜브에서 보기" en="Open in YouTube" /></a>
        </section>
      )}
      <div className="qt-body"><ReactMarkdown components={mdParts}>{qt.content}</ReactMarkdown></div>
      {qt.source && <p className="muted small qt-src">{qt.source}</p>}
      <nav className="qt-nav">
        {prev ? <Link href={`/qt/${prev}`}>‹ {prev.replace(/-/g, ".")}</Link> : <span />}
        <a href={`/qt#cal-${qt.date.slice(0, 7)}`}><T ko="달력" en="Calendar" /></a>
        {next ? <Link href={`/qt/${next}`}>{next.replace(/-/g, ".")} ›</Link> : <span />}
      </nav>
    </article>
  );
}
