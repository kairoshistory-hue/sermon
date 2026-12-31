"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Icon from "./Icon";
import { useLang } from "@/lib/lang";
import { ABBR } from "@/lib/bible";
import { ABBR_EN } from "@/lib/i18n";
import { PLAN_TOTAL, planHref, planToday, usePlan, weekday, type PlanDay, type PlanItem } from "@/lib/plan";

export const planChip = (it: PlanItem, E: boolean) => `${(E ? ABBR_EN : ABBR)[it.code - 1]} ${it.ch}`;
export const planDate = (x: PlanDay, E: boolean) => (E ? `${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][weekday(x)]}, ${x.m}/${x.d}` : `${x.m}월 ${x.d}일 ${"일월화수목금토"[weekday(x)]}요일`);

// 성경 읽기 첫 화면: 2027 성경읽기 오늘 분량
export default function PlanCard() {
  const E = useLang() === "en", { checked } = usePlan();
  const [day, setDay] = useState<PlanDay | null>(null);
  useEffect(() => { const f = () => setDay(planToday()); f(); document.addEventListener("visibilitychange", f); return () => document.removeEventListener("visibilitychange", f); }, []);
  if (!day) return null;
  const next = day.items.find((i) => !checked[i.key]), pct = Math.floor((Object.keys(checked).length / PLAN_TOTAL) * 1000) / 10;
  return (
    <section className="plan-card">
      <p><b>{E ? "2027 Bible reading" : "2027 성경읽기"}</b> <span>{planDate(day, E)}</span><Link href="/bible/plan">{E ? "Full plan" : "읽기표"} · {pct}% ›</Link></p>
      <div className="plan-row">
        {day.items.map((it) => <Link key={it.key} href={planHref(day, it)} prefetch={false} className={checked[it.key] ? "done" : ""}>{checked[it.key] && <Icon name="check" />}{planChip(it, E)}</Link>)}
      </div>
      {!next && <p className="plan-fin">{E ? "Today's reading is done." : "오늘 분량을 다 읽으셨습니다."}</p>}
    </section>
  );
}
