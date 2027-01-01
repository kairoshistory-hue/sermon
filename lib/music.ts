// 기도에 쓸 내 음악 파일을 이 기기(브라우저)에만 보관합니다. 인터넷에 올리지 않습니다.
export type Music = { name: string; file: Blob };
function open(): Promise<IDBDatabase> {
  return new Promise((ok, no) => { const q = indexedDB.open("prayer", 1); q.onupgradeneeded = () => q.result.createObjectStore("music"); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
}
async function act<X>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest): Promise<X> {
  const db = await open();
  return new Promise((ok, no) => { const t = db.transaction("music", mode), q = f(t.objectStore("music")); t.oncomplete = () => { db.close(); ok(q.result as X); }; t.onerror = t.onabort = () => { db.close(); no(t.error); }; });
}
export const getMusic = () => act<Music | undefined>("readonly", (s) => s.get("main"));
export async function putMusic(m: Music) { await act("readwrite", (s) => s.put(m, "main")); navigator.storage?.persist?.().catch(() => {}); }
export const dropMusic = () => act("readwrite", (s) => s.delete("main"));
