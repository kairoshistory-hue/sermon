"use client";
import T from "./T";
import { getLang } from "@/lib/lang";
import { useEffect, useState } from "react";
import { canOffline, savedCount, saveHome, saveSermon } from "@/lib/offline";

export default function OfflineAll({ items }: { items: { slug: string; passage?: string }[] }) {
  const [n, setN] = useState(0);
  const [ok, setOk] = useState(false);
  useEffect(() => setOk(canOffline()), []);
  const [busy, setBusy] = useState("");
  useEffect(() => { savedCount(items.map((i) => i.slug)).then(setN); }, [items]);
  if (!ok || items.length === 0) return null;
  async function go() {
    let done = 0;
    try {
      await saveHome();
      for (const it of items) { setBusy(`${getLang() === "en" ? "Saving…" : "저장 중…"} ${done + 1}/${items.length}`); await saveSermon(it.slug, it.passage); done++; }
    } catch {}
    setBusy(""); setN(await savedCount(items.map((i) => i.slug)));
  }
  return (
    <div className="offline-all">
      <button className="chip" onClick={go} disabled={!!busy}>{busy || <T ko="📥 전체 설교 오프라인 저장" en="📥 Save all sermons offline" />}</button>
      <span className="small muted"><T ko={`${n}/${items.length}편 저장됨`} en={`${n}/${items.length} saved`} /></span>
    </div>
  );
}
