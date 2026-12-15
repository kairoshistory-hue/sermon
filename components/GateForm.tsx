"use client";
import { useEffect, useRef, useState } from "react";
import T from "./T";

export default function GateForm() {
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);

  async function go(e?: React.FormEvent) {
    e?.preventDefault();
    if (!pw || busy) return;
    setBusy(true); setErr(false);
    const r = await fetch("/api/gate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) }).catch(() => null);
    if (r?.ok) {
      const next = new URLSearchParams(location.search).get("next") || "/";
      location.replace(next.startsWith("/") && !next.startsWith("//") ? next : "/");
      return;
    }
    setBusy(false); setErr(true); setPw(""); ref.current?.focus();
  }

  return (
    <div className="gate">
      <form className="gate-card" onSubmit={go}>
        <span className="gate-logo"><img src="/onnuri-logo.png" alt="Onnuri Church" /></span>
        <p className="kicker">Yongin Onnuri Church</p>
        <h1>Sermon</h1>
        <p className="gate-sub"><T ko="비밀번호를 입력해 주세요" en="Please enter the password" /></p>
        <input ref={ref} className={`gate-in${err ? " bad" : ""}`} type="password" inputMode="numeric" autoComplete="current-password" maxLength={12}
          value={pw} onChange={(e) => { setPw(e.target.value.replace(/\s/g, "")); setErr(false); }} aria-label="비밀번호 / Password" />
        {err && <p className="gate-err"><T ko="비밀번호가 맞지 않습니다." en="Incorrect password." /></p>}
        <button className="gate-btn" disabled={!pw || busy}>{busy ? "…" : <T ko="들어가기" en="Enter" />}</button>
      </form>
    </div>
  );
}
