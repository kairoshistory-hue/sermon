"use client";
import { useEffect, useRef, useState } from "react";

// 이어 읽기의 표지와 목차 (큐티 · 성경 함께 씀).
// 책: 표지 → 목차 두 쪽 / 스크롤: 본문 맨 위에 붙어 표지 → 목차 → 본문이 누르지 않아도 이어집니다.
export type Front = "cover" | "toc" | null;
export type TocRow = { head: string; text?: string; sub?: string };

const LONG = 25, SHORT = 10; // 스크롤에서 긴 목차(시편 등)는 접어 두고, 목차 단추로 오면(asked) 펼칩니다.
export default function BookFront({ at, paged, asked, qt, kicker, title, meta, theme, rows, cur, resume, onPick, onResume, onTurn, E }: {
  at: "cover" | "toc"; paged: boolean; asked: boolean; qt?: boolean; kicker: string; title: string; meta: string; theme?: string; rows: TocRow[];
  cur: number; resume: boolean; onPick: (i: number) => void; onResume: () => void; onTurn: (d: number) => void; E: boolean;
}) {
  const box = useRef<HTMLDivElement>(null), t = useRef({ x: 0, y: 0 }), swiped = useRef(false);
  const [all, setAll] = useState(false);
  const cut = !paged && !all && !asked && rows.length > LONG;
  // 목차를 열면 읽던 줄이 보이게
  useEffect(() => {
    const v = box.current; if (!v || !paged) return;
    if (at === "cover") { v.scrollTop = 0; return; }
    const toc = v.querySelector<HTMLElement>(".toc"), row = v.querySelector<HTMLElement>("li.now");
    if (!toc) return;
    const r = row && resume ? row.offsetTop - v.clientHeight / 2 : 0;
    v.scrollTop = Math.max(0, r);
  }, [at, paged]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={`wb-front${paged ? "" : " flowing"}${qt ? " qt-front" : ""}`} ref={box}
      onTouchStart={(e) => { t.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; swiped.current = false; }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - t.current.x, dy = e.changedTouches[0].clientY - t.current.y;
        if (paged && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { swiped.current = true; onTurn(dx < 0 ? 1 : -1); }
      }}>
      {(!paged || at === "cover") && (
        <section className="cover" onClick={() => { if (paged && !swiped.current) onTurn(1); }}>
          {!qt && <span className="logo-tile"><img src="/onnuri-logo.png" alt="" /></span>}
          <p className="kicker">{kicker}</p>
          {qt && <p className="qt-name">{E ? "Living Life" : "생명의 삶"}</p>}
          <h1>{title}</h1>
          <p className="cmeta">{meta}</p>
          {theme && <p className="ctheme">{theme}</p>}
          <p className="chint">{paged ? (E ? "Swipe or tap for the contents" : "옆으로 넘기거나 누르면 목차가 나옵니다.") : (E ? "Scroll down to read" : "아래로 내리면 목차와 본문이 이어집니다.")}</p>
        </section>
      )}
      {(!paged || at === "toc") && (
        <section className="toc">
          <h2>{E ? "Contents" : "목차"}</h2>
          {resume && <button className="toc-go" onClick={onResume}>{E ? `Continue at ${rows[cur].head}` : `읽던 곳으로 · ${rows[cur].head}`} ›</button>}
          <ol>
            {(cut ? rows.slice(0, SHORT) : rows).map((r, i) => (
              <li key={i} className={resume && i === cur ? "now" : ""}>
                <button onClick={() => { if (!swiped.current) onPick(i); }}><b>{r.head}</b><span>{r.text}{r.sub && <small>{r.sub}</small>}</span></button>
              </li>
            ))}
          </ol>
          {cut && <button className="vbox-more" onClick={() => setAll(true)}>{E ? `Show all ${rows.length}` : `목차 ${rows.length}개 모두 보기`}</button>}
        </section>
      )}
    </div>
  );
}
