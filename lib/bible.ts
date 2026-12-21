export const BOOKS = "창세기 출애굽기 레위기 민수기 신명기 여호수아 사사기 룻기 사무엘상 사무엘하 열왕기상 열왕기하 역대상 역대하 에스라 느헤미야 에스더 욥기 시편 잠언 전도서 아가 이사야 예레미야 예레미야애가 에스겔 다니엘 호세아 요엘 아모스 오바댜 요나 미가 나훔 하박국 스바냐 학개 스가랴 말라기 마태복음 마가복음 누가복음 요한복음 사도행전 로마서 고린도전서 고린도후서 갈라디아서 에베소서 빌립보서 골로새서 데살로니가전서 데살로니가후서 디모데전서 디모데후서 디도서 빌레몬서 히브리서 야고보서 베드로전서 베드로후서 요한일서 요한이서 요한삼서 유다서 요한계시록".split(" ");

export type Ref = { code: number; book: string; chapter: number; ranges: [number, number][] };

export type Part = { chapter: number; ranges: [number, number][] };
export type Refs = { code: number; book: string; parts: Part[] };

// "사사기 11:1-6, 29-35" → Ref  (한 장 안의 구절)
export function parsePassage(p?: string): Ref | null {
  const r = parseParts(p);
  if (!r) return null;
  return { code: r.code, book: r.book, chapter: r.parts[0].chapter, ranges: r.parts[0].ranges };
}

// 장을 넘는 본문도 지원: "미가 4:6-5:1", "요한복음 3:16-4:2"  → 장별로 나눈 목록
export function parseParts(p?: string): Refs | null {
  if (!p) return null;
  const m = p.trim().replace(/[~–—]/g, "-").match(/^(\S+)\s+(\d+)\s*:\s*(.+)$/);
  if (!m) return null;
  const idx = BOOKS.indexOf(m[1]);
  if (idx < 0) return null;
  const ch = Number(m[2]);
  const cross = m[3].replace(/\s/g, "").match(/^(\d+)-(\d+):(\d+)$/);
  if (cross) {
    const [from, toCh, toV] = [Number(cross[1]), Number(cross[2]), Number(cross[3])];
    if (!from || !toV || toCh <= ch) return null;
    const parts: Part[] = [{ chapter: ch, ranges: [[from, 999]] }];
    for (let c = ch + 1; c < toCh; c++) parts.push({ chapter: c, ranges: [[1, 999]] });
    parts.push({ chapter: toCh, ranges: [[1, toV]] });
    return { code: idx + 1, book: m[1], parts };
  }
  const ranges = m[3].split(",").map((s) => {
    const [a, b] = s.trim().split("-").map((x) => parseInt(x, 10));
    return [a, b || a] as [number, number];
  });
  if (ranges.some(([a, b]) => !a || !b)) return null;
  return { code: idx + 1, book: m[1], parts: [{ chapter: ch, ranges }] };
}

export const OT_COUNT = 39;
export const ABBR = "창 출 레 민 신 수 삿 룻 삼상 삼하 왕상 왕하 대상 대하 스 느 에 욥 시 잠 전 아 사 렘 애 겔 단 호 욜 암 옵 욘 미 나 합 습 학 슥 말 마 막 눅 요 행 롬 고전 고후 갈 엡 빌 골 살전 살후 딤전 딤후 딛 몬 히 약 벧전 벧후 요일 요이 요삼 유 계".split(" ");

// 본문 문자열에서 책 번호(1~66) 찾기
export function bookCode(passage?: string): number | null {
  if (!passage) return null;
  const name = passage.trim().split(/\s+/)[0];
  const i = BOOKS.indexOf(name);
  return i >= 0 ? i + 1 : null;
}
