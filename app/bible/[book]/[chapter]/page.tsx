import Link from "next/link";
import { notFound } from "next/navigation";
import T from "@/components/T";
import ChapterReader from "@/components/ChapterReader";
import { BOOKS } from "@/lib/bible";
import { bookNameEn } from "@/lib/i18n";
import { bookInfoByCode } from "@/lib/bookInfo";

// 성경 한 장 읽기 (개역개정 · 우리말성경 · NIV). 처음 열 때 만들어지고 그 뒤로는 저장된 화면을 씁니다.
export const dynamicParams = true;
export function generateStaticParams() { return []; }

export default function ChapterPage({ params }: { params: { book: string; chapter: string } }) {
  const code = Number(params.book), ch = Number(params.chapter);
  const info = code >= 1 && code <= 66 ? bookInfoByCode(code) : null;
  if (!info || !Number.isInteger(ch) || ch < 1 || ch > info.notes.length) notFound();
  const book = BOOKS[code - 1], total = info.notes.length;
  const count = (c: number) => bookInfoByCode(c)!.notes.length;
  const at = (c: number, n: number) => ({ href: `/bible/${c}/${n}`, ko: `${BOOKS[c - 1]} ${n}${c === 19 ? "편" : "장"}`, en: `${bookNameEn(BOOKS[c - 1])} ${n}` });
  const prev = ch > 1 ? at(code, ch - 1) : code > 1 ? at(code - 1, count(code - 1)) : null;
  const next = ch < total ? at(code, ch + 1) : code < 66 ? at(code + 1, 1) : null;
  return (
    <>
      <Link href={`/bible/${code}#intro`} className="back">← <T ko={`${book} 소개`} en={`About ${bookNameEn(book)}`} /></Link>
      <h2 className="pagehead"><T ko={`${book} ${ch}${info.unit}`} en={`${bookNameEn(book)} ${ch}`} /> <span className="muted small">/ {total}</span></h2>
      <p className="ch-note l-ko">{info.notes[ch - 1]}</p>
      <ChapterReader key={`${code}-${ch}`} code={code} book={book} chapter={ch} total={total} unit={info.unit} prev={prev?.href} next={next?.href} />
      <nav className="bnav">
        {prev ? <Link href={prev.href}><span className="dir">← <T ko="이전" en="Previous" /></span><strong><T ko={prev.ko} en={prev.en} /></strong></Link> : <span />}
        {next ? <Link href={next.href} className="next"><span className="dir"><T ko="다음" en="Next" /> →</span><strong><T ko={next.ko} en={next.en} /></strong></Link> : <span />}
      </nav>
    </>
  );
}
