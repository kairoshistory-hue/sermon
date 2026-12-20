import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { churchOf } from "./churches";

const DIR = path.join(process.cwd(), "content", "sermons");

export type Sermon = {
  slug: string;
  title: string;
  series?: string;
  passage?: string;
  preacher?: string;
  church?: string;
  service?: string;
  date: string;
  youtube?: string;
  titleEn?: string;
  content: string;
};

export function getAllSermons(): Sermon[] {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md") && !f.endsWith(".summary.md") && !f.endsWith(".en.md"))
    .map((f) => readSermon(f.replace(/\.md$/, "")))
    .sort((a, b) => (a.date === b.date ? (a.slug < b.slug ? 1 : -1) : a.date < b.date ? 1 : -1)); // 같은 날이면 2부가 1부보다 앞(최신)
}

export function readSermon(slug: string): Sermon {
  const raw = fs.readFileSync(path.join(DIR, `${slug}.md`), "utf8");
  const { data, content } = matter(raw);
  return {
    slug,
    title: String(data.title ?? slug),
    series: data.series,
    passage: data.passage,
    preacher: data.preacher,
    church: churchOf(data.preacher, data.church)?.id,
    service: data.service,
    date: data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date ?? ""),
    youtube: data.youtube,
    titleEn: englishTitle(slug),
    content,
  };
}

export function readSummary(slug: string): string | undefined {
  const f = path.join(DIR, `${slug}.summary.md`);
  return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : undefined;
}

// 영어판: <slug>.en.md (머리말에 title) + <slug>.en.summary.md
export type English = { title: string; content: string; summary?: string };
export function readEnglish(slug: string): English | undefined {
  const f = path.join(DIR, `${slug}.en.md`);
  if (!fs.existsSync(f)) return undefined;
  const { data, content } = matter(fs.readFileSync(f, "utf8"));
  const sf = path.join(DIR, `${slug}.en.summary.md`);
  return { title: String(data.title ?? ""), content, summary: fs.existsSync(sf) ? fs.readFileSync(sf, "utf8") : undefined };
}

function englishTitle(slug: string): string | undefined {
  const f = path.join(DIR, `${slug}.en.md`);
  if (!fs.existsSync(f)) return undefined;
  const t = matter(fs.readFileSync(f, "utf8")).data.title;
  return t ? String(t) : undefined;
}
