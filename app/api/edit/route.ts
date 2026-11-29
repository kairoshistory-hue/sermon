import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// 설정값 (Vercel 환경 변수로 바꿀 수 있습니다)
const PASSWORD = process.env.EDIT_PASSWORD || "2579";
const REPO = process.env.GITHUB_REPO || "kairoshistory-hue/sermon";
const BRANCH = process.env.GITHUB_BRANCH || "main";
const TOKEN = process.env.GITHUB_TOKEN || "";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const b64d = (s: string) => Buffer.from(s, "base64").toString("utf8");
const b64e = (s: string) => Buffer.from(s, "utf8").toString("base64");

// 파일 머리말(--- ... ---)은 그대로 두고 본문만 바꿉니다.
function replaceBody(raw: string, body: string) {
  const m = raw.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n/);
  const head = m ? m[0] : "";
  return head + "\n" + body.replace(/^\s+/, "").replace(/\s*$/, "\n");
}

export async function POST(req: Request) {
  let j: { password?: string; action?: string; slug?: string; kind?: "sermon" | "summary"; body?: string };
  try { j = await req.json(); } catch { return NextResponse.json({ error: "요청 형식 오류" }, { status: 400 }); }

  if (String(j.password ?? "") !== PASSWORD) {
    await sleep(800);
    return NextResponse.json({ error: "비밀번호가 맞지 않습니다." }, { status: 401 });
  }
  if (j.action === "check") return NextResponse.json({ ok: true, ready: !!TOKEN });

  const slug = String(j.slug ?? "");
  if (!/^[\w\-]+$/.test(slug)) return NextResponse.json({ error: "잘못된 설교 주소" }, { status: 400 });
  if (typeof j.body !== "string" || j.body.trim().length < 10) return NextResponse.json({ error: "내용이 비어 있습니다." }, { status: 400 });
  if (!TOKEN) return NextResponse.json({ error: "저장 기능이 아직 설정되지 않았습니다 (GITHUB_TOKEN 없음).", needToken: true }, { status: 503 });

  const path = `content/sermons/${slug}${j.kind === "summary" ? ".summary" : ""}.md`;
  const url = `https://api.github.com/repos/${REPO}/contents/${encodeURIComponent(path).replace(/%2F/g, "/")}`;
  const headers = { Authorization: `Bearer ${TOKEN}`, Accept: "application/vnd.github+json", "User-Agent": "sermon-editor" };

  const cur = await fetch(`${url}?ref=${BRANCH}`, { headers, cache: "no-store" });
  let sha: string | undefined; let raw = "";
  if (cur.ok) { const d = await cur.json(); sha = d.sha; raw = b64d(d.content); }
  else if (!(cur.status === 404 && j.kind === "summary")) return NextResponse.json({ error: `GitHub 읽기 실패 (${cur.status})` }, { status: 502 });

  const next = j.kind === "summary" ? j.body.replace(/\s*$/, "\n") : replaceBody(raw, j.body);
  if (next === raw) return NextResponse.json({ ok: true, unchanged: true });

  const put = await fetch(url, {
    method: "PUT", headers,
    body: JSON.stringify({ message: `폰에서 수정: ${slug}${j.kind === "summary" ? " (요약)" : ""}`, content: b64e(next), sha, branch: BRANCH }),
  });
  if (!put.ok) return NextResponse.json({ error: `GitHub 저장 실패 (${put.status})` }, { status: 502 });
  return NextResponse.json({ ok: true });
}
