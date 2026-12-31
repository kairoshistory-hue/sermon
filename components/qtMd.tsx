import VerseBox from "./VerseBox";
import { parseRelated } from "@/lib/related";

// ```bible 블록은 성경 구절 상자로 바꿔 보여 줍니다. (영어판은 NIV)
const parts = (lang: "ko" | "en") => ({
  pre({ children }: any) {
    const c = Array.isArray(children) ? children[0] : children;
    if (c?.props?.className === "language-bible") return <VerseBox passage={String(c.props.children).trim()} lang={lang} />;
    return <pre>{children}</pre>;
  },
  // "함께 읽을 말씀": 구절 · 설명 아래에 실제 성경 구절(개역개정 / 영어판은 NIV)을 붙입니다.
  li({ children }: any) {
    const c = Array.isArray(children) ? (children.length === 1 ? children[0] : null) : children;
    const r = typeof c === "string" ? parseRelated(c) : null;
    if (!r) return <li>{children}</li>;
    return (
      <li className="rel">
        <p className="rel-head"><b>{r.label}</b> {r.desc}</p>
        <VerseBox passage={r.passage} lang={lang} related />
      </li>
    );
  },
});
export const mdKo = parts("ko");
export const mdEn = parts("en");
