"use client";
import { tts } from "@/lib/tts";
import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import TabIcon from "./TabIcon";
import { useLang } from "@/lib/lang";
import { useBg } from "@/lib/bg";
import { blocksOf, chunk, textOf } from "@/lib/qtSpeech";

// 큐티 본문 읽어 주기(설교 '듣기'와 같은 방식).
// 화면에 보이는 언어의 본문(.qt-body)을 문단별로 읽고, 읽는 문단을 표시합니다.
// 성경 구절 상자(.vbox)도 불러온 구절 그대로 읽습니다.
const RATES = [0.7, 0.85, 1, 1.15, 1.3, 1.5, 1.75, 2];

// 지금 보이는 본문에서 읽을 문단(요소) 목록
function collect(): HTMLElement[] {
  const body = Array.from(document.querySelectorAll<HTMLElement>(".qt-body")).find((e) => e.offsetParent !== null);
  return body ? blocksOf(body).filter((e) => e.innerText.trim()) : [];
}

export default function QtListen({ title, titleEn, sub }: { title: string; titleEn?: string; sub?: string }) {
  const lang = useLang();
  const E = lang === "en";
  const [supported, setSupported] = useState(true);
  const [listen, setListen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [cur, setCur] = useState(0);
  const [total, setTotal] = useState(0);
  const [rate, setRate] = useState(1);
  const tok = useRef(0), pos = useRef({ b: 0, c: 0 }), rateRef = useRef(1), els = useRef<HTMLElement[]>([]);
  rateRef.current = rate;

  useEffect(() => {
    if (!("speechSynthesis" in window)) setSupported(false);
    const r = Number(localStorage.getItem("rate")); if (r) setRate(r);
    return () => { tts.cancel(); };
  }, []);
  useEffect(() => { try { localStorage.setItem("rate", String(rate)); } catch {} }, [rate]);
  // 언어를 바꾸면 읽기를 멈춥니다.
  useEffect(() => { tok.current++; tts.cancel(); setPlaying(false); setListen(false); mark(-1); }, [lang]);

  const mark = (i: number) => els.current.forEach((e, k) => e.classList.toggle("speaking", k === i));

  const run = useCallback((b: number, c: number, t: number) => {
    if (t !== tok.current) return;
    const list = els.current;
    if (b >= list.length) { setPlaying(false); mark(-1); return; }
    const parts = chunk(textOf(list[b]));
    if (!parts.length || c >= parts.length) { run(b + 1, 0, t); return; }
    pos.current = { b, c }; setCur(b); mark(b);
    if (c === 0) list[b].scrollIntoView({ block: "center", behavior: "smooth" });
    const u = new SpeechSynthesisUtterance(parts[c]);
    u.lang = E ? "en-US" : "ko-KR"; u.rate = rateRef.current;
    const v = tts.getVoices().find((x) => x.lang.toLowerCase().startsWith(E ? "en" : "ko")); if (v) u.voice = v;
    u.onend = () => { if (t === tok.current) run(b, c + 1, t); };
    u.onerror = (e) => { if (e.error !== "interrupted" && e.error !== "canceled" && t === tok.current) setPlaying(false); };
    tts.speak(u);
    tts.ahead([...parts.slice(c + 1), ...list.slice(b + 1, b + 7).flatMap((x) => chunk(textOf(x)))], u.lang);
  }, [E]);

  const start = useCallback((b: number, c = 0) => {
    els.current = collect(); setTotal(els.current.length);
    tok.current++; tts.cancel(); setListen(true); setPlaying(true);
    const t = tok.current; setTimeout(() => run(b, c, t), 60);
  }, [run]);
  const pause = () => { tok.current++; tts.cancel(); setPlaying(false); };
  const close = () => { pause(); setListen(false); mark(-1); };
  const jump = (d: number) => start(Math.min(Math.max(pos.current.b + d, 0), Math.max(els.current.length - 1, 0)));
  useBg(playing, { title: (E && titleEn) || title, sub, play: () => start(pos.current.b, pos.current.c), pause, next: () => jump(1), prev: () => jump(-1), resume: () => start(pos.current.b, pos.current.c) });
  const changeRate = (d: number) => {
    const i = Math.min(Math.max(RATES.indexOf(rate) + d, 0), RATES.length - 1); setRate(RATES[i]);
    rateRef.current = RATES[i]; if (playing) start(pos.current.b, pos.current.c);
  };

  // 듣는 중에 문단을 누르면 그 문단부터 읽습니다.
  useEffect(() => {
    if (!listen) return;
    const f = (e: MouseEvent) => {
      const i = els.current.findIndex((el) => el.contains(e.target as Node));
      if (i >= 0 && !(e.target as HTMLElement).closest("a,button")) start(i);
    };
    document.addEventListener("click", f); return () => document.removeEventListener("click", f);
  }, [listen, start]);

  return (
    <>
      <button className="yt qt-listen" onClick={() => {
        if (!supported) return alert(E ? "This browser does not support read-aloud." : "이 브라우저는 음성 읽기를 지원하지 않습니다.");
        listen ? close() : start(0);
      }}><TabIcon name="listen" /> {listen ? (E ? "Stop" : "듣기 끄기") : (E ? "Listen" : "듣기")}</button>
      {listen && (
        <div className="dock">
          <div className="player">
            <button onClick={() => jump(-1)} aria-label={E ? "Previous" : "이전 문단"}><Icon name="back" /></button>
            <button className="play" onClick={() => (playing ? pause() : start(pos.current.b, pos.current.c))} aria-label={playing ? "일시정지" : "재생"}>{playing ? <Icon name="pause" /> : <Icon name="play" />}</button>
            <button onClick={() => jump(1)} aria-label={E ? "Next" : "다음 문단"}><Icon name="forward" /></button>
            <div className="rate">
              <button onClick={() => changeRate(-1)} aria-label={E ? "Slower" : "느리게"}>−</button>
              <span>{rate.toFixed(2).replace(/0$/, "")}×</span>
              <button onClick={() => changeRate(1)} aria-label={E ? "Faster" : "빠르게"}>+</button>
            </div>
            <span className="cnt">{cur + 1}/{total}</span>
            <button onClick={close} aria-label={E ? "Close" : "닫기"}><Icon name="close" /></button>
          </div>
        </div>
      )}
    </>
  );
}
