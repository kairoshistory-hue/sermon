import { notFound } from "next/navigation";
import { getAllSermons, readSermon, type Sermon } from "@/lib/sermons";
import { CONTACT, SITE } from "@/lib/contact";
import { qr, toItem } from "@/lib/printItems";
import PrintDoc from "@/components/PrintDoc";

export function generateStaticParams() { return getAllSermons().map((s) => ({ slug: s.slug })); }
export const metadata = { robots: { index: false } };

export default async function SermonPdf({ params }: { params: { slug: string } }) {
  let s: Sermon;
  try { s = readSermon(params.slug); } catch { notFound(); }
  const [qrWeb, qrSelf] = await Promise.all([qr(CONTACT.web), qr(`${SITE}/sermons/${s.slug}`)]);
  return <PrintDoc items={[toItem(s)]} contact={CONTACT} qrWeb={qrWeb} qrSelf={qrSelf} backHref={`/sermons/${s.slug}`} />;
}
