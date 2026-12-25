import T from "./T";
import SermonList from "./SermonList";
import SeriesFolder from "./SeriesFolder";
import { sermonItems } from "@/lib/sermonIndex";
import { seriesName, seriesSlug } from "@/lib/series";
import type { ReactNode } from "react";

// 한 교회의 "가장 최근 설교 + 시리즈 폴더 + 기타 설교" (메인 화면과 교회 화면이 함께 씁니다)
export default function ChurchBody({ churchId, latestExtra }: { churchId: string; latestExtra?: ReactNode }) {
  const list = sermonItems().filter((s) => s.church === churchId);
  const groups = new Map<string, typeof list>();
  const loose: typeof list = [];
  for (const s of list) {
    const n = seriesName(s.series);
    if (!n) { loose.push(s); continue; }
    groups.set(n, [...(groups.get(n) ?? []), s]);
  }
  const folders = Array.from(groups.entries()).sort((a, b) => (a[1][0].date < b[1][0].date ? 1 : -1));
  return (
    <>
      {list[0] && (<>
        <div className="subrow">
          <h3 className="subhead"><T ko="가장 최근 설교" en="Latest sermon" /></h3>
          {latestExtra}
        </div>
        <div className="latest"><SermonList sermons={list.slice(0, 1)} /></div>
      </>)}
      <h3 className="subhead"><T ko="설교 폴더" en="Sermon series" /></h3>
      {folders.length === 0 && <p className="muted"><T ko="아직 시리즈가 없습니다." en="No series yet." /></p>}
      <div className="frows">
        {folders.map(([name, items]) => (
          <SeriesFolder key={name} href={`/church/${churchId}/${seriesSlug(name)}`} name={name} count={items.length} latest={items[0].date} />
        ))}
      </div>
      {loose.length > 0 && (<><h3 className="subhead"><T ko="기타 설교" en="Other sermons" /></h3><SermonList sermons={loose} /></>)}
    </>
  );
}
