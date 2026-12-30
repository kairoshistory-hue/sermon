// 화면 곳곳에 쓰는 선 아이콘 (이모지 대신). 색과 크기는 글자를 따라갑니다.
const P = {
  folder: <path d="M3.5 7.2c0-1 .7-1.7 1.7-1.7h4l2 2.3h7.6c1 0 1.7.7 1.7 1.7v8c0 1-.7 1.7-1.7 1.7H5.2c-1 0-1.7-.7-1.7-1.7z" />,
  book: <><path d="M12 6.4C10.2 5 7.4 4.5 3.5 4.7v13.6c3.9-.2 6.7.3 8.5 1.7 1.8-1.4 4.6-1.9 8.5-1.7V4.7c-3.9-.2-6.7.3-8.5 1.7z" /><path d="M12 6.4V20" /></>,
  play: <path d="M8 5.2v13.6l10.5-6.8z" fill="currentColor" />,
  pause: <path d="M8.5 5.5v13M15.5 5.5v13" strokeWidth="3" />,
  back: <><path d="M18 6v12l-8-6z" fill="currentColor" /><path d="M6.5 6v12" /></>,
  forward: <><path d="M6 6v12l8-6z" fill="currentColor" /><path d="M17.5 6v12" /></>,
  bookmark: <path d="M6.5 4h11v16l-5.5-4.3L6.500 20z" />,
  heart: <path d="M12 20l-1.300-1.200C5.900 14.500 3 11.900 3 8.700 3 6.200 4.900 4.300 7.400 4.300c1.800 0 3.500.9 4.600 2.400 1.100-1.500 2.800-2.400 4.600-2.400 2.500 0 4.400 1.900 4.400 4.400 0 3.200-2.900 5.800-7.700 10.100z" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  file: <><path d="M6 3.8h8.2L18 7.6v12.6H6z" /><path d="M14 3.8v4h4M9 12.2h6M9 15.7h6" /></>,
  save: <path d="M12 4v11M7.5 10.8L12 15.3l4.5-4.5M4.5 19.5h15" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  search: <><circle cx="10.8" cy="10.8" r="6.3" /><path d="M15.5 15.5l5 5" /></>,
  alarm: <><circle cx="12" cy="13" r="7" /><path d="M12 9v4l2.6 1.8M4 6.5L7 4M20 6.5L17 4" /></>,
  calendar: <><rect x="4" y="5.5" width="16" height="14.5" rx="2" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /></>,
  copy: <><rect x="8.5" y="8.5" width="11" height="11" rx="2" /><path d="M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" /></>,
  chat: <path d="M12 4.5c-4.7 0-8.5 2.9-8.5 6.6 0 2.4 1.6 4.5 4 5.6l-.8 3.3 3.8-2.4c.5.1 1 .1 1.5.1 4.7 0 8.5-2.9 8.5-6.6S16.7 4.5 12 4.5z" />,
  edit: <path d="M4.5 19.5l1-4.2L16.2 4.6l3.2 3.2L8.7 18.5zM14 6.8l3.2 3.2" />,
  chevron: <path d="M9.5 5.5l6.5 6.5-6.5 6.5" />,
  link: <path d="M10 6.5H6a1.5 1.5 0 0 0-1.5 1.5v10A1.5 1.5 0 0 0 6 19.5h10a1.5 1.5 0 0 0 1.5-1.5v-4M13.5 4.5h6v6M19.5 4.5L11 13" />,
};
export type IconName = keyof typeof P;
export default function Icon({ name }: { name: IconName }) {
  return <svg className="i" viewBox="0 0 24 24" width="1.15em" height="1.15em" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[name]}</svg>;
}
