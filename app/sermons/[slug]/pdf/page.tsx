import { notFound } from "next/navigation";
import { getAllSermons, readSermon, type Sermon } from "@/lib/sermons";
import { CONTACT, ytSearch } from "@/lib/contact";
import { qr, toItem } from "@/lib/printItems";
import PrintDoc from "@/components/PrintDoc";

export function generateStaticParams() { return getAllSermons().map((s) => ({ slug: s.slug })); }
export const metadata = { robots: { index: false } };

export default async function SermonPdf({ params }: { params: { slug: string } }) {
  let s: Sermon;
  try { s = readSermon(params.slug); } catch { notFound(); }
  const yt = s.youtube || CONTACT.youtube || ytSearch(`용인온누리교회 ${s.title}`);
  const [qrWeb, qrYt] = await Promise.all([qr(CONTACT.web), qr(yt)]);
  return <PrintDoc items={[toItem(s)]} contact={CONTACT} qrWeb={qrWeb} qrYt={qrYt} ytUrl={yt} backHref={`/sermons/${s.slug}`} />;
}
