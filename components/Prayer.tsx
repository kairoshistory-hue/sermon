"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import { useLang } from "@/lib/lang";
import { loadYT } from "@/lib/yt";
import { session } from "@/lib/bg";
import { dropMusic, getMusic, putMusic } from "@/lib/music";

// 기도: 침묵기도 7집을 틀어 놓고, 고른 시간이 되면 저절로 꺼집니다.
// 첫 영상(올네이션스 경배와찬양 공식 채널)이 재생되지 않으면 다음 영상으로 넘어갑니다.
const VIDEOS = ["Lrjz5WbYMY4", "B_GNld1aPuA", "d2kSAGYkYsA"];
const INST = 1769; // 29분 29초부터 같은 곡의 연주 (앞의 두 영상)
const MINS = [10, 30, 60];
const KEY = "prayerMin", FADE = 15; // 끝나기 15초 전부터 소리를 줄임
const clock = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

// 음악: 내 음악 파일(화면을 꺼도 나옴) 또는 유튜브
export default function Prayer() {
  const E = useLang() === "en";
  const [mine, setMine] = useState<{ name: string; url: string } | null>(null);
  const [src, setSrc] = useState<"" | "file" | "yt">("");
  const [msg, setMsg] = useState("");
  const url = useRef("");
  const put = useCallback((m: { name: string; file: Blob } | null) => {
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = m ? URL.createObjectURL(m.file) : ""; setMine(m ? { name: m.name, url: url.current } : null);
  }, []);
  useEffect(() => {
    let dead = false;
    getMusic().catch(() => undefined).then((m) => {
      if (dead) return; if (m) put(m);
      let yt = false; try { yt = localStorage.getItem("prayerSrc") === "yt"; } catch {}
      setSrc(m && !yt ? "file" : "yt");
    });
    return () => { dead = true; if (url.current) URL.revokeObjectURL(url.current); url.current = ""; };
  }, [put]);
  const use = (s: "file" | "yt") => { setSrc(s); try { localStorage.setItem("prayerSrc", s); } catch {} };
  async function choose(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; e.target.value = ""; if (!f) return;
    if (!f.type.startsWith("audio/") && !/\.(mp3|m4a|aac|wav|ogg|flac)$/i.test(f.name)) { setMsg(E ? "Please choose a music file such as mp3." : "음악 파일(mp3 등)을 골라 주세요."); return; }
    setMsg(E ? "Saving…" : "담는 중…");
    const m = { name: f.name.replace(/\.[^.]+$/, ""), file: f };
    try { await putMusic(m); setMsg(""); } catch { setMsg(E ? "Could not be saved on this device (not enough space?). It will play only this time." : "저장 공간이 모자라 담아 두지 못했습니다. 이번에만 재생됩니다."); }
    put(m); use("file");
  }
  async function remove() {
    if (!confirm(E ? "Remove this music from the site? The original file stays on your phone." : "이 음악을 뺄까요? 휴대폰에 있는 원래 파일은 그대로 남습니다.")) return;
    await dropMusic().catch(() => {}); put(null); use("yt"); setMsg("");
  }
  const pickBtn = (label: string) => <label className="pray-file">{label}<input type="file" accept="audio/*,.mp3,.m4a" onChange={choose} /></label>;
  return (
    <section className="pray">
      {mine && <div className="wb-mode pray-tone pray-src2" role="group" aria-label={E ? "Source" : "음악 고르기"}>
        <button aria-pressed={src === "file"} className={src === "file" ? "on" : ""} onClick={() => use("file")}>{E ? "My music" : "내 음악"}</button>
        <button aria-pressed={src === "yt"} className={src === "yt" ? "on" : ""} onClick={() => use("yt")}>{E ? "YouTube" : "유튜브"}</button>
      </div>}
      {src && <Player key={src + (src === "file" ? mine?.url : "")} file={src === "file" && mine ? mine : null} />}
      <div className="pray-mine">
        <b>{mine ? mine.name : E ? "Play your own music file" : "내 음악 파일로 듣기"}</b>
        <p>{mine ? (E ? "Kept only on this device." : "이 기기에만 저장되어 있습니다.") : (E ? "Add an mp3 from your phone and the music keeps playing with the screen off. It is kept only on this device and never uploaded." : "휴대폰에 있는 mp3를 넣으면 화면을 꺼도 계속 나옵니다. 파일은 이 기기에만 저장되고 인터넷에 올라가지 않습니다.")}</p>
        <div>{pickBtn(mine ? (E ? "Change" : "다른 파일로") : (E ? "Choose a file" : "파일 고르기"))}{mine && <button onClick={remove}>{E ? "Remove" : "빼기"}</button>}</div>
        {msg && <p role="alert">{msg}</p>}
      </div>
    </section>
  );
}

// 파일 재생기를 유튜브 재생기와 같은 이름으로 다룹니다.
function filePlayer(url: string, ev: { onReady: () => void; onState: (s: number) => void; onError: () => void; onTime: () => void }) {
  const a = new Audio(); a.preload = "auto";
  a.addEventListener("loadedmetadata", ev.onReady); a.addEventListener("playing", () => ev.onState(1));
  a.addEventListener("pause", () => { if (!a.ended) ev.onState(2); }); a.addEventListener("ended", () => ev.onState(0));
  a.addEventListener("error", () => { if (a.getAttribute("src")) ev.onError(); }); a.addEventListener("timeupdate", ev.onTime); // 화면이 꺼져도 오는 신호로 시간을 확인
  a.src = url; a.load();
  return { playVideo: () => { a.play().catch(() => ev.onState(2)); }, pauseVideo: () => a.pause(), seekTo: (s: number) => { a.currentTime = s; }, getVolume: () => a.volume * 100, setVolume: (v: number) => { a.volume = Math.min(1, Math.max(0, v / 100)); }, destroy: () => { a.pause(); a.removeAttribute("src"); a.load(); } };
}

function Player({ file }: { file: { name: string; url: string } | null }) {
  const E = useLang() === "en";
  const [min, setMin] = useState(30);
  const [left, setLeft] = useState(30 * 60000);
  const [on, setOn] = useState(false);
  const [st, setSt] = useState<"load" | "ready" | "fail">("load");
  const [done, setDone] = useState(false);
  const [inst, setInst] = useState(false); // 연주만
  const [vid, setVid] = useState(0);
  const box = useRef<HTMLDivElement>(null), yt = useRef<any>(null), lock = useRef<any>(null);
  const t = useRef({ left: 30 * 60000, at: 0, vol: 100, faded: false, vid: 0, want: false, inst: false, seek: true }); // at: 재기 시작한 때 (0이면 멈춤)

  const from = () => (!file && t.current.inst && t.current.vid < 2 ? INST : 0);
  const rest = () => t.current.left - (t.current.at ? Date.now() - t.current.at : 0);
  const wake = useCallback((w: boolean) => {
    if (!w) { lock.current?.release?.().catch(() => {}); lock.current = null; return; }
    if (lock.current || document.visibilityState !== "visible") return;
    (navigator as any).wakeLock?.request("screen").then((l: any) => {
      if (!t.current.at) { l.release().catch(() => {}); return; }
      lock.current = l; l.addEventListener("release", () => { if (lock.current === l) lock.current = null; });
    }).catch(() => {});
  }, []);
  const run = useCallback((go: boolean) => { // 소리가 나는 동안에만 시간을 잽니다.
    const c = t.current; if (go === !!c.at) return;
    if (go) { if (c.left <= 0) c.left = Number(box.current?.dataset.min) * 60000; c.at = Date.now(); setDone(false); }
    else { c.left = rest(); c.at = 0; }
    setOn(go); setLeft(c.left); wake(go);
  }, [wake]);
  const loud = () => { const c = t.current; if (c.faded) { c.faded = false; try { yt.current?.setVolume(c.vol); } catch {} } };
  const reset = useCallback((m: number) => { const c = t.current; c.left = m * 60000; if (c.at) c.at = Date.now(); loud(); setLeft(c.left); }, []);

  useEffect(() => {
    let dead = false;
    try { const i = localStorage.getItem("prayerInst") === "1"; setInst(i); t.current.inst = i; } catch {}
    try { const m = Number(localStorage.getItem(KEY)); if (MINS.includes(m)) { setMin(m); reset(m); } } catch {}
    const state = (x: number) => {
      if (dead) return;
      if (x === 1) {
        t.current.want = true; run(true);
        if (t.current.seek) { t.current.seek = false; if (from()) yt.current.seekTo(from(), true); } // 영상을 직접 눌러 시작해도 고른 곳부터
      }
      else if (x === 2) { t.current.want = false; run(false); }
      else if (x === 0 && t.current.want) { yt.current.seekTo(from(), true); yt.current.playVideo(); } // 시간이 남았으면 처음부터 다시
    };
    const check = () => {
      const c = t.current; if (dead || !c.at) return;
      const r = rest(); setLeft(r);
      if (r <= 0) { // 시간이 다 됨
        c.want = false; try { yt.current.pauseVideo(); } catch {}
        run(false); c.left = 0; c.seek = true; setLeft(0); setDone(true); setTimeout(loud, 800);
      } else if (r < FADE * 1000) {
        try { if (!c.faded) { c.vol = yt.current.getVolume() || 100; c.faded = true; } yt.current.setVolume(Math.round((c.vol * r) / (FADE * 1000))); } catch {}
      }
    };
    const late = setTimeout(() => { if (!dead && !yt.current?.playVideo) setSt("fail"); }, 12000);
    if (file) yt.current = filePlayer(file.url, { onReady: () => { if (!dead) setSt("ready"); }, onState: state, onError: () => { if (!dead) { run(false); setSt("fail"); } }, onTime: check });
    else loadYT().then((YT) => {
      if (dead || !box.current) return;
      const el = document.createElement("div"); box.current.replaceChildren(el);
      yt.current = new YT.Player(el, {
        width: "100%", height: "100%", videoId: VIDEOS[0], playerVars: { playsinline: 1, rel: 0 },
        events: {
          onReady: () => { if (!dead) setSt("ready"); },
          onStateChange: (e: any) => state(e.data),
          onError: () => {
            if (dead) return; run(false);
            const n = ++t.current.vid; t.current.seek = true;
            if (n >= VIDEOS.length) { setSt("fail"); return; }
            setVid(n); if (t.current.want) yt.current.loadVideoById(VIDEOS[n]); else yt.current.cueVideoById(VIDEOS[n]);
          },
        },
      });
    });
    const tick = setInterval(check, 500);
    const vis = () => { if (document.visibilityState === "visible" && t.current.at) wake(true); };
    document.addEventListener("visibilitychange", vis);
    return () => { dead = true; clearTimeout(late); clearInterval(tick); document.removeEventListener("visibilitychange", vis); t.current.at = 0; wake(false); try { yt.current?.destroy(); } catch {} yt.current = null; };
  }, [file, reset, run, wake]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (m: number) => { setMin(m); setDone(false); reset(m); if (box.current) box.current.dataset.min = String(m); try { localStorage.setItem(KEY, String(m)); } catch {} };
  const tone = (i: boolean) => {
    if (i === inst) return;
    setInst(i); t.current.inst = i; try { localStorage.setItem("prayerInst", i ? "1" : "0"); } catch {}
    if (on) yt.current.seekTo(from(), true); else t.current.seek = true;
  };
  const play = () => {
    if (on) { t.current.want = false; yt.current.pauseVideo(); return; }
    if (t.current.left <= 0) reset(min);
    if (t.current.seek) { t.current.seek = false; yt.current.seekTo(from(), true); }
    setDone(false); t.current.want = true; yt.current.playVideo();
  };
  // 잠금 화면의 재생·멈춤 단추 (내 음악)
  const pr = useRef(play); pr.current = play;
  const onr = useRef(on); onr.current = on;
  useEffect(() => {
    if (!file || (!on && !done && left === min * 60000)) return;
    session({ title: E ? "Prayer" : "기도", sub: file.name, play: () => { if (!onr.current) pr.current(); }, pause: () => { if (onr.current) pr.current(); } }, on);
  }, [file, on, done, E]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { if (file) session(null, false); }, [file]);
  const url = `https://www.youtube.com/watch?v=${VIDEOS[Math.min(vid, VIDEOS.length - 1)]}`;
  const begun = on || (left > 0 && left < min * 60000);
  const name = (m: number) => (m === 60 ? (E ? "1 hour" : "1시간") : E ? `${m} min` : `${m}분`);
  return (
    <>
      <p className="pray-say">{E ? "Choose a time and press start. The music stops by itself when the time is up." : "시간을 고르고 시작을 누르세요. 시간이 되면 음악이 저절로 꺼집니다."}</p>
      <div className="pray-min" role="group" aria-label={E ? "Prayer time" : "기도 시간"}>
        {MINS.map((m) => <button key={m} aria-pressed={m === min} className={m === min ? "on" : ""} onClick={() => pick(m)}>{name(m)}</button>)}
      </div>
      {!file && vid < 2 && <div className="wb-mode pray-tone" role="group" aria-label={E ? "Music" : "음악"}>
        <button aria-pressed={!inst} className={inst ? "" : "on"} onClick={() => tone(false)}>{E ? "From the songs" : "노래부터"}</button>
        <button aria-pressed={inst} className={inst ? "on" : ""} onClick={() => tone(true)}>{E ? "Instrumental only" : "연주만"}</button>
      </div>}
      <p className="pray-clock" role="timer">{clock(left)}</p>
      <p className="pray-state" aria-live="polite">{done ? (E ? "Your prayer time is complete." : "기도 시간이 끝났습니다.") : on ? (E ? "Time left" : "남은 시간") : begun ? (E ? "Paused" : "멈춤") : " "}</p>
      <button className="pray-go" onClick={play} disabled={st !== "ready"}><Icon name={on ? "pause" : "play"} /> {st === "load" ? (E ? "Loading…" : "불러오는 중…") : on ? (E ? "Pause" : "멈추기") : begun ? (E ? "Continue" : "이어서 기도하기") : done ? (E ? "Start again" : "다시 시작") : (E ? "Start" : "기도 시작")}</button>
      {begun && !on && <button className="pray-re" onClick={() => reset(min)}>{E ? "Reset the time" : "시간 처음으로"}</button>}
      <div className="qt-frame pray-video" hidden={!!file}><div ref={box} data-min={min} /></div>
      {!file && <p className="pray-src"><b>{E ? "Silent Prayer 7" : "침묵기도 7집"}</b> · {vid === 0 ? (E ? "All Nations Worship & Praise" : "올네이션스 경배와찬양") : (E ? "YouTube" : "유튜브")} <a href={url} target="_blank" rel="noreferrer">{E ? "Open in YouTube" : "유튜브에서 열기"} ›</a></p>}
      {st === "fail" && <p className="pray-note" role="alert">{file ? (E ? "This file cannot be played. Please choose another." : "이 파일은 재생할 수 없습니다. 다른 파일을 골라 주세요.") : E ? "The video could not be loaded. Check your connection and reopen this page, or open it in YouTube." : "영상을 불러오지 못했습니다. 인터넷 연결을 확인하고 이 화면을 다시 열거나, 유튜브에서 열어 주세요."}</p>}
      <p className="pray-note">{file ? (E ? "You can turn the screen off. The music stops when the time is up, or when you open another menu." : "화면을 끄셔도 됩니다. 시간이 되면 음악이 꺼집니다. 다른 메뉴로 가면 멈춥니다.") : E ? "Keep this screen open while you pray. Music may stop if the screen is locked or you switch apps." : "기도하시는 동안 이 화면을 켜 두세요. 화면을 잠그거나 다른 앱으로 가면 음악이 멈출 수 있습니다."}</p>
    </>
  );
}
