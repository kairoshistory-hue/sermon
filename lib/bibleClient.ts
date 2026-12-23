import { parseParts } from "@/lib/bible";

export type V = { name: string; verses: { c?: number; n: number; text: string }[] };

// 성경 본문 불러오기: 우리 API를 먼저 쓰고, 안 되면 성경 서버에 직접 요청합니다.
export async function loadBible(passage: string): Promise<V[]> {
  try {
    const r = await fetch(`/api/bible?passage=${encodeURIComponent(passage)}`);
    const j = await r.json();
    if (!r.ok) throw new Error(j.error);
    return j.versions;
  } catch (first: any) {
    const refs = parseParts(passage);
    if (!refs) throw first;
    const out: V[] = [0, 1, 2].map(() => ({ name: "", verses: [] }));
    for (const part of refs.parts) {
      const r = await fetch(`https://api.goodtv.co.kr/onlinebible/bibleread/read-all?version1=0&version2=7&version3=5&bible_code=${refs.code}&jang=${part.chapter}`);
      const d = (await r.json()).data.data;
      const inR = (n: number) => part.ranges.some(([a, b]) => n >= a && n <= b);
      ["version1", "version2", "version3"].forEach((k, i) => {
        out[i].name = d[k].version_name;
        out[i].verses.push(...d[k].content.filter((c: any) => inR(c.jul)).map((c: any) => ({ c: part.chapter, n: c.jul, text: c.text })));
      });
    }
    return out;
  }
}
