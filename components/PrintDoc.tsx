"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import ReactMarkdown from "react-markdown";

export type Body = { title: string; content: string; summary?: string };
export type Item = {
  slug: string; passage?: string; passageEn?: string; date: string;
  series?: string; seriesEn?: string; preacher?: string; preacherEn?: string;
  church?: string; churchEn?: string; service?: string; serviceEn?: string;
  ko: Body; en?: Body;
};
type Contact = { name: string; nameEn: string; address: string; addressEn: string; tel: string; fax: string; web: string };

const L = {
  ko: { notes: "설교 노트", from: "From Yongin Onnuri Church Sermon", key: "본문", summary: "요약", sermon: "설교 말씀", response: "오늘의 적용", contents: "목차",
    invite: "이 말씀이 당신에게 위로와 소망이 되기를 바랍니다. 언제든 용인온누리교회로 오십시오. 함께 예배하며 하나님을 만나기를 기다립니다.",
    web: "홈페이지 바로가기", yt: "유튜브 바로가기", share: "이 설교 노트는 개인 묵상과 전도를 위해 자유롭게 나누실 수 있습니다." },
  en: { notes: "SERMON NOTES", from: "From Yongin Onnuri Church Sermon", key: "KEY PASSAGE", summary: "SUMMARY", sermon: "SERMON", response: "RESPONSE", contents: "CONTENTS",
    invite: "We hope this message brings you comfort and hope. You are always welcome at Yongin Onnuri Church. We look forward to worshiping and meeting God together with you.",
    web: "Church website", yt: "Watch on YouTube", share: "You are free to share these sermon notes for personal reflection and evangelism." },
};

// 요약에서 "오늘의 적용"을 떼어 마지막 RESPONSE로 보냅니다.
function splitSummary(md?: string) {
  if (!md) return { points: "", response: "" };
  const s = md.replace(/^###[^\n]*\n/, "").trim();
  const m = s.match(/^####\s*(오늘의 적용|Today's Application)[^\n]*\n/m);
  if (!m || m.index === undefined) return { points: s, response: "" };
  return { points: s.slice(0, m.index).trim(), response: s.slice(m.index + m[0].length).trim() };
}

const fmtDate = (d: string, lang: "ko" | "en") => {
  const [y, m, day] = d.split("-").map(Number);
  if (!y) return d;
  return lang === "en" ? new Date(y, m - 1, day).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : `${y}. ${m}. ${day}.`;
};

const md = (s: string) => (
  <ReactMarkdown components={{ h2: ({ children }) => <h4 className="pd-h">{children}</h4>, h3: ({ children }) => <h4 className="pd-h">{children}</h4>, h4: ({ children }) => <h4 className="pd-h">{children}</h4> }}>{s}</ReactMarkdown>
);

type QR = { qrWeb: string; qrYt?: string; ytUrl?: string };
// PDF 구성: full = 설교+요약, sermon = 설교만, summary = 요약만
type Mode = "full" | "sermon" | "summary";
function Note({ it, lang, mode, contact, qrs, first }: { it: Item; lang: "ko" | "en"; mode: Mode; contact?: Contact; qrs: QR; first?: boolean }) {
  const full = mode !== "summary"; // 설교 본문 포함
  const notes = mode !== "sermon"; // 설교 노트(요약) 포함
  const t = L[lang];
  const useEn = lang === "en" && it.en;
  const b = useEn ? it.en! : it.ko;
  const { points, response } = splitSummary(b.summary);
  const passage = lang === "en" ? it.passageEn || it.passage : it.passage;
  const meta = (lang === "en"
    ? [it.preacherEn || it.preacher, it.churchEn || it.church, it.serviceEn || it.service, fmtDate(it.date, "en")]
    : [it.preacher, it.church, it.service, fmtDate(it.date, "ko")]).filter(Boolean);
  return (
    <section className={`pd-note${first ? "" : " pd-break"}`} lang={useEn ? "en" : "ko"}>
      <header className="pd-band">
        <img src="/onnuri-logo.png" alt="" />
        <div>
          <b>{full ? (lang === "en" ? "SERMON" : <>설교 말씀 <small>SERMON</small></>) : (lang === "en" ? "SERMON NOTES" : <>설교 노트 <small>SERMON NOTES</small></>)}</b>
          <span>{t.from}{(lang === "en" ? it.seriesEn || it.series : it.series) ? ` · ${lang === "en" ? it.seriesEn || it.series : it.series}` : ""}</span>
        </div>
      </header>
      <div className="pd-stripe" />
      <h1 className="pd-title">{b.title}</h1>
      <p className="pd-key"><b>{t.key}:</b> {passage}{meta.length ? <> <i>|</i> {meta.join(" | ")}</> : null}</p>
      {full && <div className="pd-cols pd-body">{md(b.content)}</div>}
      {notes && (points || response) && (
        <div className={full ? "pd-notes" : ""}>
          {full && <h2 className="pd-notes-h">{lang === "en" ? "SERMON NOTES" : <>설교 노트 <small>SERMON NOTES</small></>}<span>{b.title}</span></h2>}
          <div className="pd-cols">
            {points && <><h3 className="pd-sec">{t.summary}</h3><div className="pd-sum">{md(points)}</div></>}
            {response && <><h3 className="pd-sec">{t.response}</h3><div className="pd-sum">{md(response)}</div></>}
          </div>
        </div>
      )}
      {contact && <ContactBand c={contact} lang={lang} {...qrs} />}
    </section>
  );
}

function ContactBand({ c, lang, qrWeb, qrYt, ytUrl, big }: { c: Contact; lang: "ko" | "en"; big?: boolean } & QR) {
  const t = L[lang];
  return (
    <footer className={`pd-contact${big ? " big" : ""}`}>
      <div className="pd-cinfo">
        <img src="/onnuri-logo.png" alt="" className="pd-clogo" />
        <div className="pd-caddr">
          <b>{lang === "en" ? c.nameEn : c.name}</b>
          <span>{lang === "en" ? c.addressEn : c.address}</span>
          <span>Tel. {c.tel} / Fax. {c.fax}</span>
          <a className="pd-url" href={c.web} target="_blank" rel="noreferrer">{c.web.replace(/\/$/, "")}</a>
        </div>
        <div className="pd-qrs">
          <a href={c.web} target="_blank" rel="noreferrer"><figure><span dangerouslySetInnerHTML={{ __html: qrWeb }} /><figcaption>{t.web}</figcaption></figure></a>
          {qrYt && ytUrl && <a href={ytUrl} target="_blank" rel="noreferrer"><figure><span dangerouslySetInnerHTML={{ __html: qrYt }} /><figcaption>▶ {t.yt}</figcaption></figure></a>}
        </div>
      </div>
      <p className="pd-share">{t.share}</p>
    </footer>
  );
}

export default function PrintDoc({ items, book, contact, qrWeb, qrYt, ytUrl, backHref }: {
  items: Item[]; book?: { title: string; titleEn?: string; church: string; churchEn?: string; preachers: string; preachersEn?: string; range: string };
  contact: Contact; backHref: string;
} & QR) {
  const qrs: QR = { qrWeb, qrYt, ytUrl };
  const hasEn = items.some((i) => i.en);
  const [lang, setLang] = useState<"ko" | "en">("ko");
  const [mode, setMode] = useState<Mode>("full");
  const full = mode !== "summary";
  const [cols, setCols] = useState<1 | 2>(1); // 기본 1단 (어르신·아이들이 읽기 편하게)
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    let saved: string | null = null; try { saved = localStorage.getItem("lang"); } catch {}
    if (hasEn && (q.get("lang") === "en" || (!q.get("lang") && saved === "en"))) setLang("en");
    const m = q.get("mode");
    if (m === "summary" || m === "sermon") setMode(m);
    if (q.get("cols") === "2") setCols(2);
  }, [hasEn]);
  const t = L[lang];
  // ── 카톡 보내기: 서버에서 PDF 파일을 만들어 휴대폰 공유창(카카오톡)으로 보냅니다 ──
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => { setFile(null); setMsg(""); }, [lang, mode, cols]);
  const fileName = () => (document.title.replace(/ - Yongin Onnuri Church Sermon$/, "") || "설교").replace(/[\\/:*?"<>|]/g, "");
  const share = async (f: File) => {
    const nav = navigator as any;
    if (nav.canShare && nav.canShare({ files: [f] })) {
      try { await nav.share({ files: [f], title: f.name }); setMsg(""); return true; }
      catch (e: any) { if (e?.name === "AbortError") return true; throw e; }
    }
    const a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
    setMsg("PDF 파일을 내려받았습니다. 카카오톡 대화방에서 ＋ → 파일로 보내 주세요. (PC는 카톡 창에 끌어다 놓으면 됩니다)");
    return true;
  };
  const kakao = async () => {
    if (file) { try { await share(file); } catch { setMsg("공유창을 열지 못했습니다. 다시 한 번 눌러 주세요."); } return; }
    setBusy(true); setMsg("PDF를 만드는 중입니다… (처음에는 10~20초쯤 걸릴 수 있습니다)");
    try {
      const name = fileName();
      const r = await fetch(`/api/pdf?path=${encodeURIComponent(location.pathname.replace(/\/$/, ""))}&mode=${mode}&lang=${lang}&cols=${cols}&name=${encodeURIComponent(name)}`);
      if (!r.ok) throw new Error(String(r.status));
      const f = new File([await r.blob()], `${name}.pdf`, { type: "application/pdf" });
      setFile(f);
      try { await share(f); }
      catch { setMsg("PDF가 준비됐습니다. 아래 노란 버튼을 한 번 더 누르면 카카오톡으로 보낼 수 있습니다."); }
    } catch {
      setMsg("PDF를 자동으로 만들지 못했습니다. ‘PDF로 저장’으로 저장한 뒤 카카오톡에서 ＋ → 파일로 보내 주세요.");
    } finally { setBusy(false); }
  };
  const title = book ? (lang === "en" ? book.titleEn || book.title : book.title) : "";
  useEffect(() => {
    const b = items[0];
    const name = book ? title : (lang === "en" && b.en ? b.en.title : b.ko.title);
    document.title = `${name}${mode === "summary" ? (lang === "en" ? " (Summary)" : " (요약)") : mode === "sermon" ? (lang === "en" ? " (Sermon)" : " (설교)") : ""} - Yongin Onnuri Church Sermon`;
  }, [lang, mode, book, title, items]);

  return (
    <div className="pd-root">
      <div className="pd-bar">
        <Link href={backHref}>← 돌아가기</Link>
        {hasEn && (
          <span className="pd-seg">
            <button className={lang === "ko" ? "on" : ""} onClick={() => setLang("ko")}>한글</button>
            <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>English</button>
          </span>
        )}
        <span className="pd-seg">
          <button className={mode === "full" ? "on" : ""} onClick={() => setMode("full")}>설교+요약</button>
          <button className={mode === "sermon" ? "on" : ""} onClick={() => setMode("sermon")}>설교만</button>
          <button className={mode === "summary" ? "on" : ""} onClick={() => setMode("summary")}>요약만</button>
        </span>
        <span className="pd-seg">
          <button className={cols === 1 ? "on" : ""} onClick={() => setCols(1)}>1단 (큰 글씨)</button>
          <button className={cols === 2 ? "on" : ""} onClick={() => setCols(2)}>2단</button>
        </span>
        <button className="pd-kakao" onClick={kakao} disabled={busy}>{busy ? "PDF 만드는 중…" : file ? "💬 카톡으로 보내기 (준비 완료)" : "💬 PDF 카톡 보내기"}</button>
        <button className="pd-print" onClick={() => window.print()}>📄 PDF로 저장</button>
        {msg && <p className="pd-msg">{msg}</p>}
        <p className="pd-tip"><b>카톡 보내기</b>: 노란 버튼을 누르면 PDF가 만들어지고 휴대폰 공유창이 열립니다. 거기서 카카오톡을 고르세요. PDF로 저장: 버튼을 누른 뒤 <b>대상/프린터</b>를 <b>“PDF로 저장”</b>으로 고르세요. 아이폰은 인쇄 화면에서 <b>공유(⬆︎) → 파일에 저장</b>하면 PDF가 됩니다. 저장한 PDF를 카톡·문자로 보내실 수 있습니다.</p>
      </div>

      <div className={`pd-paper${full ? "" : " pd-compact"}${cols === 1 ? " pd-one" : ""}`}>
        {book && (
          <>
            <section className="pd-cover">
              <img src="/onnuri-logo.png" alt="" />
              <p className="pd-cover-brand">Yongin Onnuri Church Sermon</p>
              <div className="pd-stripe" />
              <h1>{title}</h1>
              <p className="pd-cover-sub">{lang === "en" ? book.preachersEn || book.preachers : book.preachers}</p>
              <p className="pd-cover-sub">{lang === "en" ? book.churchEn || book.church : book.church} · {book.range}</p>
              <p className="pd-cover-sub">{lang === "en" ? `${items.length} messages` : `설교 ${items.length}편`}</p>
            </section>
            <section className="pd-toc pd-break">
              <h2>{t.contents}</h2>
              <ol>
                {items.map((it) => {
                  const b = lang === "en" && it.en ? it.en : it.ko;
                  return <li key={it.slug}><b>{b.title}</b><span>{lang === "en" ? it.passageEn || it.passage : it.passage} · {fmtDate(it.date, lang)}</span></li>;
                })}
              </ol>
            </section>
          </>
        )}
        {items.map((it, i) => (
          <Note key={it.slug} it={it} lang={lang} mode={mode} first={!book && i === 0} qrs={qrs}
            contact={!book ? contact : undefined} />
        ))}
        {book && <section className="pd-break pd-endpage"><ContactBand c={contact} lang={lang} {...qrs} big /></section>}
      </div>
    </div>
  );
}
