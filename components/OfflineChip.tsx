"use client";
import Icon from "@/components/Icon";
import T from "./T";
import { getLang } from "@/lib/lang";
import { useEffect, useState } from "react";
import { canOffline, isSaved, saveSermon } from "@/lib/offline";

export default function OfflineChip({ slug, passage }: { slug: string; passage?: string }) {
  const [saved, setSaved] = useState(false);
  const [ok, setOk] = useState(false);
  useEffect(() => setOk(canOffline()), []);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => { isSaved(slug).then(setSaved); }, [slug]);
  if (!ok) return null;
  async function go() {
    setBusy(true); setMsg("");
    setTimeout(() => setMsg(""), 3500);
    try { await saveSermon(slug, passage); setSaved(true); setMsg(getLang() === "en" ? "Saved. You can read it without internet." : "저장했습니다. 인터넷 없이도 볼 수 있어요."); }
    catch { setMsg(getLang() === "en" ? "Could not save. Please check your connection." : "저장하지 못했습니다. 인터넷 연결을 확인하세요."); } finally { setBusy(false); }
  }
  return (
    <>
      <button className={`editlink ${saved ? "saved" : ""}`} onClick={go} disabled={busy} title={saved ? "다시 저장하면 최신 내용으로 업데이트됩니다 / Tap again to update" : ""}>
        {busy ? <T ko="저장 중…" en="Saving…" /> : saved ? <><Icon name="check" /><span className="offtxt"> <T ko="저장됨" en="Saved" /></span></> : <><Icon name="save" /><span className="offtxt"> <T ko="오프라인 저장" en="Save offline" /></span></>}
      </button>
      {msg && <div className="toast" onClick={() => setMsg("")}>{msg}</div>}
    </>
  );
}
