// Sayfa ve kod her açılışta ağdan tazelenir; internet yoksa ya da yavaşsa telefondaki kopya açılır.
// Böylece masadaki herkes aynı sürümü görür. Yazı tipi ve simgeler doğrudan telefondan gelir.
const SURUM = 'oyun-1798902867801';
const FILES = ['./', 'style.css', 'app.js', 'engine.js', 'kizma.js', 'papaz.js', 'okey.js', 'okey-kural.js', 'ciz.js', 'tavla.js', 'tavla-kural.js', 'pisti.js', 'isim.js', 'tombala.js', 'ses.js', 'manifest.webmanifest', 'fonts/Rubik-Medium.ttf', 'fonts/Rubik-Bold.ttf', ...['logo', 'tac', 'kapak-kelime', 'kapak-xox', 'kapak-kizma', 'kapak-papaz', 'kapak-okey', 'kapak-ciz', 'kapak-tavla', 'kapak-pisti', 'kapak-isim', 'kapak-tombala', 'torba'].map((x) => `doku/${x}.svg`), 'icons/icon-192.png', ...['koy', 'kabul', 'yanlis', 'sira', 'saat', 'sure', 'bitti', 'zar', 'kart', 'dagit', 'tas', 'taslar', 'pul', 'kir', 'piyon'].map((x) => `sesler/${x}.mp3`)];
const ESKI = ['oyun-1', 'oyun-2', 'oyun-3', 'oyun-4']; // kendini tazeleyemeyen ilk sürümler
self.addEventListener('install', (e) => e.waitUntil(caches.open(SURUM).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const old = (await caches.keys()).filter((x) => x.startsWith('oyun-') && x !== SURUM);
  await Promise.all(old.map((x) => caches.delete(x)));
  await self.clients.claim();
  if (old.some((x) => ESKI.includes(x))) for (const w of await self.clients.matchAll({ type: 'window' })) w.navigate(w.url).catch(() => {});
})()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith('/oyun/')) return;
  const page = e.request.mode === 'navigate', key = page ? './' : e.request;
  e.respondWith((async () => {
    const c = await caches.open(SURUM), have = await c.match(key);
    if (have && /\/(fonts|icons|sesler|doku)\//.test(u.pathname)) return have;
    const net = fetch(page ? './' : e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) e.waitUntil(c.put(key, r.clone())); return r; });
    if (!have) return net;
    net.catch(() => {});
    return Promise.race([net.catch(() => have), new Promise((r) => setTimeout(r, 3000, have))]);
  })());
});
