// Other apps can share this web address (GitHub Pages), so only Trip Wallet's own old copies are cleared.
// Keeps a copy of the app shell so it opens without a connection. Network first, cache as fallback.
const CACHE = 'trip-wallet-v13';
// Fonts and the map library come from other sites; keep a copy so the app still looks right offline.
const KEEP = ['fonts.googleapis.com', 'fonts.gstatic.com', 'unpkg.com'];
const SHELL = ['./', 'index.html', 'app.css', 'app.js', 'guide.js', 'food.js', 'help.js', 'auto.js', 'config.js', 'icon.svg', 'manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('trip-wallet-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (KEEP.includes(u.hostname)) { e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }))); return; }
  if (u.origin !== location.origin) return;
  // GitHub Pages lets browsers reuse files for 10 minutes; always ask, so a new version shows at once and never mixes with the old one.
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
