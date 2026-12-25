import Icon from "@/components/Icon";
import T from "@/components/T";
import { churchEn, seriesEn, sermonsEn } from "@/lib/i18n";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CHURCHES } from "@/lib/churches";
import { sermonItems } from "@/lib/sermonIndex";
import { fromSlug, seriesName, seriesSlug } from "@/lib/series";
import SermonList from "@/components/SermonList";

export function generateStaticParams() {
  const out: { id: string; series: string }[] = [];
  for (const c of CHURCHES) {
    const names = new Set(sermonItems().filter((s) => s.church === c.id).map((s) => seriesName(s.series)).filter(Boolean));
    names.forEach((n) => out.push({ id: c.id, series: seriesSlug(n) }));
  }
  return out;
}

export default function SeriesPage({ params }: { params: { id: string; series: string } }) {
  const church = CHURCHES.find((c) => c.id === params.id);
  const name = fromSlug(params.series);
  if (!church) notFound();
  const list = sermonItems().filter((s) => s.church === church.id && seriesName(s.series) === name).sort((a, b) => (a.date === b.date ? (a.slug < b.slug ? -1 : 1) : a.date < b.date ? -1 : 1));
  if (list.length === 0) notFound();
  return (
    <>
      <Link href={church.id === "yongin" ? "/" : `/church/${church.id}`} className="back">← {church.id === "yongin" ? <T ko="홈" en="Home" /> : <T ko={church.name} en={churchEn(church.id, church.name)} />}</Link>
      <h2 className="pagehead"><T ko={name} en={seriesEn(name)} /> <span className="muted small"><T ko={`${list.length}편 · 1회부터`} en={`${sermonsEn(list.length)} · from part 1`} /></span></h2>
      <div className="actchips">
        <Link href={`/church/${church.id}/${params.series}/book`} className="actchip" title="목차와 페이지로 이어서 읽기"><Icon name="book" /> <T ko="책으로 보기" en="Read as a book" /></Link>
        <Link href={`/church/${church.id}/${params.series}/pdf`} className="actchip pdf" title="표지·목차가 있는 PDF로 저장·카톡 보내기"><Icon name="file" /> <T ko="설교전체 PDF 만들기" en="PDF of all sermons" /></Link>
      </div>
      <SermonList sermons={list} />
    </>
  );
}
