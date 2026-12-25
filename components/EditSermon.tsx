"use client";
import Icon from "@/components/Icon";
import { useState } from "react";
import Sheet from "./Sheet";

const GH = "https://github.com/kairoshistory-hue/sermon/edit/main/content/sermons/";

export default function EditSermon({ slug, content, summary }: { slug: string; content: string; summary?: string }) {
  const [step, setStep] = useState<"" | "pw" | "edit">("");
  const [pw, setPw] = useState("");
  const [kind, setKind] = useState<"sermon" | "summary">("sermon");
  const [texts, setTexts] = useState({ sermon: content.trim(), summary: (summary ?? "").trim() });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [noToken, setNoToken] = useState(false);

  const call = async (payload: object) => {
    const r = await fetch("/api/edit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw, ...payload }) });
    return { ok: r.ok, d: await r.json().catch(() => ({})) };
  };

  const check = async () => {
    setBusy(true); setMsg("");
    try {
      const { ok, d } = await call({ action: "check" });
      if (!ok) { setMsg(d.error || "확인 실패"); return; }
      setNoToken(!d.ready); setStep("edit");
    } catch { setMsg("인터넷 연결을 확인해 주세요."); } finally { setBusy(false); }
  };

  const save = async () => {
    setBusy(true); setMsg("");
    try {
      const { ok, d } = await call({ slug, kind, body: texts[kind] });
      if (ok) setMsg(d.unchanged ? "바뀐 내용이 없습니다." : "저장했습니다. 1~2분 뒤 사이트에 반영됩니다.");
      else { setMsg(d.error || "저장 실패"); if (d.needToken) setNoToken(true); }
    } catch { setMsg("인터넷 연결을 확인해 주세요."); } finally { setBusy(false); }
  };

  const close = () => { setStep(""); setMsg(""); };

  return (
    <>
      <button className="editbtn" onClick={() => setStep("pw")}><Icon name="edit" /> 오타 수정</button>
      <Sheet open={step === "pw"} title="수정 비밀번호" onClose={close}>
        <form className="edit-pw" onSubmit={(e) => { e.preventDefault(); check(); }}>
          <input type="password" inputMode="numeric" autoFocus placeholder="비밀번호" value={pw} onChange={(e) => setPw(e.target.value)} />
          <button disabled={busy || !pw}>{busy ? "확인 중…" : "확인"}</button>
        </form>
        {msg && <p className="edit-msg">{msg}</p>}
      </Sheet>
      <Sheet open={step === "edit"} title="설교 수정" onClose={close}>
        <div className="edit-tabs">
          <button className={kind === "sermon" ? "on" : ""} onClick={() => setKind("sermon")}>설교 본문</button>
          <button className={kind === "summary" ? "on" : ""} onClick={() => setKind("summary")}>요약</button>
        </div>
        <textarea className="edit-area" value={texts[kind]} onChange={(e) => setTexts({ ...texts, [kind]: e.target.value })} spellCheck={false} />
        <p className="edit-hint">## 는 소제목, &gt; 는 성경 인용입니다. 기호는 그대로 두고 글자만 고쳐 주세요.</p>
        {noToken ? (
          <p className="edit-msg">사이트 저장 기능이 아직 설정되지 않았습니다. 대신 <a href={`${GH}${slug}${kind === "summary" ? ".summary" : ""}.md`} target="_blank" rel="noreferrer">GitHub에서 바로 수정</a>할 수 있습니다(GitHub 로그인 필요).</p>
        ) : (
          <button className="edit-save" onClick={save} disabled={busy}>{busy ? "저장 중…" : "저장"}</button>
        )}
        {msg && <p className="edit-msg">{msg}</p>}
      </Sheet>
    </>
  );
}
