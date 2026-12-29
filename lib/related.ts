import { BOOKS, parseParts } from "./bible";
import { BOOKS_EN } from "./contact";

// "함께 읽을 말씀" 한 줄("시편 42:3~5 · 설명", "Psalm 42:3–5 · ...")에서 구절과 설명을 나눕니다.
// passage 는 성경 불러오기에 쓰는 표준 표기("시편 42:3-5")입니다.
export function parseRelated(line: string): { label: string; passage: string; desc: string } | null {
  const m = line.trim().match(/^((?:[1-3] )?\S+(?: of \S+)?)\s+(\d+:[\d:,\s~–—-]*\d)\s*·\s*([\s\S]+)$/);
  if (!m) return null;
  const en = m[1] === "Psalm" ? "Psalms" : m[1];
  let i = BOOKS.indexOf(m[1]);
  if (i < 0) i = BOOKS_EN.findIndex((b) => b === en || b === m[1]);
  if (i < 0) return null;
  const passage = `${BOOKS[i]} ${m[2].replace(/[~–—]/g, "-").replace(/\s+/g, " ").trim()}`;
  return parseParts(passage) ? { label: `${m[1]} ${m[2].trim()}`, passage, desc: m[3].trim() } : null;
}
