// 한글/영어 글자를 함께 넣어 두고, 화면 언어(html data-lang)에 맞는 쪽만 보여 줍니다.
// 서버·클라이언트 어디서나 쓸 수 있습니다.
import type { ReactNode } from "react";
export default function T({ ko, en }: { ko: ReactNode; en?: ReactNode }) {
  if (en === undefined || en === null || en === "" || en === ko) return <>{ko}</>;
  return (<><span className="l-ko">{ko}</span><span className="l-en" lang="en">{en}</span></>);
}
