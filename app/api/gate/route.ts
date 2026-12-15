import { NextResponse } from "next/server";
import { GATE_COOKIE, gatePassword, gateToken } from "@/lib/gate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const { password } = await req.json().catch(() => ({ password: "" }));
  if (String(password ?? "").trim() !== gatePassword()) {
    await new Promise((r) => setTimeout(r, 700));
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  // 한 번 들어오면 이 기기에서는 1년 동안 다시 묻지 않습니다.
  res.cookies.set(GATE_COOKIE, await gateToken(), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  return res;
}
