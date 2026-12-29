"use client";
import { useEffect, useState } from "react";
import Icon from "./Icon";
import T from "./T";
import { getLang } from "@/lib/lang";
import { canOffline, pagesSaved, savePage } from "@/lib/offline";

// 큐티 하루치 오프라인 저장 (오늘 큐티 / 날짜별 큐티 머리에)
export function QtDaySave({ date, refs }: { date: string; refs: string[] }) {
  const url = `/qt/${date}`;
  const [ok, setOk] = useState(false);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => { const c = canOffline(); setOk(c); if (c) pagesSaved([url]).then((n) => setSaved(n > 0)); }, [url]);
  if (!ok) return null;
  async function go() {
    setBusy(true); setMsg("");
    const E = getLang() === "en";
    try {
      await savePage(url, refs);
      try { await savePage("/qt", []); } catch {}
      setSaved(true); setMsg(E ? "Saved. You can read it without internet." : "저장했습니다. 인터넷 없이도 볼 수 있어요.");
    } catch { setMsg(E ? "Could not save. Please check your connection." : "저장하지 못했습니다. 인터넷 연결을 확인하세요."); }
    setBusy(false); setTimeout(() => setMsg(""), 3500);
  }
  return (
    <>
      <button className={`editlink ${saved ? "saved" : ""}`} onClick={go} disabled={busy}>
        {busy ? <T ko="저장 중…" en="Saving…" /> : saved ? <>✓ <T ko="저장됨" en="Saved" /></> : <><Icon name="save" /> <T ko="오프라인 저장" en="Save offline" /></>}
      </button>
      {msg && <div className="toast" onClick={() => setMsg("")}>{msg}</div>}
    </>
  );
}

// 달력에 보이는 달의 큐티 전체 저장
export function QtMonthSave({ ym, days }: { ym: string; days: { date: string; refs: string[] }[] }) {
  const urls = days.map((d) => `/qt/${d.date}`);
  const key = urls.join(",");
  const [ok, setOk] = useState(false);
  const [n, setN] = useState(0);
  const [busy, setBusy] = useState("");
  useEffect(() => { const c = canOffline(); setOk(c); if (c) pagesSaved(urls).then(setN); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!ok || days.length === 0) return null;
  const m = Number(ym.slice(5));
  async function go() {
    const E = getLang() === "en";
    let i = 0;
    try { await savePage("/qt", []); } catch {}
    for (const d of days) {
      setBusy(`${E ? "Saving…" : "저장 중…"} ${++i}/${days.length}`);
      try { await savePage(`/qt/${d.date}`, d.refs); } catch {}
    }
    setBusy(""); setN(await pagesSaved(urls));
  }
  return (
    <div className="qcal-save">
      <button className="offall-btn" onClick={go} disabled={!!busy} title="인터넷 없이도 볼 수 있게 이 달의 큐티를 휴대폰에 저장합니다">
        {busy || <><Icon name="save" /> <T ko={`${m}월 큐티 전체 저장`} en="Save this month offline" /> <small>{n}/{days.length}</small></>}
      </button>
    </div>
  );
}
