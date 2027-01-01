"use client";
import { tts } from "@/lib/tts";
import { useState } from "react";
import Link from "next/link";
import Sheet from "./Sheet";
import type { BookInfo } from "@/lib/bookInfo";

// 본문 아래 한 줄: "미가 · BC 700년대 · 남유다  소개 ›" + 해당 장 요약.
// 누르면 책 소개, 개요 영상(바이블프로젝트), 흐름·인물·대표 구절, 장별 요약이 열립니다.
export default function BookIntro({ info }: { info: BookInfo | null }) {
  const [open, setOpen] = useState(false);
  if (!info) return null;
  const { book, unit, chapters, intro: x, notes } = info;
  const close = () => setOpen(false);
  return (
    <div className="l-ko">
      <button className="intro-line" onClick={() => setOpen(true)}>
        <span className="il-top"><b>{book}</b><span>{x.time} · {x.place}</span><i>소개 ›</i></span>
        {chapters.map((c) => notes[c - 1] && <em key={c}><b>{c}{unit}</b> {notes[c - 1]}</em>)}
      </button>
      <Sheet open={open} title={`${book} 소개`} onClose={close}>
        <BookIntroBody info={info} />
      </Sheet>
    </div>
  );
}

// 소개 창 내용 (설교·큐티의 소개 창, 성경 읽기 화면에서 함께 씀)
export function BookIntroBody({ info, showNow = true, expand = false }: { info: BookInfo; showNow?: boolean; expand?: boolean }) {
  const [video, setVideo] = useState("");
  const { code, unit, chapters, intro: x, notes, extra, videos } = info;
  const now = (p: number, q: number) => chapters.some((c) => c >= p && c <= q);
  return (
        <div className="intro-body">
      {showNow && chapters.map((c) => notes[c - 1] && <p key={c} className="intro-now"><b>{c}{unit}</b> {notes[c - 1]}</p>)}
      <p className="intro-theme">{x.theme}</p>
      <p className="intro-about">{x.about}</p>
      <dl className="intro-facts">
        <dt>누가</dt><dd>{x.who}</dd>
        <dt>언제</dt><dd>{x.time}<br />{x.when}</dd>
        <dt>어디</dt><dd>{x.place}</dd>
        <dt>누구에게</dt><dd>{x.to}</dd>
      </dl>
      {video && (
        <div className="intro-player">
          <iframe src={`https://www.youtube-nocookie.com/embed/${video}?autoplay=1&playsinline=1&rel=0`} title="개요 영상" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
          <a className="intro-yt" href={`https://www.youtube.com/watch?v=${video}`} target="_blank" rel="noreferrer">영상이 안 나오면 유튜브에서 열기</a>
        </div>
      )}
      {videos.map(([id, label, len]) => (
        <button key={id} className="intro-video" onClick={() => { tts.cancel(); setVideo(id); }}>
          <svg viewBox="0 0 28 20" width="28" height="20" aria-hidden="true"><rect width="28" height="20" rx="5" fill="#D8232A" /><path d="M11 5.5v9l8-4.5z" fill="#fff" /></svg>
          <span>{label ? `${label} ` : ""}개요 영상 보기</span><small>{len}</small>
        </button>
      ))}
      {extra && (
        <details className="intro-more" open={expand}>
          <summary>책의 흐름, 인물, 대표 구절</summary>
          <h3>흐름</h3>
          <ol className="intro-rows">{extra.flow.map(([p, q, t]) => <li key={p} className={now(p, q) ? "now" : ""}><span>{p === q ? p : `${p}–${q}`}{unit}</span><div>{t}</div></li>)}</ol>
          <h3>인물</h3><p>{extra.people}</p>
          <h3>대표 구절</h3><p><b>{extra.ref}</b> {extra.key}</p>
        </details>
      )}
      {notes.length > 0 && (
        <details className="intro-more" open={expand}>
          <summary>장별 요약 ({notes.length}{unit})</summary>
          <p className="muted small">장을 누르면 성경 본문을 볼 수 있습니다.</p>
          <ol className="intro-rows">{notes.map((t, i) => <li key={i} className={`go${now(i + 1, i + 1) ? " now" : ""}`}><Link href={`/bible/${code}/${i + 1}`} prefetch={false}><span>{i + 1}{unit}</span><div>{t}</div><i>›</i></Link></li>)}</ol>
        </details>
      )}
      <p className="intro-note">저자와 연대는 전통적인 견해를 따른 대략의 내용이며, 학자마다 다르게 보기도 합니다.<br />장별 요약과 자세한 내용은 <a href="https://tyndaleopenresources.com" target="_blank" rel="noreferrer">Tyndale Open Study Notes</a>(© Tyndale House Publishers, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.ko" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>)를 참고해 한국어로 새로 요약했고, 같은 조건으로 공개합니다. 영상은 바이블프로젝트 한국어 유튜브입니다.</p>
    </div>
  );
}
