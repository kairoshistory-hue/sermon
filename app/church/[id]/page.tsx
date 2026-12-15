import T from "@/components/T";
import { churchEn, sermonsEn } from "@/lib/i18n";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CHURCHES } from "@/lib/churches";
import { sermonItems } from "@/lib/sermonIndex";
import ChurchBody from "@/components/ChurchBody";
import OfflineAll from "@/components/OfflineAll";

export function generateStaticParams() { return CHURCHES.map((c) => ({ id: c.id })); }

export default function ChurchPage({ params }: { params: { id: string } }) {
  const church = CHURCHES.find((c) => c.id === params.id);
  if (!church) notFound();
  const list = sermonItems().filter((s) => s.church === church.id);
  return (
    <>
      <Link href="/" className="back">← <T ko="홈" en="Home" /></Link>
      <div className="churchhead"><span className="logo-tile sm"><img src="/onnuri-logo.png" alt="" /></span></div>
      <h2 className="pagehead"><T ko={church.name} en={churchEn(church.id, church.name)} /> <span className="muted small"><T ko={`${list.length}편`} en={sermonsEn(list.length)} /></span></h2>
      <ChurchBody churchId={church.id} latestExtra={<OfflineAll items={list.map((x) => ({ slug: x.slug, passage: x.passage }))} />} />
    </>
  );
}
