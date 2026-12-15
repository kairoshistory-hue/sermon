"use client";
import { usePathname } from "next/navigation";
import { setLang, useLang } from "@/lib/lang";

// 한글 / English 전환. place="bar" 는 상단 바(설교 화면에서는 숨김), "hero" 는 설교 머리 오른쪽.
export default function LangSwitch({ place = "bar" }: { place?: "bar" | "hero" }) {
  const lang = useLang();
  const p = usePathname() || "";
  if (place === "bar" && p.startsWith("/sermons")) return null;
  return (
    <div className={`langsw ${place}`} role="tablist" aria-label="Language">
      <button className={lang === "ko" ? "on" : ""} onClick={() => setLang("ko")}>한글</button>
      <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>English</button>
    </div>
  );
}
