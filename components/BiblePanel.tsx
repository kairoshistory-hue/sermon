"use client";
import Icon from "@/components/Icon";
import { useEffect, useState } from "react";
import { loadBible, V } from "@/lib/bibleClient";
import { copyText, shareText, TOAST } from "@/lib/share";


export default function BiblePanel({ passage, onToast }: { passage: string; onToast: (m: string) => void }) {
  const [data, setData] = useState<V[] | null>(null);
  const [tab, setTab] = useState(0);
  const [err, setErr] = useState("");

  useEffect(() => {
    let dead = false;
    loadBible(passage)
      .then((d) => { if (!dead) setData(d); })
      .catch((e: any) => { if (!dead) setErr(e.message || "성경 본문을 불러오지 못했습니다."); });
    return () => { dead = true; };
  }, [passage]);

  const multi = !!data && new Set(data[0]?.verses.map((v) => v.c)).size > 1;
  const bibleText = () =>
    data ? `${passage} [${data[tab].name}]\n\n` + data[tab].verses.map((v) => `${multi && v.c ? `${v.c}:` : ""}${v.n} ${v.text}`).join("\n") : "";

  return (
    <div>
      <div className="seg">
        {(data ?? [{ name: "개역개정" }, { name: "우리말성경" }, { name: "NIV" }]).map((v, i) => (
          <button key={i} className={tab === i ? "on" : ""} onClick={() => setTab(i)}>{v.name}</button>
        ))}
      </div>
      {!data && !err && <p className="muted">불러오는 중…</p>}
      {err && <p className="err">{err}</p>}
      {data && (
        <div className="actions">
          <button onClick={async () => onToast((await copyText(bibleText())) ? "복사했습니다" : TOAST.failed)}><Icon name="copy" /> 복사</button>
          <button className="kakao" onClick={async () => onToast(TOAST[await shareText(bibleText())])}><Icon name="chat" /> 카톡 공유</button>
        </div>
      )}
      {data && (
        <div className="verses">
          {data[tab].verses.map((v, i) => {
            const prev = data[tab].verses[i - 1];
            const newCh = !!prev && v.c !== prev.c;
            const gap = i > 0 && !newCh && v.n !== prev.n + 1;
            return <p key={`${v.c ?? 0}-${v.n}`} className={gap || newCh ? "gap" : ""}><sup>{multi && (i === 0 || newCh) ? `${v.c}:${v.n}` : v.n}</sup>{v.text}</p>;
          })}
        </div>
      )}
    </div>
  );
}
