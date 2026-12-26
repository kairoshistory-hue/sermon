import Link from "next/link";
import T from "./T";
import Icon, { type IconName } from "./Icon";
import { seriesEn, sermonsEn, shortDateEn } from "@/lib/i18n";

// 폴더 이름에 맞는 아이콘 (성탄 = 별, 강해 = 펼친 성경, 특별·집회 = 불꽃, 그 밖 = 폴더)
const iconOf = (n: string): IconName => (/성탄/.test(n) ? "star" : /강해/.test(n) ? "book" : /특별|집회/.test(n) ? "flame" : "folder");

// 시리즈 폴더 한 줄: 작은 폴더 아이콘 · 이름 · 최근 날짜 · 편수
export default function SeriesFolder({ href, name, count, latest }: { href: string; name: string; count: number; latest?: string }) {
  return (
    <Link href={href} className="frow">
      <span className="fic"><Icon name={iconOf(name)} /></span>
      <span className="fname">
        <strong><T ko={name} en={seriesEn(name)} /></strong>
        {latest && <small><T ko={`최근 ${Number(latest.slice(5, 7))}월 ${Number(latest.slice(8, 10))}일`} en={`Latest ${shortDateEn(latest)}`} /></small>}
      </span>
      <span className="fcount"><T ko={`${count}편`} en={sermonsEn(count)} /></span>
      <Icon name="chevron" />
    </Link>
  );
}
