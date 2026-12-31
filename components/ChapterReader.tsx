"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loadBible, V } from "@/lib/bibleClient";
import { useLang } from "@/lib/lang";
import { useBiblePrefs, VERSIONS } from "@/lib/biblePrefs";
import ChapterVerses from "./ChapterVerses";
import VerseMenu, { askBookmark } from "./VerseMenu";
import Icon from "./Icon";
import PlanBar from "./PlanBar";
import { checkPlan, planDay, planHref, type PlanDay } from "@/lib/plan";
import BibleListen from "./BibleListen";
import { bookNameEn } from "@/lib/i18n";

// 한 장 읽기. 번역본을 여러 개 켜면 절끼리 줄을 맞춰 나란히 보여 줍니다. (켠 번역본과 글자 크기는 기억)
export default function ChapterReader({ code, book, chapter, total, unit, prev, next }: { code: number; book: string; chapter: number; total: number; unit: string; prev?: string; next?: string }) {
  const E = useLang() === "en";
  const router = useRouter();
  const [data, setData] = useState<V[] | null>(null);
  const [err, setErr] = useState(false);
  const [retry, setRetry] = useState(0);
  const { sel, fs, toggle, size } = useBiblePrefs();

  // 2027 성경읽기표에서 연 장(?plan=월-일): 앞뒤 장이 그날 분량 순서로 이어집니다.
  const [plan, setPlan] = useState<{ day: PlanDay; i: number } | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("plan")?.split("-").map(Number), day = q && planDay(q[0], q[1]);
    const i = day ? day.items.findIndex((x) => x.code === code && x.ch === chapter) : -1;
    if (day && i >= 0) setPlan({ day, i });
  }, [code, chapter]);
  const at = (k: number) => (plan && plan.day.items[k] ? planHref(plan.day, plan.day.items[k]) : undefined);

  useEffect(() => {
    let dead = false;
    setErr(false);
    loadBible(`${book} ${chapter}:1-200`)
      .then((d) => { if (!dead) (d.some((v) => v.verses.length) ? setData(d) : setErr(true)); })
      .catch(() => { if (!dead) setErr(true); });
    return () => { dead = true; };
  }, [book, chapter, retry]);

  // 여러 번역본을 켜면 맨 앞(왼쪽) 번역본을 읽어 줍니다.
  const rv = data ? sel.find((i) => data[i].verses.length) : undefined;
  const cols = { gridTemplateColumns: `repeat(${sel.length},minmax(0,1fr))` };
  return (
    <section className="chap">
      {plan && <PlanBar day={plan.day} i={plan.i} E={E} />}
      <div className="chap-bar">
        <div className="chap-vers" role="group" aria-label={E ? "Translations" : "번역본"}>
          {VERSIONS.map((v, i) => <button key={v} aria-pressed={sel.includes(i)} className={sel.includes(i) ? "on" : ""} onClick={() => toggle(i)}>{sel.includes(i) ? "✓ " : ""}{v}</button>)}
        </div>
        <div className="chap-tools">
          <select value={chapter} onChange={(e) => router.push(`/bible/${code}/${e.target.value}`)} aria-label={E ? "Chapter" : "장 고르기"}>
            {Array.from({ length: total }, (_, i) => <option key={i} value={i + 1}>{E ? `Chapter ${i + 1}` : `${i + 1}${unit}`}</option>)}
          </select>
          <Link className="chap-all" href={`/bible/${code}/read?from=${chapter}`}>{E ? "Read on" : "쭉 읽기"}</Link>
          <span>
            <button className="bmk" onClick={askBookmark} aria-label={E ? "Bookmark" : "책갈피 꽂기"}><Icon name="bookmark" /></button>
            <button onClick={() => size(-1)} aria-label={E ? "Smaller text" : "글자 작게"}>{E ? "A" : "가"}−</button>
            <button onClick={() => size(1)} aria-label={E ? "Larger text" : "글자 크게"}>{E ? "A" : "가"}+</button>
          </span>
        </div>
        {sel.length > 1 && <div className="chap-labels" style={cols}>{sel.map((i) => <span key={i}>{VERSIONS[i]}</span>)}</div>}
      </div>
      {!data && !err && <p className="muted">{E ? "Loading…" : "불러오는 중…"}</p>}
      {err && <p className="muted">{E ? "Could not load this chapter. " : "성경 본문을 불러오지 못했습니다. "}<button className="vbox-more" onClick={() => setRetry(retry + 1)}>{E ? "Try again" : "다시 시도"}</button></p>}
      {data && (
        <ChapterVerses code={code} ch={chapter} data={data} sel={sel} fs={fs} />
      )}
      {data && plan && <PlanBar end day={plan.day} i={plan.i} E={E} />}
      {data && rv !== undefined && <BibleListen id={plan ? at(plan.i)! : `/bible/${code}/${chapter}`} onDone={() => { if (plan) checkPlan([plan.day.items[plan.i].key], true); }} verses={data[rv].verses} voice={rv === 2 ? "en" : "ko"} version={VERSIONS[rv]}
        title={rv === 2 ? `${bookNameEn(book)}, chapter ${chapter}.` : `${book} ${chapter}${unit}`} prev={plan ? at(plan.i - 1) : prev} next={plan ? at(plan.i + 1) : next} E={E} label={(n) => (E ? `Verse ${n}` : `${n}절`)} chapter={chapter} />}
      <VerseMenu code={code} chapter={chapter} E={E} text={(_, n) => { for (const i of sel) { const x = data?.[i].verses.find((v) => v.n === n)?.text; if (x) return { x, v: i }; } return null; }} />
    </section>
  );
}
