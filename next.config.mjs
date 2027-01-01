/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: true,
  experimental: {
    // PDF 만들기(카톡 보내기)에 쓰는 크롬 브라우저 파일을 서버에 함께 올립니다.
    serverComponentsExternalPackages: ["@sparticuz/chromium", "puppeteer-core", "sherpa-onnx-node", "@breezystack/lamejs"],
    outputFileTracingIncludes: { "/api/pdf": ["./node_modules/@sparticuz/chromium/bin/**"],
      // 읽어 주기 목소리 (화면을 꺼도 나오는 소리 파일을 서버에서 만듦)
      "/api/tts": ["./tts-model/**", "./node_modules/sherpa-onnx-linux-x64/**"] },
  },
};
