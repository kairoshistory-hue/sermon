"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Icon from "./Icon";
import { planChip } from "./PlanCard";
import { useLang } from "@/lib/lang";
import { checkPlan, linkPlan, PLAN, PLAN_TOTAL, planHref, planToday, syncPlan, unlinkPlan, usePlan, weekday, type PlanDay } from "@/lib/plan";

const APP = "https://bible-omega-seven.vercel.app/";
// 2027 성경읽기표: 달마다 날짜별 본문, 누르면 읽기 / 체크만 하기
export default function PlanView() {
  const E = useLang() === "en", { checked, name, sync } = usePlan();
  const [today, setToday] = useState<PlanDay | null>(null);
  const [m, setM] = useState(1);
  const [tick, setTick] = useState(false); // 체크만 하기
  const [val, setVal] = useState(""), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const now = useRef<HTMLDivElement>(null);
  useEffect(() => { const t = planToday(); setToday(t); if (t) setM(t.m); }, []);
  useEffect(() => { if (today && today.d > 4 && m === today.m) now.current?.scrollIntoView({ block: "center" }); }, [today]); // eslint-disable-line react-hooks/exhaustive-deps
  const done = Object.keys(checked).length, days = PLAN.filter((x) => x.m === m);
  const num = (x: PlanDay) => x.m * 100 + x.d, t = today ? num(today) : 0;
  const late = t ? PLAN.filter((x) => num(x) < t).reduce((n, x) => n + x.items.filter((i) => !checked[i.key]).length, 0) : 0;
  async function link(e: React.FormEvent) {
    e.preventDefault(); if (!val.trim() || busy) return;
    setBusy(true); setMsg("");
    const r = await linkPlan(val); setBusy(false);
    setMsg(r === "ok" ? "" : r === "none" ? (E ? "That name is not registered in the reading app. Please check the spelling and spaces." : "앱에 없는 이름입니다. 앱에 등록한 이름과 띄어쓰기까지 똑같이 적어 주세요.") : (E ? "Could not connect. Please try again." : "연결하지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요."));
    if (r === "ok") setVal("");
  }
  return (
    <div className="plan">
      <p className="plan-sum"><b>{Math.floor((done / PLAN_TOTAL) * 1000) / 10}%</b> <span>{E ? `${done} of ${PLAN_TOTAL} chapters` : `${PLAN_TOTAL}장 가운데 ${done}장`}{late > 0 && (E ? ` · ${late} behind` : ` · 밀린 장 ${late}`)}</span></p>
      <div className="plan-meter"><i style={{ width: `${(done / PLAN_TOTAL) * 100}%` }} /></div>

      {name ? (
        <p className="plan-link on"><span>{E ? `Linked to ${name}` : `앱의 ${name}님 기록과 연결됨`}{sync === "busy" && (E ? " · updating…" : " · 맞추는 중…")}{sync === "fail" && <> · <button onClick={() => syncPlan()}>{E ? "Not updated. Retry" : "맞추지 못했습니다. 다시"}</button></>}</span>
          <button onClick={() => { if (confirm(E ? "Unlink? Your record stays in the reading app." : "연결을 끊을까요? 읽은 기록은 성경읽기 앱에 그대로 남습니다.")) unlinkPlan(); }}>{E ? "Unlink" : "연결 끊기"}</button></p>
      ) : (
        <form className="plan-link" onSubmit={link}>
          <label htmlFor="pn">{E ? "Share your record with the reading app" : "성경읽기 앱과 기록 함께 쓰기"}</label>
          <div><input id="pn" value={val} onChange={(e) => setVal(e.target.value)} maxLength={40} autoComplete="off" placeholder={E ? "Name used in the app" : "앱에 등록한 이름"} /><button disabled={busy}>{busy ? (E ? "Linking…" : "연결 중…") : (E ? "Link" : "연결")}</button></div>
          {msg && <p role="alert">{msg} <a href={APP} target="_blank" rel="noreferrer">{E ? "Open the app" : "앱 열기"} ›</a></p>}
        </form>
      )}

      <div className="plan-nav">
        <button onClick={() => setM(m - 1)} disabled={m === 1} aria-label={E ? "Previous month" : "이전 달"}><Icon name="chevron" /></button>
        <h3>{E ? ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][m - 1] : `${m}월`}</h3>
        <button onClick={() => setM(m + 1)} disabled={m === 12} aria-label={E ? "Next month" : "다음 달"}><Icon name="chevron" /></button>
        <span className="wb-mode" role="group"><button className={tick ? "" : "on"} onClick={() => setTick(false)}>{E ? "Read" : "읽기"}</button><button className={tick ? "on" : ""} onClick={() => setTick(true)}>{E ? "Check" : "체크"}</button></span>
      </div>
      <p className="muted small">{tick ? (E ? "Tap a chapter to mark it. Tap the date to mark the whole day." : "장을 누르면 읽음으로 표시됩니다. 날짜를 누르면 그날 전체가 표시됩니다.") : (E ? "Tap a chapter to read it." : "장을 누르면 본문이 열립니다.")}</p>
      {days.map((x) => {
        const all = x.items.every((i) => checked[i.key]), wd = weekday(x), is = num(x) === t;
        const head = <><b>{x.d}</b><small>{(E ? ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] : [..."일월화수목금토"])[wd]}</small></>;
        return (
          <div key={x.d} ref={is ? now : undefined} className={`plan-day${is ? " today" : ""}${all ? " all" : ""}${wd === 0 ? " sun" : ""}`}>
            {tick ? <button className="pd" aria-pressed={all} onClick={() => checkPlan(x.items.map((i) => i.key), !all)}>{head}</button> : <span className="pd">{head}</span>}
            <div className="plan-row">
              {x.items.map((it) => {
                const on = !!checked[it.key], in_ = <>{on && <Icon name="check" />}{planChip(it, E)}</>;
                return tick ? <button key={it.key} aria-pressed={on} className={on ? "done" : ""} onClick={() => checkPlan([it.key], !on)}>{in_}</button>
                  : <Link key={it.key} href={planHref(x, it)} prefetch={false} className={on ? "done" : ""}>{in_}</Link>;
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
