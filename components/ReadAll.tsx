"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Icon from "./Icon";
import { useLang } from "@/lib/lang";
import { loadSpot } from "@/lib/biblePrefs";

// 책 화면의 "쭉 읽기" 버튼 두 개: 스크롤 / 책. 읽던 곳이 있으면 거기서부터.
export default function ReadAll({ code, total, unit }: { code: number; total: number; unit: string }) {
  const E = useLang() === "en";
  const [ch, setCh] = useState(0);
  useEffect(() => { const s = loadSpot(code); setCh(s && (s.ch > 1 || s.n > 1) && s.ch <= total ? s.ch : 0); }, [code, total]);
  const q = ch ? "" : "&front=1&from=1";
  return (
    <div className="readall">
      <div>
        <Link href={`/bible/${code}/read?view=scroll${q}`}><b>{E ? "Scroll through" : "스크롤로 쭉 읽기"}</b><small>{E ? "Down the page" : "위아래로 이어서"}</small></Link>
        <Link href={`/bible/${code}/read?view=book${q}`}><b><Icon name="book" /> {E ? "Turn pages" : "책처럼 넘기기"}</b><small>{E ? "Side to side" : "옆으로 한 쪽씩"}</small></Link>
      </div>
      {ch > 0
        ? <p>{E ? `Continues from chapter ${ch}. ` : `읽던 ${ch}${unit}부터 이어집니다. `}<Link href={`/bible/${code}/read?front=1&from=1`}>{E ? "Cover and contents" : "표지·목차부터 보기"}</Link></p>
        : <p>{E ? `Chapters 1–${total}, with read-aloud` : `1${unit}부터 ${total}${unit}까지 이어서 읽고, 들을 수도 있습니다.`}</p>}
    </div>
  );
}
