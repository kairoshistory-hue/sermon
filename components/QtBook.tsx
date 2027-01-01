"use client";
import { tts } from "@/lib/tts";
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import BookFront, { type Front } from "./BookFront";
import Icon from "./Icon";
import { mdEn, mdKo } from "./qtMd";
import { useLang } from "@/lib/lang";
import { bookNameEn, passageEn } from "@/lib/i18n";
import { useBiblePrefs } from "@/lib/biblePrefs";
import { useBg } from "@/lib/bg";
import { loadBible } from "@/lib/bibleClient";
import { blocksOf, chunk, textOf } from "@/lib/qtSpeech";
import { loadQtSpot, saveQtSpot } from "@/lib/qtSpot";

// 한 책의 큐티 이어 읽기: 스크롤(세로) / 책(가로로 넘기기). 하루치가 한 단원입니다.
export type QtBookDay = { date: string; title: string; passage: string; video: boolean; content: string; en?: { title: string; content: string }; refs: string[] };
type Mode = "scroll" | "book";
const PAD = 20, EDGE = 0.17, HOLD = 7000;
const RATES = [0.7, 0.85, 1, 1.15, 1.3, 1.5, 1.75, 2];

const Day = memo(function Day({ q, E }: { q: QtBookDay; E: boolean }) {
  const en = E && q.en;
  return (
    <>
      <header className="qb-head">
        <p className="qb-ref">{E ? passageEn(q.passage) : q.passage}</p>
        <h2>{en ? en.title : q.title}</h2>
        <p className="qb-date">{q.date.replace(/-/g, ".")} · <Link href={`/qt/${q.date}`} prefetch={false}>{E ? (q.video ? "Open this day (video)" : "Open this day") : (q.video ? "그날 큐티와 영상" : "그날 큐티")} ›</Link></p>
      </header>
      <div className="qt-body"><ReactMarkdown components={en ? mdEn : mdKo}>{en ? en.content : q.content}</ReactMarkdown></div>
    </>
  );
});

// 하루치 안의 문단 목록 (0 = 머리글)
const listOf = (root: Element | null | undefined): HTMLElement[] => {
  const h = root?.querySelector<HTMLElement>(".qb-head"), b = root?.querySelector(".qt-body");
  return h && b ? [h, ...blocksOf(b)] : [];
};

export default function QtBook({ code, book, unit, days }: { code: number; book: string; unit: string; days: QtBookDay[] }) {
  const E = useLang() === "en";
  const { fs, size } = useBiblePrefs();
  const last = days.length - 1;
  const [mode, setMode] = useState<Mode | null>(null);
  const [cur, setCur] = useState(0);
  const [front, setFront] = useState<Front>(null); // 표지 · 목차
  const [near, setNear] = useState<Set<number>>(new Set()); // 스크롤: 화면 가까이 와서 펼친 날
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
  const spot = useRef({ d: 0, i: 0, o: 0 });
  const toEnd = useRef(false);             // 책: 앞날로 넘어가 마지막 쪽을 펴는 중
  const top = useRef(20);                  // 스크롤: 기준 문단의 화면 위치
  const settle = useRef(true);             // 스크롤: 찾아간 자리를 손대기 전까지 지킴
  const st = useRef({ mode, cur, page, pages, E }); st.current = { mode, cur, page, pages, E };

  const root = useCallback((d: number) => view.current?.querySelector(`[data-d="${d}"]`), []);
  const keep = useCallback((d: number, i: number, o = 0) => { spot.current = { d, i, o }; setCur(d); saveQtSpot(code, { date: days[d].date, i, o }); }, [code, days]);
  const open = useCallback((d: number) => setNear((s) => (s.has(d) ? s : new Set(s).add(d))), []);

  // ── 열 때: 주소(?d=날짜) → 읽던 곳 → 처음
  useEffect(() => {
    const q = new URLSearchParams(location.search), s = loadQtSpot(code);
    const a = days.findIndex((x) => x.date === q.get("d")), b = days.findIndex((x) => x.date === s?.date);
    const at = a >= 0 && s?.date !== days[a].date ? { d: a, i: 0, o: 0 } : b >= 0 && s ? { d: b, i: s.i, o: s.o } : { d: 0, i: 0, o: 0 };
    const v = q.get("view"); let m: Mode = "scroll";
    try { if ((v || localStorage.getItem("bibleView")) === "book") m = "book"; if (v) localStorage.setItem("bibleView", m); } catch {}
    if (q.get("front") || (a < 0 && b < 0)) putFront("cover");
    spot.current = at; setCur(at.d); open(at.d); setMode(m);
    const o = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = o; };
  }, [code, days, open]);
  const change = (m: Mode) => {
    if (m === mode) return;
    top.current = 20; settle.current = true; toEnd.current = false; open(spot.current.d); setMode(m);
    try { localStorage.setItem("bibleView", m); } catch {}
  };

  useLayoutEffect(() => {
    const v = view.current; if (!v) return;
    const up = () => setBox((b) => (b.w === v.clientWidth && b.h === v.clientHeight ? b : { w: v.clientWidth, h: v.clientHeight }));
    up(); const ro = new ResizeObserver(up); ro.observe(v); return () => ro.disconnect();
  }, [mode]);

  // ── 책: 쪽 계산
  const pageOf = useCallback((x: Element) => {
    const f = flow.current; if (!f || !box.w) return 0;
    return Math.max(0, Math.floor((x.getBoundingClientRect().left - f.getBoundingClientRect().left + 4) / box.w));
  }, [box.w]);
  // 그 쪽에서 시작하는 첫 문단. 없으면(긴 문단의 중간) 그 문단과 넘긴 쪽 수.
  const spotOn = useCallback((d: number, pg: number) => {
    const p = listOf(flow.current).map(pageOf); let i = p.indexOf(pg);
    if (i >= 0) return { d, i, o: 0 };
    i = Math.max(0, p.filter((x) => x < pg).length - 1);
    return { d, i, o: pg - (p[i] ?? 0) };
  }, [pageOf]);

  // 성경 구절이 채워지거나 글자 크기가 바뀌어도 보던 자리를 지킵니다.
  const place = useCallback(() => {
    const s = spot.current;
    if (st.current.mode === "book") {
      const f = flow.current; if (!f || !box.w) return;
      const n = Math.max(1, Math.round((f.scrollWidth + 2 * PAD) / box.w)); setPages(n);
      if (toEnd.current) { const z = spotOn(s.d, n - 1); setPage(n - 1); keep(z.d, z.i, z.o); return; }
      const x = listOf(f)[s.i]; setPage(Math.min(n - 1, x ? pageOf(x) + s.o : 0));
    } else if (!fr.current) {
      const v = view.current, r = root(s.d), x = listOf(r)[s.i] ?? r; if (!v || !x) return;
      const g = x.getBoundingClientRect().top - v.getBoundingClientRect().top - top.current;
      if (Math.abs(g) > 1) v.scrollTop += g;
    }
  }, [box.w, keep, pageOf, root, spotOn]);
  useLayoutEffect(() => {
    if (!mode || !view.current) return;
    place();
    const mo = new MutationObserver(place); mo.observe(view.current, { childList: true, subtree: true });
    let dead = false; const fo = (document as any).fonts;
    if (fo && fo.status !== "loaded") fo.ready.then(() => { if (!dead) place(); });
    return () => { dead = true; mo.disconnect(); };
  }, [mode, fs, box, E, near, place]);
  useLayoutEffect(() => { if (mode === "book") place(); }, [cur]); // eslint-disable-line react-hooks/exhaustive-deps
  // 다음 날 구절을 미리 받아 둡니다.
  useEffect(() => { if (mode === "book") days[cur + 1]?.refs.forEach((p) => loadBible(p).catch(() => {})); }, [mode, cur, days]);

  useLayoutEffect(() => {
    const v = view.current; if (mode !== "scroll" || !v || !fr.current) return;
    const t = v.getBoundingClientRect().top, y = (x?: Element | null) => (x ? x.getBoundingClientRect().top - t + v.scrollTop : 0);
    const now = v.querySelector(".toc li.now");
    v.scrollTop = fr.current === "cover" ? 0 : Math.max(y(v.querySelector(".toc")), now ? y(now) - v.clientHeight / 2 : 0); settle.current = false;
  }, [mode, ask]);
  // ── 스크롤
  const capture = useCallback(() => {
    const v = view.current; if (!v || settle.current || st.current.mode !== "scroll") return;
    const t = v.getBoundingClientRect().top;
    const secs = Array.from(v.querySelectorAll<HTMLElement>("[data-d]"));
    const sec = secs.find((s) => s.getBoundingClientRect().bottom > t + 30) ?? secs[secs.length - 1]; if (!sec) return;
    // 첫 본문이 아직 화면 위쪽에 닿지 않았으면 표지·목차를 보는 중
    if (secs[0] && secs[0].getBoundingClientRect().top > t + 30) { putFront(v.scrollTop < v.clientHeight / 2 ? "cover" : "toc"); return; }
    if (fr.current) putFront(null);
    const l = listOf(sec), i = Math.max(0, l.findIndex((x) => x.getBoundingClientRect().bottom > t + 12));
    top.current = (l[i] ?? sec).getBoundingClientRect().top - t;
    keep(Number(sec.dataset.d), i);
  }, [keep, putFront]);
  useEffect(() => {
    const v = view.current; if (mode !== "scroll" || !v) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) open(Number((e.target as HTMLElement).dataset.d)); }), { root: v, rootMargin: "1200px 0px" });
    v.querySelectorAll("[data-d]").forEach((s) => io.observe(s));
    let f = 0; const on = () => { cancelAnimationFrame(f); f = requestAnimationFrame(capture); };
    const free = () => { settle.current = false; };
    v.addEventListener("scroll", on, { passive: true });
    v.addEventListener("wheel", free, { passive: true }); v.addEventListener("touchmove", free, { passive: true });
    v.addEventListener("pointerdown", free); addEventListener("keydown", free);
    return () => { io.disconnect(); cancelAnimationFrame(f); v.removeEventListener("scroll", on); v.removeEventListener("wheel", free); v.removeEventListener("touchmove", free); v.removeEventListener("pointerdown", free); removeEventListener("keydown", free); };
  }, [mode, capture, open]);

  // ── 어느 날(문단)로 가기
  const show = useCallback((d: number, i = 0) => {
    toEnd.current = false; top.current = 20; settle.current = true; open(d);
    if (st.current.mode === "book" && st.current.cur !== d) { setPage(0); setPages(1); }
    keep(d, i); place();
  }, [keep, open, place]);

  const hold = useRef(0); // 직접 넘기거나 스크롤하면 잠시 따라가지 않습니다.
  const flip = useCallback((k: number) => {
    const s = st.current, p = s.page + k; hold.current = Date.now() + HOLD; toEnd.current = false;
    if (p >= 0 && p < s.pages) { const z = spotOn(s.cur, p); setPage(p); keep(z.d, z.i, z.o); return; }
    const d = s.cur + k; if (d < 0 || d > last) return;
    setPage(0); setPages(1); keep(d, 0); toEnd.current = k < 0;
  }, [keep, last, spotOn]);
  const leave = () => { putFront(null); if (st.current.mode === "scroll") show(spot.current.d, spot.current.i); };
  // 넘기기: 표지 → 목차 → 본문
  const turn = useCallback((k: number) => {
    if (front === "cover") { if (k > 0) putFront("toc"); return; }
    if (front === "toc") { if (k < 0) putFront("cover"); else { putFront(null); show(0); } return; }
    if (k < 0 && st.current.cur === 0 && st.current.page === 0) { putFront("toc"); return; }
    flip(k);
  }, [front, flip, show, putFront]);
  useEffect(() => {
    if (mode !== "book") return;
    const k = (e: KeyboardEvent) => { if ((e.target as HTMLElement).tagName === "SELECT") return; if (e.key === "ArrowRight") turn(1); if (e.key === "ArrowLeft") turn(-1); };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k);
  }, [mode, turn]);

  // ── 읽어 주기: 문단마다 읽고, 하루치가 끝나면 다음 날로 이어집니다.
  const [on, setOn] = useState(false);
  const [used, setUsed] = useState(false);
  const [rd, setRd] = useState(0);
  const [rate, setRate] = useState(1);
  const [msg, setMsg] = useState("");
  const tok = useRef(0), pos = useRef({ d: 0, i: 0, c: 0 }), rr = useRef(1), lock = useRef<any>(null), playing = useRef(false);
  rr.current = rate;
  const mark = useCallback((x?: HTMLElement | null) => { document.querySelectorAll(".qb .speaking").forEach((e) => { if (e !== x) e.classList.remove("speaking"); }); x?.classList.add("speaking"); }, []);
  const awake = useCallback((want: boolean) => {
    playing.current = want;
    if (!want) { lock.current?.release?.().catch(() => {}); lock.current = null; return; }
    if (lock.current || document.visibilityState !== "visible") return;
    (navigator as any).wakeLock?.request("screen").then((l: any) => {
      if (!playing.current) { l.release().catch(() => {}); return; }
      lock.current = l; l.addEventListener("release", () => { if (lock.current === l) lock.current = null; });
    }).catch(() => {});
  }, []);
  const stop = useCallback(() => { tok.current++; tts.cancel(); setOn(false); awake(false); }, [awake]);
  useEffect(() => {
    const r = Number(localStorage.getItem("rate")); if (RATES.includes(r)) setRate(r);
    const v = () => { if (document.visibilityState === "visible" && playing.current) awake(true); };
    document.addEventListener("visibilitychange", v);
    return () => { document.removeEventListener("visibilitychange", v); tok.current++; tts.cancel(); awake(false); };
  }, [awake]);
  useEffect(() => { stop(); setUsed(false); mark(null); }, [E, stop, mark]);

  // 읽는 곳이 보이게. 긴 문단이 다음 쪽으로 이어지면 읽은 만큼(frac) 쪽도 따라 넘깁니다.
  const follow = useCallback((d: number, i: number, x: HTMLElement, frac: number) => {
    if (Date.now() < hold.current) return;
    const v = view.current; if (!v) return;
    if (st.current.mode === "book") {
      const rs = Array.from(x.getClientRects()), sum = rs.reduce((a, r) => a + r.height, 0); let k = 0, acc = 0;
      while (k < rs.length - 1 && acc + rs[k].height <= sum * frac + 1) acc += rs[k++].height;
      const p = pageOf(x) + k;
      if (p !== st.current.page) { toEnd.current = false; const z = spotOn(d, p); setPage(p); keep(z.d, z.i, z.o); }
      return;
    }
    const a = x.getBoundingClientRect(), b = v.getBoundingClientRect(), y = a.top + a.height * frac;
    if (y < b.top || y > b.bottom - 90 || (!frac && a.bottom > b.bottom)) { settle.current = false; v.scrollTo({ top: v.scrollTop + y - b.top - 50, behavior: "smooth" }); }
  }, [keep, pageOf, spotOn]);

  const run = useCallback((d: number, i: number, c: number, t: number, tries = 0) => {
    if (t !== tok.current) return;
    if (d > last) { stop(); setUsed(false); mark(null); setMsg(st.current.E ? "Finished." : "끝까지 읽었습니다."); return; }
    pos.current = { d, i, c }; setRd(d);
    const again = () => { setTimeout(() => run(d, i, c, t, tries + 1), 250); };
    const r = root(d);
    if (!r || !r.querySelector(".qt-body")) { // 아직 펼치지 않은 날
      if (tries > 20) { stop(); return; }
      if (st.current.mode === "book" || !r) show(d, i); else open(d);
      again(); return;
    }
    const l = listOf(r);
    if (i >= l.length) { run(d + 1, 0, 0, t); return; }
    const x = l[i];
    if (x.querySelector("[data-wait]") && tries < 24) { again(); return; } // 성경 구절을 받는 중
    const E = st.current.E;
    const parts = chunk(i === 0 ? `${x.querySelector(".qb-ref")?.textContent}. ${x.querySelector("h2")?.textContent}.` : textOf(x));
    if (c >= parts.length || x.querySelector("[data-err]")) { run(d, i + 1, 0, t); return; } // 못 불러온 구절은 건너뜀
    const whole = parts.join("").length || 1;
    mark(x); follow(d, i, x, parts.slice(0, c).join("").length / whole);
    const u = new SpeechSynthesisUtterance(parts[c]);
    u.lang = E ? "en-US" : "ko-KR"; u.rate = rr.current;
    const v = tts.getVoices().find((k) => k.lang.toLowerCase().startsWith(E ? "en" : "ko")); if (v) u.voice = v;
    u.onend = () => run(d, i, c + 1, t);
    u.onerror = (e) => { if (e.error !== "interrupted" && e.error !== "canceled" && t === tok.current) stop(); };
    tts.speak(u);
    tts.ahead([...parts.slice(c + 1), ...l.slice(i + 1, i + 7).flatMap((k) => chunk(textOf(k)))], u.lang);
  }, [follow, last, mark, open, root, show, stop]);
  const start = useCallback((d: number, i: number, c = 0) => {
    if (!("speechSynthesis" in window)) { setMsg(st.current.E ? "This browser does not support read-aloud." : "이 브라우저는 음성 읽기를 지원하지 않습니다."); return; }
    tok.current++; tts.cancel(); setMsg(""); setUsed(true); setOn(true); awake(true); hold.current = 0;
    const t = tok.current; setTimeout(() => run(d, i, c, t), 60);
  }, [awake, run]);
  const play = () => { if (!on && fr.current) leave(); if (on) { stop(); return; } if (used) { const p = pos.current; start(p.d, p.i, p.c); return; } start(spot.current.d, spot.current.i + (spot.current.o ? 1 : 0)); };
  const jump = (k: number) => {
    const p = used ? pos.current : { d: spot.current.d, i: spot.current.i };
    const n = listOf(root(p.d)).length;
    if (k < 0 && p.i === 0) { if (p.d > 0) start(p.d - 1, 0); else start(0, 0); return; }
    if (k > 0 && n && p.i >= n - 1) { if (p.d < last) start(p.d + 1, 0); return; }
    start(p.d, p.i + k);
  };
  const speed = (k: number) => {
    const n = RATES[Math.min(Math.max(RATES.indexOf(rate) + k, 0), RATES.length - 1)]; setRate(n); rr.current = n;
    try { localStorage.setItem("rate", String(n)); } catch {}
    if (on) { const p = pos.current; start(p.d, p.i, p.c); }
  };
  const again = () => { const q = pos.current; start(q.d, q.i, q.c); };
  useBg(on, { title: E && days[rd].en ? days[rd].en!.title : days[rd].title, sub: days[rd].passage, play: again, pause: stop, next: () => jump(1), prev: () => jump(-1), resume: again });
  const quit = () => { stop(); setUsed(false); mark(null); };

  const tx = useRef({ x: 0, y: 0 }), swiped = useRef(false);
  const tap = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement;
    if (swiped.current || t.closest("button,a") || String(getSelection() || "")) return;
    const b = e.currentTarget.getBoundingClientRect();
    if (mode === "book" && (e.clientX < b.left + b.width * EDGE || e.clientX > b.right - b.width * EDGE)) { turn(e.clientX < b.left + b.width / 2 ? -1 : 1); return; }
    if (!used) return; // 듣는 중에 문단을 누르면 거기부터
    const r = t.closest<HTMLElement>("[data-d]"), i = listOf(r).findIndex((x) => x.contains(t));
    if (r && i >= 0) start(Number(r.dataset.d), i);
  };
  const ref = (q: QtBookDay) => (E ? passageEn(q.passage) : q.passage);
  const short = (d: number) => days[d].passage.split(" ").slice(1).join(" ");
  const name = E ? bookNameEn(book) : book;
  const dates = days.map((q) => q.date.replace(/-/g, ".")).sort();
  const end = <p className="qb-end">{E ? `This is the last ${name} QT so far. New ones are added here.` : `${book} 큐티는 여기까지입니다. 새로 올라오면 이 뒤에 이어집니다.`}</p>;

  const cover = <BookFront at={front ?? "cover"} asked={ask > 0} qt paged={mode === "book"} E={E} kicker={E ? "Daily QT" : "매일 큐티"} title={name}
        meta={`${E ? `${days.length} days` : `${days.length}일치`} · ${dates[0]} – ${dates[dates.length - 1]}`}
        rows={days.map((q) => ({ head: q.passage.split(" ").slice(1).join(" "), text: E && q.en ? q.en.title : q.title, sub: q.date.replace(/-/g, ".") }))}
        cur={cur} resume={(mode === "book" || (!!front && jumped.current)) && (spot.current.d > 0 || spot.current.i > 0 || spot.current.o > 0)} onTurn={turn} onResume={leave}
        onPick={(i) => { hold.current = Date.now() + HOLD; putFront(null); show(i); }} />;

  return (
    <div className="bookroot wb qb">
      <header className="wb-head">
        <div className="wb-r1">
          <Link href="/qt" className="wb-x" aria-label={E ? "Close" : "닫기"}>✕</Link>
          <select value={cur} onChange={(e) => { hold.current = Date.now() + HOLD; putFront(null); show(Number(e.target.value)); }} aria-label={E ? "Choose a day" : "본문 고르기"}>
            {days.map((q, i) => <option key={q.date} value={i}>{ref(q)} · {q.date.slice(5).replace("-", ".")}</option>)}
          </select>
          <span className="wb-mode" role="group" aria-label={E ? "View" : "보기 방식"}>
            <button className={mode === "scroll" ? "on" : ""} onClick={() => change("scroll")}>{E ? "Scroll" : "스크롤"}</button>
            <button className={mode === "book" ? "on" : ""} onClick={() => change("book")}>{E ? "Book" : "책"}</button>
          </span>
        </div>
        <div className="wb-r2">
          <button className={`fs${front ? " on" : ""}`} onClick={() => (front && !(mode === "scroll" && front === "cover") ? leave() : goFront("toc"))}>{E ? "List" : "목차"}</button>
          <span className="qb-name">{E ? `${name} QT · ${cur + 1} of ${days.length} days` : `${book} 큐티 · ${days.length}일치 중 ${cur + 1}번째`}</span>
          <button className="fs" onClick={() => size(-1)} aria-label={E ? "Smaller text" : "글자 작게"}>{E ? "A" : "가"}−</button>
          <button className="fs" onClick={() => size(1)} aria-label={E ? "Larger text" : "글자 크게"}>{E ? "A" : "가"}+</button>
        </div>
      </header>

      <div className="wb-stage">
      {mode === "scroll" && (
        <div className="wb-scroll" ref={view} key="s" style={{ fontSize: fs }} onClick={tap} onTouchStart={() => { swiped.current = false; }}
          onTouchMove={() => { hold.current = Date.now() + HOLD; }} onWheel={() => { hold.current = Date.now() + HOLD; }}>
          {cover}
          {days.map((q, i) => <section key={q.date} data-d={i} className={near.has(i) ? "" : "wait"}>{near.has(i) ? <Day q={q} E={E} /> : <p className="muted">{ref(q)}</p>}</section>)}
          {end}
        </div>
      )}
      {mode === "book" && (
        <div className="bk-view wb-view" ref={view} key="b" onClick={tap}
          onTouchStart={(e) => { tx.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; swiped.current = false; }}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - tx.current.x, dy = e.changedTouches[0].clientY - tx.current.y;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { swiped.current = true; turn(dx < 0 ? 1 : -1); }
          }}>
          <div className="wb-flow" ref={flow} key={cur} data-d={cur} style={{ fontSize: fs, columnWidth: Math.max(120, box.w - 2 * PAD), columnGap: 2 * PAD, width: Math.max(120, box.w - 2 * PAD), transform: `translateX(${-page * box.w}px)` }}>
            <Day q={days[cur]} E={E} />{cur === last && end}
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
            <span>{front ? (front === "cover" ? (E ? "Cover" : "표지") : (E ? "Contents" : "목차")) : <>{short(cur)} · {page + 1} / {pages}{E ? "" : "쪽"}</>}</span>
            <button onClick={() => turn(1)} disabled={!front && cur === last && page >= pages - 1}>{E ? "Next" : "다음"} ›</button>
          </div>
        )}
        <div className="dock"><div className="player bible-player">
          <button onClick={() => jump(-1)} aria-label={E ? "Previous paragraph" : "이전 문단"}><Icon name="back" /></button>
          <button className="play" onClick={play} aria-label={on ? (E ? "Pause" : "일시정지") : (E ? "Listen" : "듣기")}><Icon name={on ? "pause" : "play"} /></button>
          <button onClick={() => jump(1)} aria-label={E ? "Next paragraph" : "다음 문단"}><Icon name="forward" /></button>
          <span className="bp-info">{msg || <><b>{used ? short(rd) : E ? "Listen" : "듣기"}</b>{used ? (on ? (E ? "Reading" : "읽는 중") : (E ? "Paused" : "멈춤")) : (E ? "Goes on to the next day" : "다음 날로 이어집니다")}</>}</span>
          <span className="bp-rate"><button onClick={() => speed(-1)} aria-label={E ? "Slower" : "느리게"}>−</button><b>{rate}×</b><button onClick={() => speed(1)} aria-label={E ? "Faster" : "빠르게"}>+</button></span>
          {used && <button onClick={quit} aria-label={E ? "Stop" : "듣기 끄기"}><Icon name="close" /></button>}
        </div></div>
      </footer>
    </div>
  );
}
