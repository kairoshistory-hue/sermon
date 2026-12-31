// 큐티 읽어 주기 도우미 (하루 큐티 화면과 책별 이어 읽기가 함께 씁니다)
export function chunk(text: string, max = 130): string[] {
  const out: string[] = []; let cur = "";
  for (const s of text.split(/(?<=[.?!”"])\s+/)) {
    if ((cur + " " + s).trim().length > max && cur) { out.push(cur); cur = s; } else cur = (cur + " " + s).trim();
  }
  if (cur) out.push(cur);
  return out.flatMap((c) => (c.length > 220 ? c.match(/.{1,200}(\s|$)/g)!.map((x) => x.trim()) : [c]));
}

// 큐티 본문을 읽을 문단(요소) 단위로 나눕니다.
export function blocksOf(body: Element): HTMLElement[] {
  const out: HTMLElement[] = [];
  for (const el of Array.from(body.children) as HTMLElement[]) {
    if (el.tagName === "OL" || el.tagName === "UL") out.push(...(Array.from(el.children) as HTMLElement[]));
    else if (el.tagName !== "HR") out.push(el);
  }
  return out;
}
// 성경 구절 상자는 절 번호를 빼고 읽습니다.
export const textOf = (el: HTMLElement) =>
  (el.matches(".vbox,.rel")
    ? Array.from(el.querySelectorAll("p")).map((p) => { const c = p.cloneNode(true) as HTMLElement; c.querySelectorAll("sup").forEach((s) => s.remove()); return c.textContent; }).join(". ").replace(/([.?!])\. /g, "$1 ")
    : el.innerText).replace(/\s+/g, " ").trim();

