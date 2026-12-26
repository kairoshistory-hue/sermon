import Link from "next/link";
import T from "./T";
import Icon from "./Icon";
import { cleanPreacher } from "@/lib/preachers";
import { seriesEn, passageEn, preacherEn, dateEn } from "@/lib/i18n";
import type { sermonItems } from "@/lib/sermonIndex";

// 가장 최근 설교를 크게 보여 주는 남색 카드. 배경의 가는 원은 '온누리(온 세상)'로 퍼져 가는 말씀을 뜻합니다.
export default function LatestCard({ s }: { s: ReturnType<typeof sermonItems>[number] }) {
  const [y, m, d] = s.date.split("-").map(Number);
  const who = s.preacher ? `${cleanPreacher(s.preacher)} 목사` : "";
  return (
    <Link href={`/sermons/${s.slug}`} className="lcard">
      <svg className="rings" viewBox="0 0 300 300" fill="none" stroke="currentColor" aria-hidden="true">
        {[34, 62, 90, 118, 146].map((r, i) => <circle key={r} cx="150" cy="150" r={r} strokeWidth="1" opacity={0.42 - i * 0.075} />)}
      </svg>
      <span className="lc-s"><T ko={s.series} en={seriesEn(s.series)} /></span>
      <strong><T ko={s.title} en={s.titleEn} /></strong>
      <span className="lc-p"><T ko={s.passage} en={passageEn(s.passage)} /></span>
      <span className="lc-f">
        <span><T ko={[who, `${y}년 ${m}월 ${d}일`].filter(Boolean).join(" · ")} en={[preacherEn(s.preacher), dateEn(s.date)].filter(Boolean).join(" · ")} /></span>
        <span className="lc-go"><Icon name="chevron" /></span>
      </span>
    </Link>
  );
}
