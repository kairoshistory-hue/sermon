"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Icon from "./Icon";
import { useLang } from "@/lib/lang";
import { markRef, putMark, useMarks } from "@/lib/marks";
import { shareText } from "@/lib/share";
import { useNote, verseShare } from "./VerseMenu";

// 책갈피 / 마음에 든 구절 모아 보기 (최근에 담은 것부터)
export default function MarksList() {
  const E = useLang() === "en";
  const marks = useMarks();
  const [kind, setKind] = useState<"b" | "f">("b");
  const { say, view } = useNote();
  useEffect(() => { try { if (sessionStorage.getItem("marksTab") === "f") setKind("f"); } catch {} }, []);
  const pick = (k: "b" | "f") => { setKind(k); try { sessionStorage.setItem("marksTab", k); } catch {} };
  const ids = (k: "b" | "f") => Object.keys(marks).filter((id) => marks[id][k]).sort((a, b) => marks[b][k]! - marks[a][k]!);
  const list = ids(kind);
  const del = (id: string) => { const old = marks[id], m = { ...old }; delete m[kind]; putMark(id, m); say(`${E ? markRef(id).en : markRef(id).ko} · ${E ? "removed" : "뺐습니다"}`, () => putMark(id, old)); };
  const share = async (id: string) => { const r = await shareText(verseShare(id, marks[id])); if (r === "copied") say(E ? "Copied." : "복사했습니다. 카카오톡에 붙여 넣으세요."); };
  return (
    <section className="marks">
      <div className="mk-tabs">
        <button className={kind === "b" ? "on" : ""} onClick={() => pick("b")}><Icon name="bookmark" /> {E ? "Bookmarks" : "책갈피"} <small>{ids("b").length}</small></button>
        <button className={kind === "f" ? "on fv" : ""} onClick={() => pick("f")}><Icon name="heart" /> {E ? "Favorites" : "마음에 든 구절"} <small>{ids("f").length}</small></button>
      </div>
      {list.map((id) => {
        const m = marks[id], r = markRef(id), d = new Date(m[kind]!);
        return (
          <article key={id} className="mk">
            <Link href={`/bible/${r.code}/read?from=${r.ch}&v=${r.n}`} prefetch={false}>
              <b>{E ? r.en : r.ko}</b><small>{E ? d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) : `${d.getMonth() + 1}월 ${d.getDate()}일`}</small>
              <p lang={m.v === 2 ? "en" : "ko"}>{m.x}</p>
              {kind === "b" && <i>{E ? "Continue from here ›" : "여기서부터 이어 읽기 ›"}</i>}
            </Link>
            <span><button onClick={() => share(id)}>{E ? "Share" : "공유"}</button><button onClick={() => del(id)}>{E ? "Remove" : "빼기"}</button></span>
          </article>
        );
      })}
      {!list.length && <p className="mk-empty">{kind === "b"
        ? (E ? <>No bookmarks yet.<br />While reading, tap the bookmark button at the top, or press and hold a verse.</> : <>아직 책갈피가 없습니다.<br />성경을 읽다가 위쪽 <b>책갈피</b> 단추를 누르거나, 절을 길게 눌러 꽂으세요.</>)
        : (E ? <>No favorites yet.<br />While reading, press and hold a verse and choose <b>Save to favorites</b>.</> : <>아직 담은 구절이 없습니다.<br />성경을 읽다가 절을 길게 누르고 <b>마음에 든 구절에 담기</b>를 고르세요.</>)}</p>}
      <p className="muted small mk-note">{E ? "Saved on this device only." : "책갈피와 구절은 지금 쓰는 이 기기에만 저장됩니다."}</p>
      {view(E)}
    </section>
  );
}
