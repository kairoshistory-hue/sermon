import { notFound } from "next/navigation";
import WholeBook from "@/components/WholeBook";
import { BOOKS } from "@/lib/bible";
import { bookNameEn } from "@/lib/i18n";
import { bookInfoByCode } from "@/lib/bookInfo";

// 성경 한 권을 처음부터 끝까지 이어 읽기 (스크롤 / 책)
export function generateStaticParams() { return BOOKS.map((_, i) => ({ book: String(i + 1) })); }

export default function ReadPage({ params }: { params: { book: string } }) {
  const code = Number(params.book), info = code >= 1 && code <= 66 ? bookInfoByCode(code) : null;
  if (!info) notFound();
  const nx = code < 66 ? { code: code + 1, ko: BOOKS[code], en: bookNameEn(BOOKS[code]) } : null;
  return <WholeBook key={code} code={code} book={info.book} unit={info.unit} notes={info.notes} theme={info.intro.theme} nextBook={nx} />;
}
