import T from "@/components/T";
import { passageEn } from "@/lib/i18n";
import Link from "next/link";
import { BOOKS, ABBR, OT_COUNT } from "@/lib/bible";
import { sermonItems } from "@/lib/sermonIndex";
const ABBR_EN = "Gen Ex Lev Num Deut Josh Judg Ruth 1Sa 2Sa 1Ki 2Ki 1Ch 2Ch Ezra Neh Est Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jon Mic Nah Hab Zeph Hag Zech Mal Mt Mk Lk Jn Acts Rom 1Co 2Co Gal Eph Phil Col 1Th 2Th 1Ti 2Ti Titus Phlm Heb Jas 1Pe 2Pe 1Jn 2Jn 3Jn Jude Rev".split(" ");

export const metadata = { title: "성경별 설교 · Yongin Onnuri Church Sermon" };

export default function BiblePage() {
  const counts = new Map<number, number>();
  for (const s of sermonItems()) if (s.book) counts.set(s.book, (counts.get(s.book) ?? 0) + 1);
  const grid = (from: number, to: number) => (
    <div className="books">
      {BOOKS.slice(from, to).map((name, i) => {
        const code = from + i + 1, n = counts.get(code) ?? 0;
        const inner = (<><b><T ko={ABBR[code - 1]} en={ABBR_EN[code - 1]} /></b><span><T ko={name} en={passageEn(name + " x").replace(/ x$/, "")} /></span>{n > 0 && <i>{n}</i>}</>);
        return n > 0
          ? <Link key={code} href={`/bible/${code}`} className="book has">{inner}</Link>
          : <div key={code} className="book">{inner}</div>;
      })}
    </div>
  );
  return (
    <>
      <h2 className="pagehead"><T ko="성경별 설교" en="Sermons by Book" /></h2>
      <p className="muted small"><T ko="색이 있는 책을 누르면 그 책의 설교를 볼 수 있습니다. 숫자는 설교 수입니다." en="Tap a highlighted book to see its sermons. The number shows how many." /></p>
      <h3 className="testament"><T ko="구약" en="Old Testament" /></h3>{grid(0, OT_COUNT)}
      <h3 className="testament"><T ko="신약" en="New Testament" /></h3>{grid(OT_COUNT, 66)}
    </>
  );
}
