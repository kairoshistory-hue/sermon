import Link from "next/link";
import T from "./T";
import { seriesEn, sermonsEn, shortDateEn } from "@/lib/i18n";

export default function SeriesFolder({ href, name, count, latest }: { href: string; name: string; count: number; latest?: string }) {
  return (
    <Link href={href} className="sfolder">
      <span className="ficon">
        <svg viewBox="0 0 140 112" aria-hidden="true">
          <defs>
            <linearGradient id="sfB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#a3cfea" /><stop offset="1" stopColor="#86bde0" /></linearGradient>
            <linearGradient id="sfF" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c4e3f5" /><stop offset=".6" stopColor="#acd7ef" /><stop offset="1" stopColor="#97cbe9" /></linearGradient>
            <linearGradient id="sfE" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" stopOpacity=".75" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" /></linearGradient>
          </defs>
          {/* 뒤판 (왼쪽 탭) */}
          <path d="M17 13a6 6 0 0 1 6-6h24c3 0 5 1 7 3l4 4.5c1.5 1.6 3 2.5 5.5 2.5H117a6 6 0 0 1 6 6V84H17z" fill="url(#sfB)" />
          {/* 속 종이 2장 */}
          <rect x="27" y="23" width="88" height="40" rx="3.5" fill="#cfe8f8" />
          <rect x="22" y="28" width="96" height="40" rx="3.5" fill="#e3f2fc" />
          {/* 앞판 (오른쪽 탭, 살짝 사다리꼴) */}
          <path d="M10 43a5 5 0 0 1 5-5h54c3 0 5-1 7-3l3.5-3.5c2-2 4-3 7-3H126a5 5 0 0 1 5 5.3l-3.6 64a6 6 0 0 1-6 5.7H19a6 6 0 0 1-6-5.6z" fill="url(#sfF)" />
          <path d="M10.6 42.6c.4-2.6 2.5-4.6 5-4.6h54c3 0 5-1 7-3l3.5-3.5c2-2 4-3 7-3H126c2.3 0 4.2 1.6 4.8 3.7" fill="none" stroke="url(#sfE)" strokeWidth="1.6" />
        </svg>
        <b><T ko={name} en={seriesEn(name)} /></b>
      </span>
      <span className="muted small"><T ko={`${count}편${latest ? ` · 최근 ${latest.slice(5).replace("-", "/")}` : ""}`} en={`${sermonsEn(count)}${latest ? ` · latest ${shortDateEn(latest)}` : ""}`} /></span>
    </Link>
  );
}
