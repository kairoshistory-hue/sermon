import ReactMarkdown from "react-markdown";
import Link from "next/link";
import T from "./T";
import QtTools from "./QtTools";
import { Qt, qtDateLabel, youtubeId } from "@/lib/qt";

export default function QtView({ qt, prev, next }: { qt: Qt; prev?: string; next?: string }) {
  const vid = youtubeId(qt.youtube);
  return (
    <article className="paper qt">
      <header className="hero">
        <div className="hero-top"><span className="eyebrow">☀️ <T ko="오늘의 큐티" en="Daily QT" /> · {qtDateLabel(qt.date)}</span></div>
        <h1>{qt.title}</h1>
        <QtTools passage={qt.passage} reading={qt.reading} date={qt.date} link={qt.link} />
        {qt.hymn && <p className="meta">🎵 <T ko="오늘의 찬송" en="Hymn" /> · {qt.hymn}</p>}
      </header>
      {vid && (
        <section className="qt-video">
          <p className="eyebrow">▶ <T ko="영상 큐티" en="Video QT" />{qt.speaker ? ` · ${qt.speaker}` : ""}</p>
          <div className="qt-frame"><iframe src={`https://www.youtube-nocookie.com/embed/${vid}`} title="영상 큐티" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /></div>
          <a className="yt" href={qt.youtube} target="_blank" rel="noreferrer">▶ <T ko="유튜브에서 보기" en="Open in YouTube" /></a>
        </section>
      )}
      <div className="qt-body"><ReactMarkdown>{qt.content}</ReactMarkdown></div>
      {qt.source && <p className="muted small qt-src">{qt.source}</p>}
      <nav className="qt-nav">
        {prev ? <Link href={`/qt/${prev}`}>‹ {prev.replace(/-/g, ".")}</Link> : <span />}
        <Link href="/qt"><T ko="목록" en="All" /></Link>
        {next ? <Link href={`/qt/${next}`}>{next.replace(/-/g, ".")} ›</Link> : <span />}
      </nav>
    </article>
  );
}
