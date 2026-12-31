// 책별 큐티에서 마지막으로 읽던 곳: 날짜 · 문단(i) · 그 문단에서 넘긴 쪽 수(o)
export type QtSpot = { date: string; i: number; o: number };
export const loadQtSpot = (code: number): QtSpot | null => { try { const s = JSON.parse(localStorage.getItem(`qtBookAt:${code}`) || "null"); return s?.date ? s : null; } catch { return null; } };
export const saveQtSpot = (code: number, s: QtSpot) => { try { localStorage.setItem(`qtBookAt:${code}`, JSON.stringify(s)); } catch {} };
