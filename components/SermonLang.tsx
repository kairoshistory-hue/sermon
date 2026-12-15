"use client";
import SermonReader from "./SermonReader";
import { useLang } from "@/lib/lang";

type Body = { title: string; content: string; summary?: string };

// 본문을 사이트 언어(한글/English)에 맞춰 보여 줍니다. 전환 버튼은 설교 머리(오른쪽 위)에 있습니다.
export default function SermonLang({ ko, en, passage }: { ko: Body; en?: Body; passage?: string }) {
  const lang = useLang();
  const useEn = lang === "en" && !!en;
  const b = useEn ? en! : ko;
  return (
    <>
      {lang === "en" && !en && <p className="en-missing" lang="en">The English version of this sermon is not ready yet. The Korean original is shown below.</p>}
      <div lang={useEn ? "en" : "ko"}>
        <SermonReader key={useEn ? "en" : "ko"} lang={useEn ? "en" : "ko"} ui={lang} content={b.content} summary={b.summary} passage={passage} title={b.title} />
      </div>
    </>
  );
}
