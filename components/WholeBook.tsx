"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { loadBible, V } from "@/lib/bibleClient";
import { useLang } from "@/lib/lang";
import { bookNameEn } from "@/lib/i18n";
import { loadSpot, saveSpot, useBiblePrefs, VERSIONS } from "@/lib/biblePrefs";
import BibleListen, { holdFollow, type ListenHost } from "./BibleListen";
import ChapterVerses from "./ChapterVerses";
import VerseMenu, { askBookmark } from "./VerseMenu";
import BookFront, { type Front } from "./BookFront";
import Icon from "./Icon";

// 성경 한 권 쭉 읽기: 스크롤(세로로 이어서) / 책(가로로 넘기기). 두 방식 모두 읽어 주기가 됩니다.
type Mode = "scroll" | "book";
type Next = { code: number; ko: string; en: string } | null;
const PAD = 20;
const EDGE = 0.17; // 책: 화면 양끝을 누르면 넘김

export default function WholeBook({ code, book, unit, notes, theme, nextBook }: { theme?: string; code: number; book: string; unit: string; notes: string[]; nextBook: Next }) {
  const E = useLang() === "en";
  const total = notes.length;
  const { sel, fs, toggle, size } = useBiblePrefs();
  const [mode, setMode] = useState<Mode | null>(null);
  const [data, setData] = useState<Record<number, V[] | "err">>({});
  const [cur, setCur] = useState(1);            // 화면에 보이는 장
  const [front, setFront] = useState<Front>(null); // 표지 · 목차
  const [rc, setRc] = useState(1);              // 읽어 주는 장
  const [active, setActive] = useState(false);  // 읽어 주기를 쓰는 중 (멈춤 포함)
  const [hl, setHl] = useState({ ch: 0, n: 0 });
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const view = useRef<HTMLDivElement>(null), flow = useRef<HTMLDivElement>(null);
  // 스크롤: 표지·목차는 본문 맨 위에 붙어 있습니다. 거기 있는 동안에는(fr) 읽던 곳을 바꾸지 않습니다.
  const fr = useRef<Front>(null);
  const jumped = useRef(false); // 목차 단추로 왔을 때만 "읽던 곳으로"를 보여 줌
  const [ask, setAsk] = useState(0);
  const putFront = useCallback((f: Front) => { fr.current = f; if (!f) jumped.current = false; setFront(f); }, []);
  const goFront = (f: Front) => { putFront(f); jumped.current = true; setAsk((n) => n + 1); };
  const spot = useRef({ ch: 1, n: 0 });               // 지금 보고 있는 곳
  const anchor = useRef({ ch: 1, n: 0, top: 0 });     // 스크롤: 글이 늘어나도 제자리를 지킬 기준
  const want = useRef<"last" | number | null>(null);  // 책: 장을 바꾼 뒤 펼 곳 (절 번호 또는 마지막 쪽)
  const placed = useRef<{ ch: number; page: number } | null>(null); // 책: 막 맞춰 놓은 쪽 (화면에 반영되기 전에는 위치를 저장하지 않음)
  const target = useRef<{ ch: number; n: number } | null>(null); // 책갈피에서 온 절: 재생을 누르면 여기서부터
  const [flash, setFlash] = useState({ ch: 0, n: 0 });
  const busy = useRef(new Set<number>());
  const st = useRef({ mode, cur, page, pages, data }); st.current = { mode, cur, page, pages, data };

  const ensure = useCallback((c: number, again = false) => {
    if (c < 1 || c > total || busy.current.has(c)) return;
    const d = st.current.data[c]; if (d && !(again && d === "err")) return;
    busy.current.add(c);
    loadBible(`${book} ${c}:1-200`)
      .then((v) => setData((x) => ({ ...x, [c]: v.some((k) => k.verses.length) ? v : "err" })))
      .catch(() => setData((x) => ({ ...x, [c]: "err" })))
      .finally(() => busy.current.delete(c));
  }, [book, total]);

  const el = useCallback((c: number, n: number) => view.current?.querySelector<HTMLElement>(n ? `[data-ch="${c}"] [data-v="${n}"]` : `[data-ch="${c}"]`) ?? null, []);
  const keep = useCallback((ch: number, n: number) => { spot.current = { ch, n }; saveSpot(code, { ch, n }); setCur(ch); }, [code]);

  // ── 열 때: 주소(?from=장&view=방식) → 읽던 곳 → 1장
  useEffect(() => {
    const q = new URLSearchParams(location.search), f = Number(q.get("from"));
    const vn = Number(q.get("v")) || 0;
    const s = f >= 1 && f <= total ? { ch: f, n: vn } : loadSpot(code) ?? { ch: 1, n: 0 };
    if (s.ch > total) s.ch = 1;
    if (q.get("front") || (!f && !loadSpot(code))) putFront("cover");
    if (vn && s.ch === f) { target.current = s; setFlash(s); }
    const v = q.get("view"); let m: Mode = "scroll";
    try { if ((v || localStorage.getItem("bibleView")) === "book") m = "book"; } catch {}
    spot.current = s; anchor.current = { ...s, top: 0 }; want.current = s.n || null;
    setCur(s.ch); setRc(s.ch); setMode(m); ensure(s.ch);
    const o = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = o; };
  }, [code, total, ensure]);
  const change = (m: Mode) => {
    if (m === mode) return;
    const s = spot.current; anchor.current = { ...s, top: 0 }; want.current = s.n || null;
    setPage(0); setMode(m); setCur(s.ch); try { localStorage.setItem("bibleView", m); } catch {}
  };

  // ── 스크롤 방식
  const capture = useCallback(() => {
    const v = view.current; if (!v || st.current.mode !== "scroll") return;
    if (anchor.current.n && !st.current.data[anchor.current.ch]) return; // 찾아갈 절을 아직 불러오는 중
    const t = v.getBoundingClientRect().top;
    const secs = Array.from(v.querySelectorAll<HTMLElement>("[data-ch]"));
    const sec = secs.find((s) => s.getBoundingClientRect().bottom > t + 30) ?? secs[secs.length - 1]; if (!sec) return;
    // 첫 본문이 아직 화면 위쪽에 닿지 않았으면 표지·목차를 보는 중
    if (secs[0] && secs[0].getBoundingClientRect().top > t + 30) { putFront(v.scrollTop < v.clientHeight / 2 ? "cover" : "toc"); return; }
    if (fr.current) putFront(null);
    const ch = Number(sec.dataset.ch);
    const top0 = sec.getBoundingClientRect().top - t;
    const r = top0 > -30 ? undefined : Array.from(sec.querySelectorAll<HTMLElement>("[data-v]")).find((x) => x.getBoundingClientRect().bottom > t + 12);
    const n = r ? Number(r.dataset.v) : 0;
    anchor.current = { ch, n, top: r ? r.getBoundingClientRect().top - t : top0 };
    keep(ch, n);
  }, [keep, putFront]);
  // 글이 채워지거나 글자 크기·번역본이 바뀌어도 보던 줄이 움직이지 않게 합니다.
  useLayoutEffect(() => {
    const v = view.current; if (mode !== "scroll" || !v || fr.current) return;
    const a = anchor.current, x = el(a.ch, a.n) ?? el(a.ch, 0); if (!x) return;
    const d = x.getBoundingClientRect().top - v.getBoundingClientRect().top - a.top;
    if (Math.abs(d) > 1) v.scrollTop += d;
  }, [mode, data, sel, fs, box, el, front]);
  // 화면 가까이 온 장만 불러옵니다.
  useEffect(() => {
    const v = view.current; if (mode !== "scroll" || !v) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) ensure(Number((e.target as HTMLElement).dataset.ch)); }), { root: v, rootMargin: "1200px 0px" });
    v.querySelectorAll("[data-ch]").forEach((s) => io.observe(s));
    let f = 0; const on = () => { cancelAnimationFrame(f); f = requestAnimationFrame(capture); };
    v.addEventListener("scroll", on, { passive: true });
    return () => { io.disconnect(); cancelAnimationFrame(f); v.removeEventListener("scroll", on); };
  }, [mode, capture, ensure]);

  useLayoutEffect(() => {
    const v = view.current; if (mode !== "scroll" || !v || !fr.current) return;
    const t = v.getBoundingClientRect().top, y = (x?: Element | null) => (x ? x.getBoundingClientRect().top - t + v.scrollTop : 0);
    const now = v.querySelector(".toc li.now");
    v.scrollTop = fr.current === "cover" ? 0 : Math.max(y(v.querySelector(".toc")), now ? y(now) - v.clientHeight / 2 : 0);
  }, [mode, ask]);
  // ── 책 방식: 한 장씩 단으로 나눠 가로로 넘기고, 장 끝에서 다음 장으로 이어집니다.
  useLayoutEffect(() => {
    const v = view.current; if (!v) return;
    const up = () => setBox((b) => (b.w === v.clientWidth && b.h === v.clientHeight ? b : { w: v.clientWidth, h: v.clientHeight }));
    up(); const ro = new ResizeObserver(up); ro.observe(v); return () => ro.disconnect();
  }, [mode]);
  const pageOf = useCallback((x: HTMLElement) => {
    const f = flow.current; if (!f || !box.w) return 0;
    return Math.max(0, Math.floor((x.getBoundingClientRect().left - f.getBoundingClientRect().left + 4) / box.w));
  }, [box.w]);
  const firstOn = useCallback((pg: number) => {
    const rows = Array.from(flow.current?.querySelectorAll<HTMLElement>("[data-v]") ?? []);
    const x = rows.find((r) => pageOf(r) >= pg) ?? rows[rows.length - 1];
    return x ? Number(x.dataset.v) : 0;
  }, [pageOf]);
  const loaded = data[cur];
  useEffect(() => {
    if (mode !== "book") return;
    ensure(cur); ensure(cur + 1); ensure(cur - 1);
  }, [mode, cur, ensure]);
  useLayoutEffect(() => {
    if (mode !== "book" || !box.w || !flow.current || !loaded || loaded === "err") return;
    const run = () => {
      const f = flow.current; if (!f) return;
      const n = Math.max(1, Math.round((f.scrollWidth + 2 * PAD) / box.w)); setPages(n);
      const w = want.current ?? (spot.current.ch === cur ? spot.current.n : 0); want.current = null;
      const x = typeof w === "number" && w > 1 ? el(cur, w) : null;
      const to = w === "last" ? n - 1 : x ? Math.min(n - 1, pageOf(x)) : 0;
      placed.current = { ch: cur, page: to }; setPage(to);
    };
    run();
    let dead = false; const fo = (document as any).fonts;
    if (fo && fo.status !== "loaded") fo.ready.then(() => { if (!dead) run(); });
    return () => { dead = true; };
  }, [mode, cur, loaded, sel, fs, box, el, pageOf]);
  useEffect(() => {
    if (mode !== "book" || !loaded || want.current != null) return;
    const q = placed.current;
    if (q) { if (q.ch !== cur || q.page !== page) return; placed.current = null; if (spot.current.ch === cur && spot.current.n) { keep(cur, spot.current.n); return; } }
    keep(cur, page === 0 ? 0 : firstOn(page));
  }, [mode, page, pages, cur, loaded, keep, firstOn]);
  const flip = useCallback((d: number) => {
    const s = st.current; holdFollow(); placed.current = null;
    if (s.page + d >= 0 && s.page + d < s.pages && s.data[s.cur] && s.data[s.cur] !== "err") { setPage(s.page + d); return; }
    const c = s.cur + d; if (c < 1 || c > total) return;
    want.current = d < 0 ? "last" : null; spot.current = { ch: c, n: 0 }; setPage(0); setPages(1); setCur(c);
  }, [total]);
  // 어느 장(절)으로 가기
  const show = useCallback((ch: number, n = 0) => {
    ensure(ch);
    if (st.current.mode === "book") {
      placed.current = null;
      if (st.current.cur === ch) { const x = n ? el(ch, n) : null; setPage(x ? pageOf(x) : 0); }
      else { want.current = n || null; spot.current = { ch, n }; setPage(0); setPages(1); setCur(ch); }
    } else {
      const v = view.current, x = el(ch, n) ?? el(ch, 0); if (!v || !x) return;
      anchor.current = { ch, n, top: 0 };
      v.scrollTop += x.getBoundingClientRect().top - v.getBoundingClientRect().top;
      keep(ch, n);
    }
  }, [ensure, el, pageOf, keep]);

  const leave = () => { putFront(null); if (st.current.mode === "scroll") show(spot.current.ch, spot.current.n); };
  // 넘기기: 표지 → 목차 → 본문
  const turn = useCallback((k: number) => {
    if (front === "cover") { if (k > 0) putFront("toc"); return; }
    if (front === "toc") { if (k < 0) putFront("cover"); else { putFront(null); show(1); } return; }
    if (k < 0 && st.current.cur === 1 && st.current.page === 0) { putFront("toc"); return; }
    flip(k);
  }, [front, flip, show, putFront]);
  useEffect(() => {
    if (mode !== "book") return;
    const k = (e: KeyboardEvent) => { if (e.key === "ArrowRight") turn(1); if (e.key === "ArrowLeft") turn(-1); };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, [mode, turn]);

  // ── 읽어 주기 연결
  const L = active ? rc : cur;
  const idOf = (c: number) => `book:${code}/${c}`;
  const seen = (x: HTMLElement | null) => {
    const v = view.current; if (!x || !v) return false;
    const a = x.getBoundingClientRect(), b = v.getBoundingClientRect();
    return mode === "book" ? pageOf(x) === st.current.page : a.top >= b.top - 2 && a.bottom <= b.bottom + 2;
  };
  const host: ListenHost = {
    row: (n) => (mode === "book" && cur !== L ? null : el(L, n)),
    visible: seen,
    mark: (n) => setHl({ ch: L, n }),
    follow: (n) => {
      if (mode === "book") { if (st.current.cur !== L) show(L, n); else { const x = el(L, n); if (x && pageOf(x) !== st.current.page) { placed.current = null; setPage(pageOf(x)); } } return; }
      const v = view.current, x = el(L, n);
      if (v && x && !seen(x)) v.scrollTo({ top: v.scrollTop + x.getBoundingClientRect().top - v.getBoundingClientRect().top - 40, behavior: "smooth" });
    },
    first: () => {
      if (fr.current && mode === "scroll") { const s = spot.current; leave(); return { ch: s.ch, n: s.n || 1 }; }
      const g = target.current; target.current = null;
      if (g && (mode !== "book" || g.ch === cur) && seen(el(g.ch, g.n))) return g;
      if (mode === "book") return { ch: cur, n: firstOn(page) || 1 };
      const x = Array.from(view.current?.querySelectorAll<HTMLElement>("[data-v]") ?? []).find(seen);
      return x ? { ch: Number(x.closest<HTMLElement>("[data-ch]")!.dataset.ch), n: Number(x.dataset.v) } : null;
    },
    jump: (c) => { ensure(c); setRc(c); setActive(true); return idOf(c); },
    turn: (d, auto) => {
      const c = L + d; ensure(c); ensure(c + 1); setHl({ ch: 0, n: 0 }); setRc(c);
      if (!auto) show(c);
    },
    active: (on) => { if (on) { setRc(L); putFront(null); } setActive(on); if (on) ensure(L + 1); },
    edge: (x) => { const b = view.current?.getBoundingClientRect(); return mode === "book" && !!b && (x < b.left + b.width * EDGE || x > b.right - b.width * EDGE); },
  };
  const ld = data[L];
  const rv = ld && ld !== "err" ? sel.find((i) => ld[i].verses.length) : undefined;

  const tx = useRef({ x: 0, y: 0 });
  const swiped = useRef(false);
  const name = E ? bookNameEn(book) : book;
  const head = (c: number) => (<><h2 className="wb-h">{E ? `${name} ${c}` : `${book} ${c}${unit}`}</h2>{!E && <p className="ch-note">{notes[c - 1]}</p>}</>);
  const body = (c: number) => {
    const d = data[c];
    if (!d) return <p className="muted">{E ? "Loading…" : "불러오는 중…"}</p>;
    if (d === "err") return <p className="muted">{E ? "Could not load. " : "본문을 불러오지 못했습니다. "}<button className="vbox-more" onClick={() => ensure(c, true)}>{E ? "Try again" : "다시 시도"}</button></p>;
    return <ChapterVerses code={code} ch={c} flash={flash.ch === c ? flash.n : 0} data={d} sel={sel} fs={fs} now={hl.ch === c ? hl.n : 0} />;
  };
  const end = nextBook && <Link className="wb-next" href={`/bible/${nextBook.code}/read?front=1&from=1`}>{E ? `Next: ${nextBook.en}` : `다음 책: ${nextBook.ko}`} ›</Link>;

  const cover = <BookFront at={front ?? "cover"} asked={ask > 0} paged={mode === "book"} E={E} kicker={code <= 39 ? (E ? "Old Testament" : "구약성경") : (E ? "New Testament" : "신약성경")} title={name}
        meta={E ? `${total} chapter${total > 1 ? "s" : ""}` : `모두 ${total}${unit}`} theme={E ? undefined : theme}
        rows={notes.map((n, i) => ({ head: E ? `Chapter ${i + 1}` : `${i + 1}${unit}`, text: E ? undefined : n }))}
        cur={cur - 1} resume={(mode === "book" || (!!front && jumped.current)) && (spot.current.ch > 1 || spot.current.n > 1)} onTurn={turn} onResume={leave}
        onPick={(i) => { holdFollow(); putFront(null); show(i + 1); }} />;

  return (
    <div className="bookroot wb">
      <header className="wb-head">
        <div className="wb-r1">
          <Link href={`/bible/${code}#intro`} className="wb-x" aria-label={E ? "Close" : "닫기"}>✕</Link>
          <select value={cur} onChange={(e) => { holdFollow(); putFront(null); show(Number(e.target.value)); }} aria-label={E ? "Chapter" : "장 고르기"}>
            {notes.map((_, i) => <option key={i} value={i + 1}>{E ? `${name} ${i + 1}` : `${book} ${i + 1}${unit}`}</option>)}
          </select>
          <button className="wb-bm" onClick={askBookmark} aria-label={E ? "Bookmark" : "책갈피 꽂기"}><Icon name="bookmark" /></button>
          <span className="wb-mode" role="group" aria-label={E ? "View" : "보기 방식"}>
            <button className={mode === "scroll" ? "on" : ""} onClick={() => change("scroll")}>{E ? "Scroll" : "스크롤"}</button>
            <button className={mode === "book" ? "on" : ""} onClick={() => change("book")}>{E ? "Book" : "책"}</button>
          </span>
        </div>
        <div className="wb-r2">
          <button className={`fs${front ? " on" : ""}`} onClick={() => (front && !(mode === "scroll" && front === "cover") ? leave() : goFront("toc"))}>{E ? "List" : "목차"}</button>
          {VERSIONS.map((v, i) => <button key={v} aria-pressed={sel.includes(i)} className={sel.includes(i) ? "on" : ""} onClick={() => toggle(i)}>{sel.includes(i) ? "✓ " : ""}{v}</button>)}
          <button className="fs" onClick={() => size(-1)} aria-label={E ? "Smaller text" : "글자 작게"}>{E ? "A" : "가"}−</button>
          <button className="fs" onClick={() => size(1)} aria-label={E ? "Larger text" : "글자 크게"}>{E ? "A" : "가"}+</button>
        </div>
      </header>

      <div className="wb-stage">
      {mode === "scroll" && (
        <div className="wb-scroll" ref={view} key="s">
          {cover}
          {notes.map((_, i) => <section key={i} data-ch={i + 1} className={data[i + 1] ? "" : "wait"}>{head(i + 1)}{body(i + 1)}</section>)}
          {end}
        </div>
      )}
      {mode === "book" && (
        <div className="bk-view wb-view" ref={view} key="b"
          onTouchStart={(e) => { tx.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; swiped.current = false; }}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - tx.current.x, dy = e.changedTouches[0].clientY - tx.current.y;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { swiped.current = true; turn(dx < 0 ? 1 : -1); }
          }}
          onClick={(e) => {
            if (swiped.current || (e.target as HTMLElement).closest("button,a") || String(getSelection() || "")) return;
            const b = e.currentTarget.getBoundingClientRect(); if (host.edge(e.clientX)) turn(e.clientX < b.left + b.width / 2 ? -1 : 1);
          }}>
          <div className="wb-flow" ref={flow} key={cur} data-ch={cur} style={{ columnWidth: Math.max(120, box.w - 2 * PAD), columnGap: 2 * PAD, width: Math.max(120, box.w - 2 * PAD), transform: `translateX(${-page * box.w}px)` }}>
            {head(cur)}{body(cur)}{cur === total && loaded && end}
          </div>
        </div>
      )}
      {!mode && <div className="wb-scroll" />}
      {mode === "book" && front && cover}
      </div>

      <footer className="wb-foot">
        {mode === "book" && (
          <div className="wb-page">
            <button onClick={() => turn(-1)} disabled={front === "cover"}>‹ {E ? "Back" : "이전"}</button>
            <span>{front ? (front === "cover" ? (E ? "Cover" : "표지") : (E ? "Contents" : "목차")) : <>{E ? `${name} ${cur}` : `${cur}${unit}`} · {page + 1} / {pages}{E ? "" : "쪽"}</>}</span>
            <button onClick={() => turn(1)} disabled={!front && cur === total && page >= pages - 1}>{E ? "Next" : "다음"} ›</button>
          </div>
        )}
        {ld && ld !== "err" && rv !== undefined
          ? <BibleListen key={L} id={idOf(L)} ch={L} host={host} verses={ld[rv].verses} voice={rv === 2 ? "en" : "ko"} version={`${E ? L : `${L}${unit}`} · ${VERSIONS[rv]}`}
              title={rv === 2 ? `${bookNameEn(book)}, chapter ${L}.` : `${book} ${L}${unit}`} prev={L > 1 ? idOf(L - 1) : undefined} next={L < total ? idOf(L + 1) : undefined} E={E} chapter={L} label={(n) => (E ? `${L}:${n}` : `${L}${unit} ${n}절`)} />
          : <div className="dock"><div className="player bible-player wb-ph">{ld === "err" ? (E ? `Could not load chapter ${L}.` : `${L}${unit} 본문을 불러오지 못했습니다.`) : (E ? "Loading…" : "불러오는 중…")}{ld === "err" && <button className="vbox-more" onClick={() => ensure(L, true)}>{E ? "Try again" : "다시 시도"}</button>}</div></div>}
      </footer>
      <VerseMenu code={code} E={E} text={(c, n) => { const d = data[c]; if (!d || d === "err") return null; for (const i of sel) { const x = d[i].verses.find((v) => v.n === n)?.text; if (x) return { x, v: i }; } return null; }} />
    </div>
  );
}
