"use client";
import { Fragment, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { loadBible, V } from "@/lib/bibleClient";
import { getLang, useLang } from "@/lib/lang";
import BibleListen from "./BibleListen";
import { bookNameEn } from "@/lib/i18n";

// 번역본 순서는 성경 API 순서와 같습니다: 개역개정 · 우리말성경 · NIV
const VERSIONS = ["개역개정", "우리말성경", "NIV"];
const KEY = "bibleVersions", FS = "bibleFs";

// 한 장 읽기. 번역본을 여러 개 켜면 절끼리 줄을 맞춰 나란히 보여 줍니다. (켠 번역본과 글자 크기는 기억)
export default function ChapterReader({ code, book, chapter, total, unit, prev, next }: { code: number; book: string; chapter: number; total: number; unit: string; prev?: string; next?: string }) {
  const E = useLang() === "en";
  const router = useRouter();
  const [data, setData] = useState<V[] | null>(null);
  const [err, setErr] = useState(false);
  const [retry, setRetry] = useState(0);
  const [sel, setSel] = useState<number[]>([0]);
  const [fs, setFs] = useState(17);

  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "null");
      const ok = Array.isArray(v) ? VERSIONS.map((_, i) => i).filter((i) => v.includes(i)) : [];
      setSel(ok.length ? ok : getLang() === "en" ? [2] : [0]);
      const f = Number(localStorage.getItem(FS)); if (f >= 13 && f <= 28) setFs(f);
    } catch {}
  }, []);
  useEffect(() => {
    let dead = false;
    setErr(false);
    loadBible(`${book} ${chapter}:1-200`)
      .then((d) => { if (!dead) (d.some((v) => v.verses.length) ? setData(d) : setErr(true)); })
      .catch(() => { if (!dead) setErr(true); });
    return () => { dead = true; };
  }, [book, chapter, retry]);

  // 켜기/끄기 (하나는 항상 남깁니다)
  const toggle = (i: number) => {
    const n = sel.includes(i) ? sel.filter((x) => x !== i) : [...sel, i].sort();
    if (!n.length) return;
    setSel(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {}
  };
  const size = (d: number) => { const n = Math.min(28, Math.max(13, fs + d)); setFs(n); try { localStorage.setItem(FS, String(n)); } catch {} };

  const nums = data ? Array.from(new Set(sel.flatMap((i) => data[i].verses.map((v) => v.n)))).sort((a, b) => a - b) : [];
  const text = (i: number, n: number) => data?.[i].verses.find((v) => v.n === n)?.text;
  // 여러 번역본을 켜면 맨 앞(왼쪽) 번역본을 읽어 줍니다.
  const rv = data ? sel.find((i) => data[i].verses.length) : undefined;
  const cols = { gridTemplateColumns: `repeat(${sel.length},minmax(0,1fr))` };
  return (
    <section className="chap">
      <div className="chap-bar">
        <div className="chap-vers" role="group" aria-label={E ? "Translations" : "번역본"}>
          {VERSIONS.map((v, i) => <button key={v} aria-pressed={sel.includes(i)} className={sel.includes(i) ? "on" : ""} onClick={() => toggle(i)}>{sel.includes(i) ? "✓ " : ""}{v}</button>)}
        </div>
        <div className="chap-tools">
          <select value={chapter} onChange={(e) => router.push(`/bible/${code}/${e.target.value}`)} aria-label={E ? "Chapter" : "장 고르기"}>
            {Array.from({ length: total }, (_, i) => <option key={i} value={i + 1}>{E ? `Chapter ${i + 1}` : `${i + 1}${unit}`}</option>)}
          </select>
          <span>
            <button onClick={() => size(-1)} aria-label={E ? "Smaller text" : "글자 작게"}>{E ? "A" : "가"}−</button>
            <button onClick={() => size(1)} aria-label={E ? "Larger text" : "글자 크게"}>{E ? "A" : "가"}+</button>
          </span>
        </div>
        {sel.length > 1 && <div className="chap-labels" style={cols}>{sel.map((i) => <span key={i}>{VERSIONS[i]}</span>)}</div>}
      </div>
      {!data && !err && <p className="muted">{E ? "Loading…" : "불러오는 중…"}</p>}
      {err && <p className="muted">{E ? "Could not load this chapter. " : "성경 본문을 불러오지 못했습니다. "}<button className="vbox-more" onClick={() => setRetry(retry + 1)}>{E ? "Try again" : "다시 시도"}</button></p>}
      {data && (
        <div className={`chap-text n${sel.length}`} style={{ fontSize: fs * [1, 0.92, 0.82][sel.length - 1] }}>
          {nums.map((n) => (
            <div key={n} data-v={n} className="chap-row" style={cols}>
              {sel.map((i) => <p key={i} lang={i === 2 ? "en" : "ko"}>{text(i, n) && <Fragment><sup>{n}</sup>{text(i, n)}</Fragment>}</p>)}
            </div>
          ))}
        </div>
      )}
      {data && rv !== undefined && <BibleListen id={`/bible/${code}/${chapter}`} verses={data[rv].verses} voice={rv === 2 ? "en" : "ko"} version={VERSIONS[rv]}
        title={rv === 2 ? `${bookNameEn(book)}, chapter ${chapter}.` : `${book} ${chapter}${unit}`} prev={prev} next={next} E={E} />}
    </section>
  );
}
