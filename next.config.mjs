/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: true,
  experimental: {
    // PDF 만들기(카톡 보내기)에 쓰는 크롬 브라우저 파일을 서버에 함께 올립니다.
    serverComponentsExternalPackages: ["@sparticuz/chromium", "puppeteer-core"],
    outputFileTracingIncludes: { "/api/pdf": ["./node_modules/@sparticuz/chromium/bin/**"] },
  },
};
