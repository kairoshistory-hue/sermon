// 읽기 좋게 다듬기: 숫자와 성경 장절을 말로 풀고, 소리 낼 수 없는 기호를 뺍니다.
const D = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"];
function sino(s: string): string { // 한자어 수: 312 → 삼백십이
  const n = Number(s); if (!Number.isFinite(n) || s.length > 12) return [...s].map((c) => D[+c] || "영").join("");
  if (n === 0) return "영";
  let out = "", x = n;
  for (const u of ["", "만", "억"]) {
    const k = x % 10000; x = Math.floor(x / 10000); if (!k) continue;
    let t = ""; [[1000, "천"], [100, "백"], [10, "십"], [1, ""]].forEach(([b, nm]) => { const d = Math.floor(k / (b as number)) % 10; if (d) t += (d === 1 && b !== 1 ? "" : D[d]) + nm; });
    out = (u === "만" && t === "일" && !x ? "" : t) + u + out;
  }
  return out;
}
const T = ["", "열", "스물", "서른", "마흔", "쉰", "예순", "일흔", "여든", "아흔"], U = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉"];
const native = (s: string) => { const n = Number(s); if (n < 1 || n > 99) return sino(s); return n === 20 ? "스무" : T[Math.floor(n / 10)] + U[n % 10]; };

export function koText(t: string): string {
  return t.normalize("NFC")
    .replace(/(\d+)\s*:\s*(\d+)\s*[-~–]\s*(\d+)\s*:\s*(\d+)/g, "$1장 $2절에서 $3장 $4절")
    .replace(/(\d+)\s*:\s*(\d+)\s*[-~–]\s*(\d+)/g, "$1장 $2절에서 $3절").replace(/(\d+)\s*:\s*(\d+)/g, "$1장 $2절")
    .replace(/(시편\s*\d+)장/g, "$1편")
    .replace(/(\d),(?=\d{3}(?!\d))/g, "$1").replace(/(\d)\s*[-~–]\s*(?=\d)/g, "$1에서 ")
    .replace(/(\d+)\.(\d+)/g, (_, a, b) => `${sino(a)} 점 ${[...b].map((c) => (c === "0" ? "영" : D[+c])).join("")}`)
    .replace(/(\d+)\s*%/g, "$1퍼센트")
    .replace(/(\d+)\s*(명|가지|번째|살|개(?!월|국|년)|사람|마리|군데|시(?=\s|에|경|부|까|간|$))/g, (_, a, b) => `${native(a)} ${b}`)
    .replace(/\d+/g, sino)
    .replace(/[()\[\]{}〈〉《》「」『』<>]/g, ", ").replace(/[*_#`~|^=+\\/•·…—–-]+/g, " ").replace(/[^\p{L}\p{N}\p{M}\s.,!?'"“”‘’:;%&]/gu, " ")
    .replace(/\s+([,.!?])/g, "$1").replace(/([,])[,\s]*(?=[,.!?])/g, "").replace(/^[\s,.]+/, "").replace(/\s+/g, " ").trim();
}
const E1 = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" "), E10 = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
function eng(s: string): string {
  const n = Number(s); if (s.length > 6) return [...s].map((c) => E1[+c]).join(" ");
  if (n < 20) return E1[n]; if (n < 100) return E10[Math.floor(n / 10)] + (n % 10 ? " " + E1[n % 10] : "");
  if (n >= 1100 && n < 2100 && Math.floor(n / 100) !== 20 && n % 100) return `${eng(String(Math.floor(n / 100)))} ${n % 100 < 10 ? "oh " : ""}${eng(String(n % 100))}`;
  if (n < 1000) return `${E1[Math.floor(n / 100)]} hundred${n % 100 ? " " + eng(String(n % 100)) : ""}`;
  return `${eng(String(Math.floor(n / 1000)))} thousand${n % 1000 ? " " + eng(String(n % 1000)) : ""}`;
}
export function enText(t: string): string {
  return t.normalize("NFC").replace(/(\d+)\s*:\s*(\d+)\s*[-–]\s*(\d+)/g, "chapter $1, verses $2 to $3").replace(/(\d+)\s*:\s*(\d+)/g, "chapter $1, verse $2")
    .replace(/(\d),(?=\d{3}(?!\d))/g, "$1").replace(/(\d)\s*[-–]\s*(?=\d)/g, "$1 to ").replace(/\d+/g, eng)
    .replace(/[()\[\]{}<>]/g, ", ").replace(/[*_#`~|^=+\\/•·…—–]+/g, ", ").replace(/[^\p{L}\p{N}\p{M}\s.,!?'"“”‘’:;&-]/gu, " ")
    .replace(/\s+([,.!?])/g, "$1").replace(/([,])[,\s]*(?=[,.!?])/g, "").replace(/^[\s,.]+/, "").replace(/\s+/g, " ").trim();
}
