"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Sheet from "./Sheet";
import Icon from "./Icon";
import { getMarks, markId, markRef, putMark, useMarks, type Mark } from "@/lib/marks";
import { VERSIONS } from "@/lib/biblePrefs";
import { copyText, shareText } from "@/lib/share";

export const verseShare = (id: string, m: { x: string; v: number }) => { const r = markRef(id); return `${m.x}\n- ${m.v === 2 ? r.en : r.ko} (${VERSIONS[m.v] ?? ""})`; };
type Pick = { ch: number; n: number };
export const askMenu = (p: Pick) => dispatchEvent(new CustomEvent("bible-menu", { detail: p }));
export const askBookmark = () => dispatchEvent(new Event("bible-bookmark"));

// 알림 한 줄 (되돌리기 포함)
export function useNote() {
  const [note, setNote] = useState<{ t: string; undo?: () => void } | null>(null);
  const tm = useRef<any>(0);
  const say = useCallback((t: string, undo?: () => void) => { clearTimeout(tm.current); setNote({ t, undo }); tm.current = setTimeout(() => setNote(null), 4000); }, []);
  useEffect(() => () => clearTimeout(tm.current), []);
  const view = (E: boolean) => note && <div className="mknote" role="status"><span>{note.t}</span>{note.undo && <button onClick={() => { note.undo!(); setNote(null); }}>{E ? "Undo" : "되돌리기"}</button>}</div>;
  return { say, view };
}

// 절을 길게 누르면(컴퓨터는 오른쪽 단추) 열리는 메뉴: 듣기 · 책갈피 · 마음에 든 구절 · 공유 · 복사
export default function VerseMenu({ code, chapter = 0, text, E }: { code: number; chapter?: number; text: (ch: number, n: number) => { x: string; v: number } | null; E: boolean }) {
  const [at, setAt] = useState<(Pick & { id: string; x: string; v: number }) | null>(null);
  const marks = useMarks();
  const { say, view } = useNote();
  const p = useRef({ text, chapter, code, E }); p.current = { text, chapter, code, E };
  const label = (id: string) => (E ? markRef(id).en : markRef(id).ko);

  const flip = useCallback((id: string, kind: "b" | "f", t: { x: string; v: number }) => {
    const E = p.current.E, old = getMarks()[id], m: Mark = old ? { ...old } : { v: t.v, x: t.x }, on = !m[kind];
    if (on) m[kind] = Date.now(); else delete m[kind];
    const ok = putMark(id, m), r = markRef(id), name = E ? r.en : r.ko;
    if (!ok) { say(E ? "Could not save on this device." : "이 기기에 저장하지 못했습니다."); return; }
    say(`${name} · ` + (kind === "b" ? (on ? (E ? "bookmarked" : "책갈피를 꽂았습니다") : (E ? "bookmark removed" : "책갈피를 뺐습니다")) : on ? (E ? "saved to favorites" : "마음에 든 구절에 담았습니다") : (E ? "removed from favorites" : "마음에 든 구절에서 뺐습니다")), () => putMark(id, old ?? null));
  }, [say]);

  useEffect(() => {
    const open = (q: Pick) => { const t = p.current.text(q.ch, q.n); if (t) setAt({ ...q, ...t, id: markId(p.current.code, q.ch, q.n) }); };
    const pick = (t: EventTarget | null): Pick | null => {
      const el = (t as HTMLElement)?.closest?.<HTMLElement>(".chap-row[data-v]"); if (!el) return null;
      return { ch: Number(el.closest<HTMLElement>("[data-ch]")?.dataset.ch || p.current.chapter), n: Number(el.dataset.v) };
    };
    let tm: any = 0, x0 = 0, y0 = 0, fired = 0, held = false;
    const fire = (q: Pick) => { if (Date.now() - fired < 900) return; fired = Date.now(); navigator.vibrate?.(12); open(q); };
    const ctx = (e: Event) => { const q = pick(e.target); if (!q || String(getSelection() || "")) return; e.preventDefault(); clearTimeout(tm); held = true; fire(q); };
    const ts = (e: TouchEvent) => { clearTimeout(tm); held = false; const q = pick(e.target); if (!q || e.touches.length !== 1) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; tm = setTimeout(() => { held = true; fire(q); }, 520); };
    const tv = (e: TouchEvent) => { const t = e.touches[0]; if (Math.abs(t.clientX - x0) > 9 || Math.abs(t.clientY - y0) > 9) clearTimeout(tm); };
    // 길게 누른 뒤 손을 뗄 때 생기는 '누르기'가 읽기나 메뉴 닫기로 이어지지 않게 합니다.
    const te = (e: TouchEvent) => { clearTimeout(tm); if (held && e.cancelable) e.preventDefault(); held = false; };
    const menu = (e: Event) => open((e as CustomEvent).detail);
    // 책갈피 단추: 읽어 주는 절이 보이면 그 절, 아니면 화면 맨 위의 절
    const bm = () => {
      const box = document.querySelector(".wb-scroll,.wb-view")?.getBoundingClientRect();
      const top = box?.top ?? document.querySelector(".chap-bar")?.getBoundingClientRect().bottom ?? 0, bottom = box?.bottom ?? innerHeight, L = box?.left ?? 0, R = box?.right ?? innerWidth;
      const seen = (el: Element) => { const r = el.getBoundingClientRect(); return r.top >= top - 4 && r.top < bottom - 20 && r.left >= L - 1 && r.left < R; };
      const rows = Array.from(document.querySelectorAll(".chap-row[data-v]")).filter(seen);
      const q = pick(rows.find((r) => r.classList.contains("now")) ?? rows[0] ?? null), t = q && p.current.text(q.ch, q.n);
      if (q && t) flip(markId(p.current.code, q.ch, q.n), "b", t);
    };
    document.addEventListener("contextmenu", ctx); document.addEventListener("touchstart", ts, { passive: true }); document.addEventListener("touchmove", tv, { passive: true });
    document.addEventListener("touchend", te, { passive: false }); document.addEventListener("touchcancel", te);
    addEventListener("bible-menu", menu); addEventListener("bible-bookmark", bm);
    return () => {
      clearTimeout(tm); document.removeEventListener("contextmenu", ctx); document.removeEventListener("touchstart", ts); document.removeEventListener("touchmove", tv);
      document.removeEventListener("touchend", te); document.removeEventListener("touchcancel", te); removeEventListener("bible-menu", menu); removeEventListener("bible-bookmark", bm);
    };
  }, [flip]);

  const m = at ? marks[at.id] : undefined;
  const close = useCallback(() => setAt(null), []);
  const share = async () => { if (!at) return; const r = await shareText(verseShare(at.id, at)); close(); if (r !== "shared") say(r === "copied" ? (E ? "Copied." : "복사했습니다. 카카오톡에 붙여 넣으세요.") : (E ? "Could not copy." : "복사하지 못했습니다.")); };
  const copy = async () => { if (!at) return; const ok = await copyText(verseShare(at.id, at)); close(); say(ok ? (E ? "Copied." : "복사했습니다") : (E ? "Could not copy." : "복사하지 못했습니다")); };
  return (
    <div className="vmenu">
      <Sheet open={!!at} title={at ? label(at.id) : ""} onClose={close}>
        {at && (<>
          <p className="vm-text">{at.x}</p>
          <div className="vm-acts">
            <button onClick={() => { close(); dispatchEvent(new CustomEvent("bible-play", { detail: { ch: at.ch, n: at.n } })); }}><Icon name="play" />{E ? "Listen from here" : "여기서부터 듣기"}</button>
            <button className={m?.b ? "bm on" : "bm"} onClick={() => { flip(at.id, "b", at); close(); }}><Icon name="bookmark" />{m?.b ? (E ? "Remove bookmark" : "책갈피 빼기") : (E ? "Bookmark" : "책갈피 꽂기")}</button>
            <button className={m?.f ? "fv on" : "fv"} onClick={() => { flip(at.id, "f", at); close(); }}><Icon name="heart" />{m?.f ? (E ? "Remove from favorites" : "마음에 든 구절에서 빼기") : (E ? "Save to favorites" : "마음에 든 구절에 담기")}</button>
            <button onClick={share}><Icon name="chat" />{E ? "Share" : "카카오톡 등으로 공유하기"}</button>
            <button onClick={copy}><Icon name="copy" />{E ? "Copy" : "복사하기"}</button>
          </div>
        </>)}
      </Sheet>
      {view(E)}
    </div>
  );
}
