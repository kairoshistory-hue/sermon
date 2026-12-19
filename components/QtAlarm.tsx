"use client";
import { useCallback, useEffect, useRef, useState } from "react";

// 큐티 알람: 자기 전에 '알람 켜기'를 한 번 누르면, 화면을 어둡게 켠 채 기다렸다가
// 정한 시각에 그날의 생명의 삶 영상을 탭 스피커로 재생합니다. (PC·승인 필요 없음)
declare global { interface Window { YT?: any; onYouTubeIframeAPIReady?: () => void } }

type Today = { ok: boolean; date?: string; title?: string; passage?: string; speaker?: string; video?: string };
const KEY = "qt-alarm-time";
const AUTO = "qt-alarm-auto"; // 페이지를 열면 자동으로 알람 켜기 (기본: 켬)
const pad = (n: number) => String(n).padStart(2, "0");
const hhmm = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const kstToday = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);

function nextFire(time: string, from = new Date()) {
  const [h, m] = time.split(":").map(Number);
  const t = new Date(from);
  t.setHours(h, m, 0, 0);
  if (t.getTime() <= from.getTime()) t.setDate(t.getDate() + 1);
  return t;
}

function loadYT(): Promise<any> {
  return new Promise((res) => {
    if (window.YT?.Player) return res(window.YT);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev?.(); res(window.YT); };
    if (!document.getElementById("yt-api")) {
      const s = document.createElement("script");
      s.id = "yt-api"; s.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(s);
    }
  });
}

export default function QtAlarm() {
  const [time, setTime] = useState("05:30");
  const [armed, setArmed] = useState(false);
  const [fireAt, setFireAt] = useState<Date | null>(null);
  const [now, setNow] = useState(new Date());
  const [status, setStatus] = useState("");
  const [playing, setPlaying] = useState<Today | null>(null);
  const [needTap, setNeedTap] = useState(false);
  const player = useRef<any>(null);
  const ctx = useRef<AudioContext | null>(null);
  const lock = useRef<any>(null);
  const beepTimer = useRef<any>(null);

  const [auto, setAuto] = useState(true);
  // 페이지를 열면 저장된 시각으로 알람을 자동으로 켭니다(버튼을 누르지 않아도 됨).
  useEffect(() => {
    let t = "05:30", a = true;
    try { t = localStorage.getItem(KEY) || t; a = localStorage.getItem(AUTO) !== "off"; } catch {}
    setTime(t); setAuto(a);
    if (a && !new URLSearchParams(location.search).has("setup")) arm(t, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { const i = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(i); }, []);

  // 화면 꺼짐 방지(밤새 켜 둠). 다른 앱에 갔다 오면 다시 요청.
  const keepAwake = useCallback(async () => {
    try { lock.current = await (navigator as any).wakeLock?.request("screen"); } catch {}
  }, []);
  useEffect(() => {
    const v = () => { if (armed && document.visibilityState === "visible") keepAwake(); };
    document.addEventListener("visibilitychange", v);
    return () => document.removeEventListener("visibilitychange", v);
  }, [armed, keepAwake]);

  const stopBeep = () => { clearInterval(beepTimer.current); beepTimer.current = null; };
  const beep = () => {
    const c = ctx.current; if (!c) return;
    c.resume?.();
    stopBeep();
    beepTimer.current = setInterval(() => {
      const o = c.createOscillator(), g = c.createGain();
      o.frequency.value = 880; g.gain.value = 0.25;
      o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 0.35);
    }, 900);
  };

  const ring = useCallback(async () => {
    setStatus("오늘 영상을 찾는 중…");
    let t: Today = { ok: false };
    try { t = await (await fetch(`/api/qt-today?ts=${Date.now()}`, { cache: "no-store" })).json(); } catch {}
    if (!t.ok || !t.video) { setStatus("영상 정보를 못 받아 알림음을 울립니다."); beep(); setNeedTap(true); return; }
    setPlaying(t);
    setStatus(t.date === kstToday() ? "오늘의 큐티 영상" : `오늘 영상이 아직 없어 최근 영상(${t.date})을 재생합니다`);
    const p = player.current;
    try {
      p.unMute(); p.setVolume(100); p.loadVideoById(t.video);
    } catch { beep(); setNeedTap(true); return; }
    // 6초 안에 재생이 시작되지 않으면(자동재생 차단 등) 알림음 + 큰 재생 버튼
    setTimeout(() => {
      const st = player.current?.getPlayerState?.();
      if (st !== 1) { beep(); setNeedTap(true); }
    }, 6000);
  }, []);

  // 1초마다 시각 확인(타이머가 늦게 깨는 문제를 피함). 울린 뒤에는 다음 날 같은 시각으로 다시 맞춤.
  useEffect(() => {
    if (!armed || !fireAt) return;
    if (now.getTime() >= fireAt.getTime()) {
      setFireAt(nextFire(time, new Date(now.getTime() + 60e3)));
      ring();
    }
  }, [now, armed, fireAt, time, ring]);

  const arm = async (t = time, fromAuto = false) => {
    try { localStorage.setItem(KEY, t); } catch {}
    // 이 버튼 누름(사용자 동작) 덕분에 새벽에 소리 재생이 허용됩니다.
    if (!ctx.current) { try { ctx.current = new (window.AudioContext || (window as any).webkitAudioContext)(); } catch {} }
    ctx.current?.resume?.();
    const YT = await loadYT();
    if (!player.current) {
      player.current = new YT.Player("qt-alarm-player", {
        width: "100%", height: "100%",
        playerVars: { playsinline: 1, rel: 0 },
        events: { onStateChange: (e: any) => { if (e.data === 1) { stopBeep(); setNeedTap(false); } } },
      });
    }
    await keepAwake();
    setTime(t); setFireAt(nextFire(t)); setArmed(true); setPlaying(null); setNeedTap(false);
    setStatus(fromAuto ? "페이지를 열어서 알람이 자동으로 켜졌어요" : "");
  };
  const toggleAuto = (v: boolean) => { setAuto(v); try { localStorage.setItem(AUTO, v ? "on" : "off"); } catch {} };
  const disarm = () => {
    setArmed(false); setFireAt(null); stopBeep(); setNeedTap(false);
    try { player.current?.stopVideo?.(); } catch {}
    try { lock.current?.release?.(); } catch {}
  };
  const testIn = (min: number) => { const d = new Date(Date.now() + min * 60e3); arm(hhmm(d)); };
  const tapPlay = () => { stopBeep(); setNeedTap(false); try { player.current?.unMute(); player.current?.playVideo(); } catch {} };

  const left = fireAt ? Math.max(0, fireAt.getTime() - now.getTime()) : 0;
  const leftTxt = `${Math.floor(left / 3600e3)}시간 ${Math.floor((left % 3600e3) / 60e3)}분 ${Math.floor((left % 60e3) / 1e3)}초`;

  return (
    <div className={`qa ${armed ? "on" : ""} ${playing ? "ring" : ""}`}>
      <div className="qa-clock">{hhmm(now)}</div>
      {!armed && (
        <div className="qa-setup">
          <h1>⏰ 큐티 알람</h1>
          <p>자기 전에 탭을 충전기에 꽂고 <b>알람 켜기</b>를 누르세요. 정한 시각에 그날의 생명의 삶 영상이 탭 스피커로 재생됩니다.</p>
          <label>알람 시각 <input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
          <button className="qa-go" onClick={() => arm()}>알람 켜기</button>
          <label className="qa-auto"><input type="checkbox" checked={auto} onChange={(e) => toggleAuto(e.target.checked)} /> 이 페이지를 열면 알람 자동으로 켜기</label>
          <div className="qa-test">
            <span>시험해 보기:</span>
            <button onClick={() => testIn(1)}>1분 뒤</button>
            <button onClick={() => testIn(2)}>2분 뒤</button>
          </div>
          <p className="qa-tip">처음 한 번은 Brave 주소창 왼쪽 사자 아이콘(실드) → 이 사이트의 <b>자동 재생</b>을 '허용'으로 바꿔 두세요. 화면은 켜진 채로 두고 다른 앱으로 나가지 마세요.</p>
        </div>
      )}
      {armed && !playing && (
        <div className="qa-wait">
          <p>{time} 알람 대기 중 · 화면을 켜 둔 채 두세요</p>
          <p className="qa-left">{leftTxt} 남음</p>
          <button onClick={disarm}>알람 끄기</button>
        </div>
      )}
      {status && <p className="qa-status">{status}</p>}
      {playing && <p className="qa-title">{playing.title} · {playing.passage}{playing.speaker ? ` · ${playing.speaker}` : ""}</p>}
      <div className="qa-video" style={{ display: playing ? "block" : "none" }}><div id="qt-alarm-player" /></div>
      {needTap && <button className="qa-big" onClick={tapPlay}>▶ 눌러서 재생</button>}
      {playing && <button className="qa-off" onClick={disarm}>알람 끄기</button>}
    </div>
  );
}
