import "./globals.css";
import Link from "next/link";
import TabBar from "@/components/TabBar";
import SwRegister from "@/components/SwRegister";
import LangSwitch from "@/components/LangSwitch";
import VoiceNote from "@/components/VoiceNote";
import { getAllSermons } from "@/lib/sermons";

export const metadata = {
  title: "Yongin Onnuri Church Sermon", description: "용인온누리교회 · 온누리교회 설교 원고", manifest: "/manifest.webmanifest",
  icons: { icon: "/icon-sermon-192.png", apple: "/icon-sermon-180.png" },
  appleWebApp: { capable: true, title: "Onnuri Sermon", statusBarStyle: "default" as const },
};
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

// 화면이 그려지기 전에 저장된 언어(한글/English)를 먼저 적용해 깜빡임을 막습니다.
const LANG_INIT = `try{var q=new URLSearchParams(location.search).get('lang');if(q==='en'||q==='ko')localStorage.setItem('lang',q);if(localStorage.getItem('lang')==='en'){document.documentElement.dataset.lang='en';document.documentElement.lang='en'}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const latest = (getAllSermons().find((s) => s.church === "yongin") ?? getAllSermons()[0])?.slug;
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LANG_INIT }} />
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
      </head>
      <body>
        <header className="appbar"><Link href="/"><img src="/onnuri-logo.png" alt="Onnuri Church" height={26} /><span>Yongin Onnuri Church Sermon</span></Link><LangSwitch place="bar" /></header>
        <main>{children}</main>
        <TabBar latest={latest} />
        <VoiceNote />
        <SwRegister />
      </body>
    </html>
  );
}
