// 유튜브 재생기 불러오기 (큐티 알람, 기도)
declare global { interface Window { YT?: any; onYouTubeIframeAPIReady?: () => void } }
export function loadYT(): Promise<any> {
  return new Promise((res) => {
    if (window.YT?.Player) return res(window.YT);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev?.(); res(window.YT); };
    if (!document.getElementById("yt-api")) {
      const s = document.createElement("script");
      s.id = "yt-api"; s.src = "https://www.youtube.com/iframe_api";
      s.onerror = () => s.remove(); // 다음에 다시 시도할 수 있게
      document.head.appendChild(s);
    }
  });
}
