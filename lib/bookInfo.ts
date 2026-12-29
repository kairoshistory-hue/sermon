// 성경 책 소개·장별 요약·바이블프로젝트 영상 (서버에서만 읽음, 출처: data/BOOK-INFO-LICENSE.md)
import data from "@/data/book-info.json";
import { BOOKS, parseParts } from "./bible";

type Intro = { time: string; place: string; who: string; when: string; to: string; about: string; theme: string };
type Extra = { flow: [number, number, string][]; people: string; ref: string; key: string };
export type BookInfo = {
  code: number; book: string; unit: string; chapters: number[];
  intro: Intro; notes: string[]; extra: Extra | null; videos: [string, string, string][];
};

// 본문("미가 4:6-5:1")에 해당하는 책의 자료만 골라 줍니다.
export function bookInfoFor(passage?: string): BookInfo | null {
  const r = parseParts(passage);
  if (!r) return null;
  const d = (data as any[])[r.code - 1];
  if (!d?.intro) return null;
  return {
    code: r.code, book: BOOKS[r.code - 1], unit: r.code === 19 ? "편" : "장",
    chapters: r.parts.map((p) => p.chapter),
    intro: d.intro, notes: d.notes, extra: d.extra, videos: d.videos,
  };
}

// 책 번호(1~66)로 책 전체 자료 (성경별 소개 화면용, 표시할 장 없음)
export function bookInfoByCode(code: number): BookInfo | null {
  const d = (data as any[])[code - 1];
  if (!d?.intro) return null;
  return { code, book: BOOKS[code - 1], unit: code === 19 ? "편" : "장", chapters: [], intro: d.intro, notes: d.notes, extra: d.extra, videos: d.videos };
}
