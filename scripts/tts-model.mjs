// 빌드할 때 읽어 주기 목소리 모델(Supertonic 3, sherpa-onnx 배포본)을 내려받아 tts-model/ 에 풉니다.
// 한 번 받은 것은 .next/cache 에 남겨 다음 빌드에서 다시 씁니다.
// 실패해도 빌드는 계속합니다. (그때는 휴대폰에 들어 있는 목소리로 읽습니다)
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import bz2 from "unbzip2-stream";
import tar from "tar-stream";

const URL_ = "https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2";
const SHA = "82fa96f91c4ef8abaae3a14a3f4153facf88bed821d1f7331cec2700f432c427";
const OUT = "tts-model", CACHE = ".next/cache/tts-model", MARK = "ok-" + SHA.slice(0, 12);
const has = (d) => fs.existsSync(path.join(d, MARK));
try {
  if (!has(OUT) && has(CACHE)) fs.cpSync(CACHE, OUT, { recursive: true });
  if (!has(OUT)) {
    console.log("목소리 모델을 내려받습니다 (약 123MB)…");
    const r = await fetch(URL_); if (!r.ok) throw new Error("HTTP " + r.status);
    const buf = Buffer.from(await r.arrayBuffer());
    if (createHash("sha256").update(buf).digest("hex") !== SHA) throw new Error("파일이 예상과 다릅니다");
    fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
    const x = tar.extract();
    const end = new Promise((ok, no) => { x.on("finish", ok); x.on("error", no); });
    x.on("entry", (h, s, next) => {
      if (h.type !== "file") { s.resume(); s.on("end", next); return; }
      s.pipe(fs.createWriteStream(path.join(OUT, path.basename(h.name)))).on("finish", next);
    });
    const b = bz2(); b.on("error", (e) => x.destroy(e));
    const parts = []; for (let i = 0; i < buf.length; i += 1 << 20) parts.push(buf.subarray(i, i + (1 << 20)));
    Readable.from(parts).pipe(b).pipe(x);
    await end;
    fs.writeFileSync(path.join(OUT, MARK), "");
  }
  if (!has(CACHE)) { fs.mkdirSync(path.dirname(CACHE), { recursive: true }); fs.cpSync(OUT, CACHE, { recursive: true }); }
  console.log("목소리 모델 준비됨");
} catch (e) { console.warn("목소리 모델을 준비하지 못했습니다:", e?.message ?? e); }
