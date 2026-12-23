import { GATE_COOKIE, gateToken } from "@/lib/gate";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// /api/pdf?path=/sermons/<slug>/pdf&mode=summary&lang=en
// 인쇄용 화면을 서버의 크롬으로 열어 진짜 PDF 파일로 돌려줍니다 (카톡 보내기용).
export async function GET(req: Request) {
  const u = new URL(req.url);
  const path = u.searchParams.get("path") || "";
  if (!/^\/(sermons\/[\w-]+|church\/[\w-]+\/[^/?#]+)\/pdf$/.test(path)) return NextResponse.json({ error: "잘못된 주소" }, { status: 400 });
  const m = u.searchParams.get("mode");
  const mode = m === "summary" || m === "sermon" ? m : "full"; // full=설교+요약, sermon=설교만, summary=요약만
  const lang = u.searchParams.get("lang") === "en" ? "en" : "ko";
  const cols = u.searchParams.get("cols") === "2" ? "2" : "1";
  const name = (u.searchParams.get("name") || "sermon").replace(/[\\/:*?"<>|]/g, "").slice(0, 80) || "sermon";

  let browser: any;
  try {
    const puppeteer = (await import("puppeteer-core")).default;
    if (process.env.VERCEL) {
      // Vercel은 AWS 람다 표시값을 주지 않아서 크롬에 필요한 라이브러리(libnss3 등)가 풀리지 않습니다.
      // 람다(Node 22)라고 알려 주면 /tmp/al2023/lib 에 라이브러리를 풀고 경로를 잡아 줍니다.
      if (!process.env.AWS_LAMBDA_JS_RUNTIME) process.env.AWS_LAMBDA_JS_RUNTIME = "nodejs22.x";
      const lib = "/tmp/al2023/lib";
      const cur = process.env.LD_LIBRARY_PATH || "";
      if (!cur.split(":").includes(lib)) process.env.LD_LIBRARY_PATH = cur ? `${lib}:${cur}` : lib;
      const chromium = (await import("@sparticuz/chromium")).default;
      browser = await puppeteer.launch({ args: chromium.args, executablePath: await chromium.executablePath(), headless: true, defaultViewport: { width: 900, height: 1200 } });
    } else {
      browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome", headless: true, args: ["--no-sandbox"] });
    }
    const page = await browser.newPage();
    // 입장 비밀번호 쿠키를 함께 보내야 PDF용 화면이 열립니다.
    await page.setCookie({ name: GATE_COOKIE, value: await gateToken(), url: u.origin });
    await page.goto(`${u.origin}${path}?mode=${mode}&lang=${lang}&cols=${cols}`, { waitUntil: "networkidle0", timeout: 30000 });
    await page.evaluate(() => (document as any).fonts?.ready);
    await new Promise((r) => setTimeout(r, 400));
    await page.emulateMediaType("print");
    const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
    return new NextResponse(Buffer.from(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="sermon.pdf"; filename*=UTF-8''${encodeURIComponent(name)}.pdf`,
        "Cache-Control": "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
      },
    });
  } catch (e: any) {
    return NextResponse.json({ error: "PDF를 만들지 못했습니다.", detail: String(e?.message || e).slice(0, 300) }, { status: 500 });
  } finally {
    try { await browser?.close(); } catch {}
  }
}
