// Mode offline Transumin (dinyalakan dari Pengaturan).
// Halaman utama network-first: saat online selalu ambil versi terbaru,
// cache hanya dipakai bila jaringan gagal. Aset lain cache-first.
const CACHE = 'transumin-offline-v1';

addEventListener('install', () => skipWaiting());

addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) {
    if (k !== CACHE) await caches.delete(k);
  }
  await clients.claim();
})()));

addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  const isPage = req.mode === 'navigate' ||
    url.pathname === '/' || url.pathname.endsWith('/index.html');

  if (isPage) {
    e.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        const cache = await caches.open(CACHE);
        cache.put('./index.html', fresh.clone());
        return fresh;
      } catch {
        const cache = await caches.open(CACHE);
        return (await cache.match(req, { ignoreSearch: true })) ||
          (await cache.match('./index.html')) ||
          (await cache.match('./')) ||
          Response.error();
      }
    })());
    return;
  }

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    const fresh = await fetch(req);
    if (fresh.ok) cache.put(req, fresh.clone());
    return fresh;
  })());
});
