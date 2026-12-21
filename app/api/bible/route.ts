import { NextResponse } from "next/server";
import { parseParts } from "@/lib/bible";

export const revalidate = 86400;

// version1=개역개정(0), version2=우리말성경(7), version3=NIV(5)
// 장을 넘는 본문(예: 미가 4:6-5:1)은 장마다 불러와 이어 붙입니다. 각 절에 장 번호(c)를 함께 돌려줍니다.
export async function GET(req: Request) {
  const passage = new URL(req.url).searchParams.get("passage") ?? "";
  const refs = parseParts(passage);
  if (!refs) return NextResponse.json({ error: "본문 형식을 읽을 수 없습니다 (예: 사사기 11:1-6, 29-35)" }, { status: 400 });
  try {
    const keys = ["version1", "version2", "version3"];
    const versions = keys.map(() => ({ name: "", verses: [] as { c: number; n: number; text: string }[] }));
    for (const part of refs.parts) {
      const r = await fetch(
        `https://api.goodtv.co.kr/onlinebible/bibleread/read-all?version1=0&version2=7&version3=5&bible_code=${refs.code}&jang=${part.chapter}`,
        { next: { revalidate: 86400 } }
      );
      if (!r.ok) throw new Error(`성경 서버 응답 오류 (${r.status})`);
      const d = (await r.json()).data.data;
      const inRange = (n: number) => part.ranges.some(([a, b]) => n >= a && n <= b);
      keys.forEach((k, i) => {
        versions[i].name = d[k].version_name;
        for (const c of d[k].content as { jul: number; text: string }[]) if (inRange(c.jul)) versions[i].verses.push({ c: part.chapter, n: c.jul, text: c.text });
      });
    }
    return NextResponse.json({ ref: passage, multi: refs.parts.length > 1, versions });
  } catch (e: any) {
    return NextResponse.json({ error: e.message ?? "성경 본문을 불러오지 못했습니다." }, { status: 502 });
  }
}
