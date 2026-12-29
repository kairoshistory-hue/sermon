// PDF(전도용 설교 노트) 끝에 들어가는 교회 안내. 바뀌면 여기만 고치면 됩니다.
export const CONTACT = {
  name: "용인온누리교회",
  nameEn: "Yongin Onnuri Church",
  address: "경기도 용인시 처인구 양지읍 추계로 62 용인온누리교회",
  addressEn: "62 Chugye-ro, Yangji-eup, Cheoin-gu, Yongin-si, Gyeonggi-do, Korea",
  tel: "031-331-8171",
  fax: "031-331-8168",
  web: "https://yi.onnuri.or.kr/",
  // 교회 유튜브 채널 주소를 넣으면 설교집 PDF의 유튜브 QR이 채널로 연결됩니다. (비워 두면 유튜브 검색 결과로 연결)
  youtube: "",
};
export const ytSearch = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;

// 설교 사이트 주소 (QR 코드에 사용). Vercel 환경 변수 NEXT_PUBLIC_SITE_URL 로 바꿀 수 있습니다.
export const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://sermon-six.vercel.app").replace(/\/$/, "");

// 영어판 표기
export const PREACHER_EN: Record<string, string> = { 양재경: "Pastor Yang Jaekyung", 이재훈: "Pastor Lee Jaehoon", 정갑신: "Pastor Jeong Gapsin" };
export const SERIES_EN: Record<string, string> = { "사사기 강해": "Judges Series", 특별설교: "Special Messages", 성탄설교: "Christmas Messages", 주일설교: "Sunday Messages" };
export const CHURCH_EN: Record<string, string> = { yongin: "Onnuri Church Yongin", seobinggo: "Onnuri Church Seobinggo" };
export const SERVICE_EN: Record<string, string> = { "주일 1부 예배": "Sunday 1st Service", "주일 2부 예배": "Sunday 2nd Service", "2026 영적각성집회": "2026 Spiritual Awakening Conference" };

export const BOOKS_EN = "Genesis Exodus Leviticus Numbers Deuteronomy Joshua Judges Ruth 1_Samuel 2_Samuel 1_Kings 2_Kings 1_Chronicles 2_Chronicles Ezra Nehemiah Esther Job Psalms Proverbs Ecclesiastes Song_of_Songs Isaiah Jeremiah Lamentations Ezekiel Daniel Hosea Joel Amos Obadiah Jonah Micah Nahum Habakkuk Zephaniah Haggai Zechariah Malachi Matthew Mark Luke John Acts Romans 1_Corinthians 2_Corinthians Galatians Ephesians Philippians Colossians 1_Thessalonians 2_Thessalonians 1_Timothy 2_Timothy Titus Philemon Hebrews James 1_Peter 2_Peter 1_John 2_John 3_John Jude Revelation".split(" ").map((s) => s.replace(/_/g, " "));
import { BOOKS } from "./bible";
export function passageEn(p?: string) {
  if (!p) return "";
  const m = p.trim().match(/^(\S+)\s+(.*)$/);
  if (!m) return p;
  const i = BOOKS.indexOf(m[1]);
  return i >= 0 ? `${BOOKS_EN[i]} ${m[2]}` : p;
}
