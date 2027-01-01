// 화면 파일을 한 벌로 담아 두고 그것부터 쓴다. 그래서 바로 열리고 인터넷이 없어도 된다.
// 새 버전은 뒤에서 한 벌을 다 받은 다음에 바뀐다. 글꼴은 커서 따로 담고 버전이 올라도 다시 받지 않는다
const V = '3', CACHE = 'jupsyo-' + V, FONT = 'jupsyo-font-1', FILES = ["./", "./style.css?v=3", "./pics.js?v=3", "./app.js?v=3", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-mask-512.png", "./icons/icon-180.png", "./icons/icon-48.png"], FONTS = ["https://cdn.jsdelivr.net/npm/galmuri@2.40.3/dist/Galmuri11.woff2", "https://cdn.jsdelivr.net/npm/galmuri@2.40.3/dist/Galmuri11-Bold.woff2", "https://cdn.jsdelivr.net/npm/galmuri@2.40.3/dist/Galmuri9.woff2", "https://cdn.jsdelivr.net/npm/galmuri@2.40.3/dist/Galmuri14.woff2"];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
  // 올리는 중이라 옛 화면이 섞여 왔으면 받지 않는다. 쓰던 버전을 그대로 쓰고 다음에 다시 받는다
  if (!(await (await c.match('./')).text()).includes(`app.js?v=${V}"`)) { await caches.delete(CACHE); throw new Error('화면이 아직 옛 버전이에요'); }
  const f = await caches.open(FONT);
  await Promise.all(FONTS.map(async u => { try { if (!await f.match(u)) await f.add(new Request(u, { mode: 'cors', credentials: 'omit' })); } catch {} }));
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('jupsyo-') && k !== CACHE && k !== FONT) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), at = self.registration.scope;
  if (e.request.method !== 'GET') return;
  if (FONTS.includes(u.href)) return e.respondWith(caches.open(FONT).then(async c => await c.match(u.href) || fetch(e.request).then(r => { if (r.ok) e.waitUntil(c.put(u.href, r.clone())); return r; })));
  if (u.origin !== location.origin) return;
  const page = e.request.mode === 'navigate' && [at, at + 'index.html'].includes(u.origin + u.pathname);
  if (page || FILES.some(f => new URL(f, at).href === u.href)) e.respondWith(caches.open(CACHE).then(c => c.match(page ? './' : e.request)).then(r => r || fetch(e.request)));
});
