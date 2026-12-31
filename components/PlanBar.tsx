"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Icon from "./Icon";
import { planChip, planDate } from "./PlanCard";
import { checkPlan, planHref, usePlan, type PlanDay } from "@/lib/plan";
import { BOOKS } from "@/lib/bible";
import { bookNameEn } from "@/lib/i18n";

// 읽기표에서 연 장: 위에는 오늘 분량, 아래에는 "읽었어요 · 다음"
export default function PlanBar({ day, i, end, E }: { day: PlanDay; i: number; end?: boolean; E: boolean }) {
  const router = useRouter(), { checked } = usePlan();
  const it = day.items[i], on = !!checked[it.key], next = day.items[i + 1];
  const nm = (x: typeof it) => (E ? `${bookNameEn(BOOKS[x.code - 1])} ${x.ch}` : `${BOOKS[x.code - 1]} ${x.ch}${x.code === 19 ? "편" : "장"}`);
  if (!end) return (
    <div className="plan-top">
      <p><span>{planDate(day, E)} · {i + 1}/{day.items.length}</span><Link href="/bible/plan">{E ? "Full plan" : "읽기표"} ›</Link></p>
      <div className="plan-row">{day.items.map((x, k) => <Link key={x.key} href={planHref(day, x)} prefetch={false} className={`${checked[x.key] ? "done" : ""}${k === i ? " now" : ""}`}>{checked[x.key] && <Icon name="check" />}{planChip(x, E)}</Link>)}</div>
    </div>
  );
  return (
    <div className="plan-end">
      <button className="plan-go" onClick={() => { if (!on) checkPlan([it.key], true); router.push(next ? planHref(day, next) : "/bible"); }}>
        {next ? (E ? `${on ? "" : "Done · "}Next: ${nm(next)}` : `${on ? "" : "읽었어요 · "}다음 ${nm(next)}`) : on ? (E ? "Back to Bible" : "성경 첫 화면으로") : (E ? "Done · Finish" : "읽었어요 · 마치기")} ›
      </button>
      <button className={`plan-ck${on ? " on" : ""}`} onClick={() => checkPlan([it.key], !on)}>{on ? <><Icon name="check" /> {E ? "Read (tap to undo)" : "읽음으로 표시됨 (누르면 취소)"}</> : (E ? "Only mark as read" : "읽음 표시만 하기")}</button>
    </div>
  );
}
