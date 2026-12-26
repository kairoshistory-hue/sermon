// 화면 곳곳에 쓰는 선 아이콘 (이모지 대신). 색과 크기는 글자를 따라갑니다.
const P = {
  folder: <path d="M3.5 7.2c0-1 .7-1.7 1.7-1.7h4l2 2.3h7.6c1 0 1.7.7 1.7 1.7v8c0 1-.7 1.7-1.7 1.7H5.2c-1 0-1.7-.7-1.7-1.7z" />,
  book: <><path d="M12 6.4C10.2 5 7.4 4.5 3.5 4.7v13.6c3.9-.2 6.7.3 8.5 1.7 1.8-1.4 4.6-1.9 8.5-1.7V4.7c-3.9-.2-6.7.3-8.5 1.7z" /><path d="M12 6.4V20" /></>,
  play: <path d="M8 5.2v13.6l10.5-6.8z" fill="currentColor" />,
  pause: <path d="M8.5 5.5v13M15.5 5.5v13" strokeWidth="3" />,
  back: <><path d="M18 6v12l-8-6z" fill="currentColor" /><path d="M6.5 6v12" /></>,
  forward: <><path d="M6 6v12l8-6z" fill="currentColor" /><path d="M17.5 6v12" /></>,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  file: <><path d="M6 3.8h8.2L18 7.6v12.6H6z" /><path d="M14 3.8v4h4M9 12.2h6M9 15.7h6" /></>,
  save: <path d="M12 4v11M7.5 10.8L12 15.3l4.5-4.5M4.5 19.5h15" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  search: <><circle cx="10.8" cy="10.8" r="6.3" /><path d="M15.5 15.5l5 5" /></>,
  alarm: <><circle cx="12" cy="13" r="7" /><path d="M12 9v4l2.6 1.8M4 6.5L7 4M20 6.5L17 4" /></>,
  copy: <><rect x="8.5" y="8.5" width="11" height="11" rx="2" /><path d="M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" /></>,
  chat: <path d="M12 4.5c-4.7 0-8.5 2.9-8.5 6.6 0 2.4 1.6 4.5 4 5.6l-.8 3.3 3.8-2.4c.5.1 1 .1 1.5.1 4.7 0 8.5-2.9 8.5-6.6S16.7 4.5 12 4.5z" />,
  edit: <path d="M4.5 19.5l1-4.2L16.2 4.6l3.2 3.2L8.7 18.5zM14 6.8l3.2 3.2" />,
  chevron: <path d="M9.5 5.5l6.5 6.5-6.5 6.5" />,
  star: <path d="M12 3l1.9 6.6L20.5 12l-6.6 2.4L12 21l-1.9-6.6L3.5 12l6.6-2.4z" />,
  flame: <path d="M12 3.5c.6 3.4 5.5 5.4 5.5 10.2a5.5 5.5 0 0 1-11 0c0-2.2 1.1-3.6 2.3-4.9.3 1.4.9 2.1 1.7 2.5-.3-3 .3-5.6 1.5-7.8z" />,
  phone: <path d="M6 4h3l1.6 4.2-2 1.5a11 11 0 0 0 5.7 5.7l1.5-2L20 15v3a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 4 6.2 2 2 0 0 1 6 4z" />,
  link: <path d="M10 6.5H6a1.5 1.5 0 0 0-1.5 1.5v10A1.5 1.5 0 0 0 6 19.5h10a1.5 1.5 0 0 0 1.5-1.5v-4M13.5 4.5h6v6M19.5 4.5L11 13" />,
};
export type IconName = keyof typeof P;
export default function Icon({ name }: { name: IconName }) {
  return <svg className="i" viewBox="0 0 24 24" width="1.15em" height="1.15em" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[name]}</svg>;
}
