import { NextResponse } from "next/server";
import { getAllQt, youtubeId } from "@/lib/qt";

// 큐티 알람이 새벽에 물어보는 "오늘 영상" 정보. 큐티가 올라올 때마다(배포마다) 새로 만들어집니다.
export const dynamic = "force-static";

export function GET() {
  const list = getAllQt().filter((q) => youtubeId(q.youtube));
  const q = list[0];
  if (!q) return NextResponse.json({ ok: false }, { headers: { "Cache-Control": "no-store" } });
  return NextResponse.json(
    { ok: true, date: q.date, title: q.title, passage: q.passage, speaker: q.speaker ?? "", video: youtubeId(q.youtube) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
