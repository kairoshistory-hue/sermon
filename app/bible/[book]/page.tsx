import T from "@/components/T";
import { passageEn, sermonsEn } from "@/lib/i18n";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BOOKS } from "@/lib/bible";
import { sermonItems } from "@/lib/sermonIndex";
import { bookInfoByCode } from "@/lib/bookInfo";
import ReadAll from "@/components/ReadAll";
import SermonList from "@/components/SermonList";
import { BookIntroBody } from "@/components/BookIntro";

export function generateStaticParams() { return BOOKS.map((_, i) => ({ book: String(i + 1) })); }

export default function BookPage({ params }: { params: { book: string } }) {
  const code = Number(params.book);
  if (!(code >= 1 && code <= 66)) notFound();
  const chapter = (p?: string) => Number(p?.match(/(\d+)\s*:/)?.[1] ?? 999);
  const list = sermonItems().filter((s) => s.book === code).sort((a, b) => chapter(a.passage) - chapter(b.passage) || (a.date < b.date ? -1 : 1));
  const info = bookInfoByCode(code);
  const en = passageEn(BOOKS[code - 1] + " x").replace(/ x$/, "");
  const prev = code > 1 ? code - 1 : null, next = code < 66 ? code + 1 : null;
  return (
    <>
      <Link href="/bible" className="back">← <T ko="성경 66권" en="66 Books of the Bible" /></Link>
      <h2 className="pagehead"><T ko={BOOKS[code - 1]} en={en} /></h2>

      <h3 id="sermons" className="subhead anchor"><T ko="이 책의 설교" en="Sermons on this book" /> <span className="muted small"><T ko={`${list.length}편 · 장 순서`} en={`${sermonsEn(list.length)} · by chapter`} /></span></h3>
      {list.length ? <SermonList sermons={list} showChurch /> : <p className="muted small"><T ko="아직 이 책으로 전한 설교가 없습니다." en="No sermons on this book yet." /></p>}

      {info && (
        <section id="intro" className="anchor">
          <h3 className="subhead"><T ko={`${BOOKS[code - 1]} 읽기`} en={`Read ${en}`} /></h3>
          <ReadAll code={code} total={info.notes.length} unit={info.unit} />
          <div className="chgrid">{info.notes.map((_, i) => <Link key={i} href={`/bible/${code}/${i + 1}`} prefetch={false}>{i + 1}</Link>)}</div>
        </section>
      )}
      {info && (
        <section className="bookcard">
          <h3><T ko={`${BOOKS[code - 1]} 소개`} en={`About ${en}`} /></h3>
          <p className="l-en muted small" lang="en">This introduction is in Korean.</p>
          <BookIntroBody info={info} showNow={false} expand />
        </section>
      )}
      <nav className="bnav">
        {prev ? <Link href={`/bible/${prev}#intro`} className="prev"><span className="dir">← <T ko="앞 책" en="Previous" /></span><strong><T ko={BOOKS[prev - 1]} en={passageEn(BOOKS[prev - 1] + " x").replace(/ x$/, "")} /></strong></Link> : <span className="ghost" />}
        {next ? <Link href={`/bible/${next}#intro`} className="next"><span className="dir"><T ko="다음 책" en="Next" /> →</span><strong><T ko={BOOKS[next - 1]} en={passageEn(BOOKS[next - 1] + " x").replace(/ x$/, "")} /></strong></Link> : <span className="ghost" />}
      </nav>
    </>
  );
}
