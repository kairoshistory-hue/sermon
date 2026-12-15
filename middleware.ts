import { NextResponse, type NextRequest } from "next/server";
import { GATE_COOKIE, gateToken } from "./lib/gate";

// 모든 화면은 입장 비밀번호를 넣은 기기에서만 열립니다.
export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (pathname === "/gate" || pathname === "/api/gate") return NextResponse.next();
  if (req.cookies.get(GATE_COOKIE)?.value === (await gateToken())) return NextResponse.next();
  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "locked" }, { status: 401 });
  const url = req.nextUrl.clone();
  url.pathname = "/gate";
  url.search = `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon|icon-|apple-touch-icon|manifest.webmanifest|sw.js|onnuri-logo.png|offline.html).*)"],
};
