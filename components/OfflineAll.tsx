"use client";
import Icon from "@/components/Icon";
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
      <button className="offall-btn" onClick={go} disabled={!!busy} title="인터넷 없이도 읽을 수 있게 모든 설교를 휴대폰에 저장합니다">{busy || <><Icon name="save" /> <T ko="전체 오프라인 저장" en="Save all offline" /> <small>{n}/{items.length}</small></>}</button>
    </div>
  );
}
