"use client";
import Icon from "@/components/Icon";
import T from "./T";
import { passageEn } from "@/lib/i18n";
export default function PassageButton({ passage }: { passage: string }) {
  const en = passageEn(passage);
  return (
    <button className="pbtn" onClick={() => window.dispatchEvent(new Event("open-bible"))}>
      <span><Icon name="book" /> <T ko={passage} en={en} /></span><i><T ko="구절 보기" en="Read" /></i>
    </button>
  );
}
