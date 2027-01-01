"use client";
import Icon from "@/components/Icon";
import { useEffect, useState } from "react";
import BiblePanel from "./BiblePanel";
import Sheet from "./Sheet";
import T from "./T";
import QtListen from "./QtListen";
import { passageEn } from "@/lib/i18n";

// 본문 보기(시트) · 원문 바로가기 · 맥체인 체크리스트(이 기기에 저장)
// 두플러스 원문: 안드로이드는 두플러스 앱(com.duranno.durannoplus)으로 보냅니다.
// 앱이 du.plus 링크를 받으면 앱이 바로 열리고, 아니면 Play 스토어의 두플러스 화면('열기' 버튼)으로 갑니다.
const DUPLUS_PKG = "com.duranno.durannoplus";
function duplusHref(web: string) {
  if (typeof navigator === "undefined" || !/Android/i.test(navigator.userAgent)) return web;
  return `intent://www.du.plus/#Intent;scheme=https;package=${DUPLUS_PKG};end`;
}

export default function QtTools({ passage, reading, date, link }: { passage: string; reading?: string[]; date: string; link?: string }) {
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [done, setDone] = useState<string[]>([]);
  const [href, setHref] = useState(link);
  useEffect(() => { if (link) setHref(duplusHref(link)); }, [link]);
  const key = `qt-read-${date}`;
  useEffect(() => { try { setDone(JSON.parse(localStorage.getItem(key) || "[]")); } catch {} }, [key]);
  const toggle = (r: string) => {
    const n = done.includes(r) ? done.filter((x) => x !== r) : [...done, r];
    setDone(n); try { localStorage.setItem(key, JSON.stringify(n)); } catch {}
  };
  const say = (m: string) => { setToast(m); setTimeout(() => setToast(""), 1800); };
  return (
    <>
      <div className="hero-row">
        <button className="pbtn" onClick={() => setOpen(true)}><span><Icon name="book" /> <T ko={passage} en={passageEn(passage)} /></span><i><T ko="본문 보기" en="Read" /></i></button>
        <QtListen title={passage} titleEn={passageEn(passage)} sub="큐티 · QT" />
        {link && <a className="yt" href={href} {...(href === link ? { target: "_blank", rel: "noreferrer" } : {})}><Icon name="link" /> {href === link ? <T ko="두플러스 원문" en="Full text" /> : <T ko="두플러스 앱 열기 (스토어 경유)" en="Open Duplus app" />}</a>}
      </div>
      {reading && reading.length > 0 && (
        <div className="mcc">
          <span className="muted small"><T ko="맥체인 성경 읽기" en="M'Cheyne reading" /></span>
          <div className="mcc-list">
            {reading.map((r) => (
              <button key={r} className={done.includes(r) ? "on" : ""} onClick={() => toggle(r)}>{done.includes(r) ? "☑" : "☐"} {r}</button>
            ))}
          </div>
        </div>
      )}
      <Sheet open={open} title={passage} onClose={() => setOpen(false)}><BiblePanel passage={passage} onToast={say} /></Sheet>
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
