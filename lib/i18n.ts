// 영어 표기 도우미 (서버·브라우저 모두 사용)
import { PREACHER_EN, SERIES_EN, CHURCH_EN, SERVICE_EN, passageEn } from "./contact";
export { passageEn };

// "사사기 강해 (13)" → "Judges Series (13)"
export function seriesEn(s?: string) {
  if (!s) return "";
  const m = s.match(/^(.*?)\s*(\(\s*\d+\s*\))?\s*$/);
  const base = (m?.[1] ?? s).trim();
  return `${SERIES_EN[base] ?? base}${m?.[2] ? ` ${m[2].replace(/\s+/g, "")}` : ""}`;
}
export function preacherEn(p?: string) {
  if (!p) return "";
  const k = Object.keys(PREACHER_EN).find((n) => p.includes(n));
  return k ? PREACHER_EN[k] : p;
}
export const churchEn = (id?: string, fallback = "") => (id && CHURCH_EN[id]) || fallback;
export const churchShortEn = (id?: string, fallback = "") => (id === "yongin" ? "Yongin" : id === "seobinggo" ? "Seobinggo" : fallback);
export const serviceEn = (s?: string) => (s ? SERVICE_EN[s] ?? s : "");
const MON = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
// "2026-12-13" → "Dec 13, 2026"
export function dateEn(d?: string) {
  const m = d?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${MON[+m[2] - 1]} ${+m[3]}, ${m[1]}` : d ?? "";
}
// "2026-12-13" → "Dec 13"
export function shortDateEn(d?: string) {
  const m = d?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${MON[+m[2] - 1]} ${+m[3]}` : d ?? "";
}
export const sermonsEn = (n: number) => `${n} sermon${n === 1 ? "" : "s"}`;

// 성경 66권 영어 약자 (BOOKS 순서)
export const ABBR_EN = "Gen Ex Lev Num Deut Josh Judg Ruth 1Sa 2Sa 1Ki 2Ki 1Ch 2Ch Ezra Neh Est Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan Hos Joel Amos Obad Jon Mic Nah Hab Zeph Hag Zech Mal Mt Mk Lk Jn Acts Rom 1Co 2Co Gal Eph Phil Col 1Th 2Th 1Ti 2Ti Titus Phlm Heb Jas 1Pe 2Pe 1Jn 2Jn 3Jn Jude Rev".split(" ");

// "사사기" → "Judges"
export const bookNameEn = (book: string) => passageEn(`${book} x`).replace(/ x$/, "");
