"use client";
import { useEffect, useState } from "react";
import { loadBible, V } from "@/lib/bibleClient";
import { passageEn } from "@/lib/i18n";

// 큐티 글의 ```bible 블록 자리에 해당 절(개역개정)을 보여 줍니다. 본문은 글에 저장하지 않고 그때그때 불러옵니다.
// lang="en" 이면 NIV(세 번째 역본)를 보여 줍니다.
// related: "함께 읽을 말씀"용. 구절 이름은 위에 있으므로 역본 이름만 쓰고, 긴 본문은 접어 둡니다.
const FOLD = 6;
export default function VerseBox({ passage, lang = "ko", related = false }: { passage: string; lang?: "ko" | "en"; related?: boolean }) {
  const [all, setAll] = useState(false);
  const [v, setV] = useState<V | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    let dead = false;
    loadBible(passage).then((d) => { if (!dead) setV(lang === "en" ? d.find((x) => /NIV/i.test(x.name)) ?? d[2] ?? d[0] : d[0]); }).catch(() => { if (!dead) setErr(true); });
    return () => { dead = true; };
  }, [passage, lang]);
  const fold = related && !all && !!v && v.verses.length > FOLD + 1;
  const shown = v ? (fold ? v.verses.slice(0, FOLD) : v.verses) : [];
  return (
    <div className="vbox">
      <p className="vbox-ref">{related ? v?.name : <>{lang === "en" ? passageEn(passage) : passage}{v?.name ? ` · ${v.name}` : ""}</>}</p>
      {shown.map((x) => <p key={`${x.c}-${x.n}`}><sup>{x.n}</sup>{x.text}</p>)}
      {fold && <button className="vbox-more" onClick={() => setAll(true)}>{lang === "en" ? `Show all ${v!.verses.length} verses` : `${v!.verses.length}절 모두 보기`}</button>}
      {!v && !err && <p className="muted small" data-wait="">{lang === "en" ? "Loading…" : "불러오는 중…"}</p>}
      {err && <p className="muted small" data-err="">{related ? (lang === "en" ? "Could not load this passage." : "구절을 불러오지 못했습니다.") : <>{lang === "en" ? "Could not load the passage. Tap \u2018Read\u2019 above." : <>본문을 불러오지 못했습니다. 위의 &lsquo;본문 보기&rsquo;를 눌러 주세요.</>}</>}</p>}
    </div>
  );
}
