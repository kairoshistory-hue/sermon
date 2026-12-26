import T from "./T";
import { CONTACT } from "@/lib/contact";

// 메인 맨 위 그림: 해 뜨는 언덕 위의 예배당과 그리로 이어지는 길.
// 상징으로 그린 그림이며 실제 건물 모습이 아닙니다. 색은 globals.css 의 .scene 에서 정합니다(낮/밤).
export default function ChurchScene() {
  return (
    <section className="scene">
      <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs>
          <linearGradient id="scSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" className="sky1" /><stop offset=".72" className="sky2" /></linearGradient>
          <linearGradient id="scRoad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" className="road1" /><stop offset="1" className="road2" /></linearGradient>
        </defs>
        <rect width="400" height="250" fill="url(#scSky)" />
        {/* 해 */}
        <circle cx="292" cy="128" r="74" className="halo" />
        <circle cx="292" cy="128" r="47" className="sun" />
        {/* 먼 산 */}
        <path d="M0 160C40 138 70 132 104 146c30-26 66-30 100-6 34-20 62-14 88 4 36-22 70-20 108 2v104H0z" className="h1" />
        <path d="M0 186c50-24 92-26 142-8 44-22 86-22 128-6 46-14 88-10 130 8v70H0z" className="h2" />
        {/* 예배당 언덕 */}
        <path d="M120 250c26-46 84-74 160-74 52 0 94 12 120 28v46z" className="h3" />
        {/* 나무 */}
        <g className="tree"><path d="M219 188l9-27 9 27z" /><path d="M207 193l7-21 7 21z" /><path d="M350 187l8-25 8 25z" /><path d="M364 191l7-20 7 20z" /></g>
        {/* 예배당 */}
        <path d="M262 181v-32l24-17 24 17v32z" className="wall" />
        <path d="M310 181v-24h28v22z" className="wall2" />
        <path d="M257 152l29-21 29 21-3 4-26-18.5L260 156z" className="roof" />
        <path d="M307 157l5-9h24l6 9z" className="roof" />
        <path d="M286 104v29M278 113h16" className="cross" />
        <path d="M280 181v-15a6 6 0 0 1 12 0v15z" className="lit" />
        <circle cx="286" cy="150" r="3.6" className="lit" />
        <path d="M317 173v-7a2.5 2.5 0 0 1 5 0v7zM327 173v-7a2.5 2.5 0 0 1 5 0v7z" className="lit" />
        {/* 길 */}
        <path d="M280 181h12c4 14-22 20-52 30-26 9-40 22-44 39h-62c8-26 38-42 74-52 40-10 70-9 72-17z" fill="url(#scRoad)" />
        {/* 앞 언덕 */}
        <path d="M0 214c48-14 96-10 142 8 18 8 30 18 36 28H0z" className="h4" />
      </svg>
      <div className="scene-t">
        <h1><T ko={CONTACT.name} en={CONTACT.nameEn} /></h1>
        <p><T ko="말씀을 읽고, 듣고, 묵상합니다" en="Read, listen, and meditate on the Word" /></p>
      </div>
    </section>
  );
}
