// 하단 메뉴 아이콘 (선 아이콘, 같은 굵기·크기). 선택된 탭은 남색 타일 + 금색 선으로 보입니다.
type Name = "church" | "sermon" | "bible" | "search" | "latest" | "summary" | "listen" | "text";

const P: Record<Name, JSX.Element> = {
  // 설교: 강대상 + 마이크 + 십자가
  sermon: (<>
    <path d="M9.4 4.9a3.7 3.7 0 0 1 5.2 0M7.7 3.2a6.1 6.1 0 0 1 8.6 0" />
    <circle cx="12" cy="7.3" r="1" />
    <path d="M12 8.3v2.2" />
    <path d="M5.5 10.5h13l-1 2h-11z" />
    <path d="M7.4 12.5h9.2l-.9 7H8.3z" />
    <path d="M6.3 19.5h11.4" />
    <path d="M12 14.2v3.8M10.5 15.5h3" />
  </>),
  // 성경: 펼친 책 + 십자가
  bible: (<>
    <path d="M12 6.2C10.3 4.8 7.6 4.3 4 4.5v13.6c3.6-.2 6.3.3 8 1.7 1.7-1.4 4.4-1.9 8-1.7V4.5c-3.6-.2-6.3.3-8 1.7z" />
    <path d="M12 6.2v13.6" />
    <path d="M2.5 6.5v13.3c3.9-.3 7 .3 9.5 1.7 2.5-1.4 5.6-2 9.5-1.7V6.5" />
    <path d="M15.8 8.3v6.4M14.1 10.2h3.4" />
  </>),
  // 교회 건물 (서빙고 바로가기)
  church: (<>
    <path d="M12 2.8v3.4M10.4 4.3h3.2" />
    <path d="M7.5 11.2L12 6.8l4.5 4.4" />
    <path d="M8.5 10.3v9.7h7v-9.7" />
    <path d="M4 20h16M4.5 20v-6.5h4M19.5 20v-6.5h-4" />
    <path d="M10.8 20v-3a1.2 1.2 0 0 1 2.4 0v3" />
  </>),
  search: (<><circle cx="10.8" cy="10.8" r="6.3" /><path d="M15.5 15.5l5 5" /></>),
  latest: (<><path d="M12 3.5l2.4 5 5.4.7-4 3.7 1 5.4-4.8-2.6-4.8 2.6 1-5.4-4-3.7 5.4-.7z" /></>),
  summary: (<><path d="M6 4.5h9l3 3V19.5H6z" /><path d="M15 4.5v3h3" /><path d="M9 11h6M9 14h6M9 17h4" /></>),
  listen: (<><path d="M4.5 15v-2.5a7.5 7.5 0 0 1 15 0V15" /><rect x="3.5" y="14" width="4" height="6" rx="1.5" /><rect x="16.5" y="14" width="4" height="6" rx="1.5" /></>),
  text: (<><path d="M3.5 18.5l4.3-12h1.4l4.3 12M5.2 14.2h6.6" /><path d="M15.5 12.4a2.8 2.8 0 0 1 5 1.6v4.5M20.5 15.6c-3.3-.3-5.3.4-5.3 1.7 0 1.6 3.4 1.9 5.3-.5" /></>),
};

export default function TabIcon({ name }: { name: Name }) {
  return (
    <span className="ti" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{P[name]}</svg>
    </span>
  );
}
