// Modo sin conexión. Al publicar una versión nueva, sube el número.
const VERSION = 'callejero-v22';
const FONTS = 'callejero-fuentes';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('callejero-') && k !== VERSION && k !== FONTS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open(FONTS).then(c => c.match(r).then(m => m || fetch(r).then(x => { if (x.ok || x.type === 'opaque') c.put(r, x.clone()); return x; }))).catch(() => Response.error()));
    return;
  }
  if (u.origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(r.mode === 'navigate' ? 'index.html' : r, { ignoreSearch: true })).then(m => m || fetch(r)));
});
