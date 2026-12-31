// Offline: the app itself is saved on install and opens from that saved copy at once; the newest copy is
// fetched behind it and used the next time, so a cold server or a slow phone never holds the screen.
// Recordings and photos are kept after they are first used, or all at once for a governorate ("save for offline").
const C = 'masar-15', MEDIA = 'masar-media', FILES = ['./', 'index.html', 'style.css', 'fonts.css', 'fonts/alexandria-arabic-wght-normal.woff2', 'fonts/alexandria-latin-wght-normal.woff2', 'boot.js', 'app.js', 'api.js', 'core.js', 'data.js', 'stories.js', 'info.js', 'details.js', 'seasons.js', 'food.js', 'arrive.js', 'stay.js', 'events.js', 'walks.js', 'phrases.js', 'packs.js', 'trips.js', 'fonts/rakkas-arabic-400-normal.woff2', 'fonts/rakkas-latin-400-normal.woff2', 'access.js', 'fair.js', 'audio.js', 'photos.js', 'photos/index.json', 'prompts.js', 'features.js', 'map.js', 'i18n.js', 'art.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(C).then((c) => Promise.all(FILES.map((f) => c.add(f).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== C && x !== MEDIA).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
const none = () => new Response('', { status: 504 });
async function media(req) { // whole file once, then always from the phone; answers the partial requests that Safari makes
  const c = await caches.open(MEDIA), key = req.url.split('?')[0]; let r = await c.match(key);
  if (!r) { try { r = await fetch(key); } catch { return none(); } if (!r.ok) return r; await c.put(key, r.clone()).catch(() => {}); }
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || ''); if (!m) return r;
  const b = await r.arrayBuffer(), a = Number(m[1]), z = m[2] ? Math.min(Number(m[2]), b.byteLength - 1) : b.byteLength - 1; if (a > z) return new Response('', { status: 416 });
  return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Type': r.headers.get('Content-Type') || 'audio/mpeg', 'Accept-Ranges': 'bytes', 'Content-Length': String(z - a + 1), 'Content-Range': `bytes ${a}-${z}/${b.byteLength}` } });
}
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  if (/\.(mp3|jpg)$/.test(u.pathname)) return e.respondWith(media(e.request));
  const net = fetch(e.request).then((r) => { if (r.ok) { const copy = r.clone(); return caches.open(C).then((c) => c.put(e.request, copy)).then(() => r); } return r; }).catch(() => null);
  e.waitUntil(net.then(() => {}, () => {}));
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((saved) => saved || net.then((r) => r || (e.request.mode === 'navigate' ? caches.match('index.html') : null)).then((r) => r || none())));
});
