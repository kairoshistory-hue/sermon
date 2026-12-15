import { notFound } from "next/navigation";
import { CHURCHES } from "@/lib/churches";
import { getAllSermons } from "@/lib/sermons";
import { fromSlug, seriesName, seriesSlug } from "@/lib/series";
import { CONTACT, SERIES_EN, CHURCH_EN, ytSearch } from "@/lib/contact";
import PrintDoc from "@/components/PrintDoc";
import { qr, toItem } from "@/lib/printItems";

export function generateStaticParams() {
  const out: { id: string; series: string }[] = [];
  for (const c of CHURCHES) {
    const names = new Set(getAllSermons().filter((s) => s.church === c.id).map((s) => seriesName(s.series)).filter(Boolean));
    names.forEach((n) => out.push({ id: c.id, series: seriesSlug(n) }));
  }
  return out;
}
export const metadata = { robots: { index: false } };

export default async function SeriesPdf({ params }: { params: { id: string; series: string } }) {
  const church = CHURCHES.find((c) => c.id === params.id);
  const name = fromSlug(params.series);
  if (!church) notFound();
  const list = getAllSermons().filter((s) => s.church === church.id && seriesName(s.series) === name).sort((a, b) => (a.date < b.date ? -1 : 1));
  if (!list.length) notFound();
  const items = list.map(toItem);
  const preachers = Array.from(new Set(items.map((i) => i.preacher).filter(Boolean))).join(", ");
  const preachersEn = Array.from(new Set(items.map((i) => i.preacherEn).filter(Boolean))).join(", ");
  const href = `/church/${church.id}/${seriesSlug(name)}`;
  const yt = CONTACT.youtube || ytSearch(`용인온누리교회 ${name}`);
  const [qrWeb, qrYt] = await Promise.all([qr(CONTACT.web), qr(yt)]);
  return (
    <PrintDoc items={items} contact={CONTACT} qrWeb={qrWeb} qrYt={qrYt} ytUrl={yt} backHref={href}
      book={{ title: name, titleEn: SERIES_EN[name], church: church.name, churchEn: CHURCH_EN[church.id], preachers, preachersEn,
        range: `${list[0].date.replace(/-/g, ".")} – ${list[list.length - 1].date.replace(/-/g, ".")}` }} />
  );
}
