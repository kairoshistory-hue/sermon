import path from "node:path";
import { enText, koText } from "@/lib/ttsText";

// 글 한 토막을 소리 파일(mp3)로 만들어 돌려줍니다. 입장 비밀번호를 넣은 기기에서만 됩니다(middleware).
// 목소리: Supertonic 3 (Supertone Inc.) · sherpa-onnx
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
const SID: Record<string, number> = { f: 1, m: 6 }; // 여성 · 남성

let engine: any = null, line: Promise<unknown> = Promise.resolve();
function load() {
  if (engine) return engine;
  const s = require("sherpa-onnx-node"), d = path.join(process.cwd(), "tts-model");
  const f = (n: string) => path.join(d, n);
  engine = new s.OfflineTts({ model: { supertonic: {
    durationPredictor: f("duration_predictor.int8.onnx"), textEncoder: f("text_encoder.int8.onnx"), vectorEstimator: f("vector_estimator.int8.onnx"), vocoder: f("vocoder.int8.onnx"),
    ttsJson: f("tts.json"), unicodeIndexer: f("unicode_indexer.bin"), voiceStyle: f("voice.bin") }, numThreads: 2, provider: "cpu" } });
  return engine;
}
async function mp3(x: Float32Array, rate: number): Promise<Buffer> { // 44.1kHz → 22.05kHz, 48kbps (1시간에 약 21MB)
  const { Mp3Encoder } = await import("@breezystack/lamejs");
  let peak = 0.01; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > peak) peak = a; }
  const g = Math.min(0.9 / peak, 3) * 32767, n = x.length >> 1, pcm = new Int16Array(n);
  for (let i = 0; i < n; i++) pcm[i] = Math.max(-32768, Math.min(32767, ((x[2 * i] + x[2 * i + 1]) / 2) * g));
  const e = new Mp3Encoder(1, rate / 2, 48), out: Uint8Array[] = [];
  for (let i = 0; i < n; i += 1152) out.push(new Uint8Array(e.encodeBuffer(pcm.subarray(i, i + 1152))));
  out.push(new Uint8Array(e.flush())); return Buffer.concat(out);
}
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams, lang = q.get("l") === "en" ? "en" : "ko", raw = (q.get("t") ?? "").slice(0, 400);
  const text = lang === "en" ? enText(raw) : koText(raw);
  if (!/[\p{L}\p{N}]/u.test(text)) return new Response(null, { status: 204 });
  try {
    const job = line.then(async () => {
      const r = await load().generateAsync({ text, enableExternalBuffer: false, generationConfig: { sid: SID[q.get("v") ?? "f"] ?? SID.f, speed: 1, numSteps: 5, extra: { lang } } });
      return mp3(r.samples, r.sampleRate);
    });
    line = job.catch(() => {});
    const b = await job;
    return new Response(new Uint8Array(b), { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "private, max-age=2592000" } });
  } catch (e: any) { console.error("tts", e); return Response.json({ error: "voice" }, { status: 503 }); }
}
