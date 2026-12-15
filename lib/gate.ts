// 입장 비밀번호 (Vercel 환경변수 GATE_PASSWORD 로 바꿀 수 있습니다. 없으면 2579)
export const GATE_COOKIE = "gate";
export const gatePassword = () => process.env.GATE_PASSWORD || "2579";

// 쿠키에는 비밀번호 대신 그 해시값을 저장합니다.
export async function gateToken(pw = gatePassword()) {
  const data = new TextEncoder().encode(`yongin-onnuri-sermon:${pw}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
