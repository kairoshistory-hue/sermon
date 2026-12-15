import T from "./T";
import { seriesEn } from "@/lib/i18n";
import Link from "next/link";

type S = { slug: string; title: string; titleEn?: string; series?: string } | undefined;

export default function SermonNav({ prev, next, compact }: { prev: S; next: S; compact?: boolean }) {
  if (!prev && !next) return null;
  if (compact)
    return (
      <div className="navchips">
        {prev ? <Link href={`/sermons/${prev.slug}`}>‹ <T ko="전편" en="Previous" /></Link> : <span className="off">‹ <T ko="전편" en="Previous" /></span>}
        {next ? <Link href={`/sermons/${next.slug}`}><T ko="다음 편" en="Next" /> ›</Link> : <span className="off"><T ko="다음 편" en="Next" /> ›</span>}
      </div>
    );
  return (
    <nav className="sernav">
      {prev ? (
        <Link href={`/sermons/${prev.slug}`} className="prev">
          <span className="dir">← <T ko="전편 설교 읽기" en="Previous sermon" /></span>
          <strong><T ko={prev.title} en={prev.titleEn} /></strong>
          <span className="muted small"><T ko={prev.series} en={seriesEn(prev.series)} /></span>
        </Link>
      ) : <span className="prev off" />}
      {next ? (
        <Link href={`/sermons/${next.slug}`} className="next">
          <span className="dir"><T ko="다음 편 설교 읽기" en="Next sermon" /> →</span>
          <strong><T ko={next.title} en={next.titleEn} /></strong>
          <span className="muted small"><T ko={next.series} en={seriesEn(next.series)} /></span>
        </Link>
      ) : <span className="next off" />}
    </nav>
  );
}
