import { parseRelated } from "./related";
import { parseParts } from "./bible";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

// 매일 큐티: content/qt/YYYY-MM-DD.md
const DIR = path.join(process.cwd(), "content", "qt");

export type Qt = {
  date: string;        // 2026-12-19
  title: string;       // 오늘의 제목
  passage: string;     // 미가 2:1-13
  hymn?: string;       // 새 70 피난처 있으니
  reading?: string[];  // 맥체인 성경 읽기
  link?: string;       // 원문(두플러스) 바로가기
  youtube?: string;    // 영상 큐티 (유튜브 주소)
  speaker?: string;    // 영상 인도자
  source?: string;     // 출처 표기
  content: string;     // 요약 · 묵상 포인트 (마크다운)
  en?: QtEn;           // 영어판 (content/qt/YYYY-MM-DD.en.md)
};
export type QtEn = { title: string; speaker?: string; source?: string; content: string };

export function getAllQt(): Qt[] {
  if (!fs.existsSync(DIR)) return [];
  return fs.readdirSync(DIR)
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.md$/.test(f))
    .map((f) => readQt(f.replace(/\.md$/, "")))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function readQt(date: string): Qt {
  const { data, content } = matter(fs.readFileSync(path.join(DIR, `${date}.md`), "utf8"));
  return {
    date,
    title: String(data.title ?? date),
    passage: String(data.passage ?? ""),
    hymn: data.hymn,
    reading: Array.isArray(data.reading) ? data.reading.map(String) : undefined,
    link: data.link,
    youtube: data.youtube,
    speaker: data.speaker,
    source: data.source,
    content,
    en: readQtEn(date),
  };
}

function readQtEn(date: string): QtEn | undefined {
  const f = path.join(DIR, `${date}.en.md`);
  if (!fs.existsSync(f)) return undefined;
  const { data, content } = matter(fs.readFileSync(f, "utf8"));
  return { title: String(data.title ?? date), speaker: data.speaker, source: data.source, content };
}

const DAYS = ["일", "월", "화", "수", "목", "금", "토"];
export function qtDateLabel(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return `${date.replace(/-/g, ".")} ${DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}요일`;
}

const DAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MON_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function qtDateLabelEn(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return `${DAYS_EN[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}, ${MON_EN[m - 1]} ${d}, ${y}`;
}

export function youtubeId(url?: string) {
  const m = url?.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/);
  return m ? m[1] : undefined;
}

// 큐티 글에 쓰인 성경 구절(본문 + ```bible 상자) — 오프라인 저장용
export function qtRefs(q: Qt): string[] {
  const boxes = Array.from(q.content.matchAll(/```bible\s*\n([^\n]+)\n```/g)).map((m) => m[1].trim());
  const related = q.content.split("\n").filter((l) => l.startsWith("- ")).map((l) => parseRelated(l.slice(2))?.passage ?? "");
  return Array.from(new Set([q.passage, ...boxes, ...related].filter(Boolean)));
}

// ── 책별 이어 읽기: 떨어져 있는 날짜의 큐티를 성경 책별로 묶어 장·절 순서로 놓습니다. (이틀치부터)
export type QtBookGroup = { code: number; book: string; from: number; to: number; latest: string; days: Qt[] };
export function getQtBooks(): QtBookGroup[] {
  const m = new Map<number, { q: Qt; at: number; from: number; to: number; book: string }[]>();
  for (const q of getAllQt()) {
    const r = parseParts(q.passage); if (!r || !r.parts.length) continue;
    const a = r.parts[0], b = r.parts[r.parts.length - 1];
    const at = a.chapter * 1000 + (a.ranges[0]?.[0] ?? 0);
    m.set(r.code, [...(m.get(r.code) ?? []), { q, at, from: a.chapter, to: b.chapter, book: r.book }]);
  }
  return Array.from(m, ([code, l]) => {
    l.sort((x, y) => x.at - y.at || (x.q.date < y.q.date ? -1 : 1));
    return { code, book: l[0].book, from: Math.min(...l.map((x) => x.from)), to: Math.max(...l.map((x) => x.to)), latest: l.map((x) => x.q.date).sort().pop()!, days: l.map((x) => x.q) };
  }).filter((g) => g.days.length > 1).sort((a, b) => (a.latest < b.latest ? 1 : -1));
}
export function qtBookOf(passage: string) {
  const code = parseParts(passage)?.code, g = code ? getQtBooks().find((x) => x.code === code) : undefined;
  return g ? { code: g.code, book: g.book, n: g.days.length } : null;
}
