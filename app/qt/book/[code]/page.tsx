import { notFound } from "next/navigation";
import QtBook from "@/components/QtBook";
import { getQtBooks, qtRefs } from "@/lib/qt";
import { bookInfoByCode } from "@/lib/bookInfo";

// 한 성경 책의 큐티를 날짜와 상관없이 이어 읽기 (스크롤 / 책)
export function generateStaticParams() { return getQtBooks().map((g) => ({ code: String(g.code) })); }
export const metadata = { title: "큐티 이어 읽기 · Yongin Onnuri Church Sermon" };

export default function QtBookPage({ params }: { params: { code: string } }) {
  const g = getQtBooks().find((x) => String(x.code) === params.code);
  if (!g) notFound();
  return <QtBook code={g.code} book={g.book} unit={bookInfoByCode(g.code)?.unit ?? "장"}
    days={g.days.map((q) => ({ date: q.date, title: q.title, passage: q.passage, video: !!q.youtube, content: q.content, en: q.en && { title: q.en.title, content: q.en.content }, refs: qtRefs(q) }))} />;
}
