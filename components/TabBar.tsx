"use client";
import TabIcon from "./TabIcon";
import { useLang } from "@/lib/lang";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function TabBar({ latest }: { latest?: string }) {
  const p = usePathname();
  const E = useLang() === "en";
  if (p.startsWith("/sermons")) return null; // 설교 페이지는 자체 하단 메뉴 사용
  const tabs = [
    { href: "/", icon: "sermon" as const, label: E ? "Sermons" : "설교", on: p === "/" || p.startsWith("/church/yongin") },
    { href: "/qt", icon: "qt" as const, label: E ? "QT" : "큐티", on: p.startsWith("/qt") },
    { href: "/prayer", icon: "prayer" as const, label: E ? "Prayer" : "기도", on: p === "/prayer" },
    { href: "/bible", icon: "bible" as const, label: E ? "Bible" : "성경", on: p.startsWith("/bible") },
    { href: "/search", icon: "search" as const, label: E ? "Search" : "찾기", on: p === "/search" },
    ...(latest ? [{ href: `/sermons/${latest}`, icon: "latest" as const, label: E ? "Latest" : "최신", on: false }] : []),
    { href: "/church/seobinggo", icon: "church" as const, label: E ? "Seobinggo" : "서빙고", on: p.startsWith("/church/seobinggo") },
  ];
  return (
    <nav className="tabbar">
      {tabs.map((t) => (
        <Link key={t.href} href={t.href} className={t.on ? "on" : ""}><TabIcon name={t.icon} />{t.label}</Link>
      ))}
    </nav>
  );
}
