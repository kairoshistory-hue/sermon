"use client";
import { memo } from "react";
import type { V } from "@/lib/bibleClient";
import { markId, useMarks } from "@/lib/marks";
import Icon from "./Icon";

// 한 장의 절들. 번역본이 여럿이면 절끼리 줄을 맞춰 나란히. now 는 지금 읽어 주는 절.
function ChapterVerses({ code, ch, data, sel, fs, now = 0, flash = 0 }: { code: number; ch: number; data: V[]; sel: number[]; fs: number; now?: number; flash?: number }) {
  const marks = useMarks();
  const maps = sel.map((i) => new Map(data[i].verses.map((v) => [v.n, v.text])));
  const nums = Array.from(new Set(sel.flatMap((i) => data[i].verses.map((v) => v.n)))).sort((a, b) => a - b);
  const cols = { gridTemplateColumns: `repeat(${sel.length},minmax(0,1fr))` };
  return (
    <div className={`chap-text n${sel.length}`} style={{ fontSize: fs * [1, 0.92, 0.82][sel.length - 1] }}>
      {nums.map((n) => { const m = marks[markId(code, ch, n)]; return (
        <div key={n} data-v={n} className={`chap-row${n === now ? " now" : ""}${n === flash ? " flash" : ""}${m?.f ? " fav" : ""}`} style={cols}>
          {sel.map((i, k) => <p key={i} lang={i === 2 ? "en" : "ko"}>{maps[k].get(n) && <>{k === 0 && m?.b && <Icon name="bookmark" />}{k === 0 && m?.f && <Icon name="heart" />}<sup>{n}</sup>{maps[k].get(n)}</>}</p>)}
        </div>
      ); })}
    </div>
  );
}
export default memo(ChapterVerses);
