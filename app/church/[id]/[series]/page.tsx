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
  const list = sermonItems().filter((s) => s.church === church.id && seriesName(s.series) === name).sort((a, b) => (a.date < b.date ? -1 : 1));
  if (list.length === 0) notFound();
  return (
    <>
      <Link href={`/church/${church.id}`} className="back">← <T ko={church.name} en={churchEn(church.id, church.name)} /></Link>
      <h2 className="pagehead">📂 <T ko={name} en={seriesEn(name)} /> <span className="muted small"><T ko={`${list.length}편 · 1회부터`} en={`${sermonsEn(list.length)} · from part 1`} /></span></h2>
      <Link href={`/church/${church.id}/${params.series}/book`} className="bookbtn"><span>📖</span><span><b><T ko="책으로 보기" en="Read as a book" /></b><small><T ko={`목차와 페이지로 ${list.length}편을 이어서 읽습니다`} en={`Read all ${list.length} sermons in order, with contents and pages`} /></small></span></Link>
      <Link href={`/church/${church.id}/${params.series}/pdf`} className="bookbtn pdfbtn"><span>📄</span><span><b><T ko="PDF 설교집 만들기" en="Make a PDF sermon book" /></b><small><T ko={`${list.length}편을 표지·목차가 있는 PDF로 저장해 나눌 수 있습니다`} en={`Save all ${list.length} sermons as a PDF with a cover and contents to share`} /></small></span></Link>
      <SermonList sermons={list} />
    </>
  );
}
