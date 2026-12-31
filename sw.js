// Einfacher Service Worker: erst Netz, bei Offline die letzte gespeicherte Version.
const CACHE = 'gebetszeiten-v2';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  // Audio (Range-Anfragen) nicht anfassen, das stört Safari beim Abspielen
  if (req.method !== 'GET' || url.origin !== location.origin || req.headers.has('range') || url.pathname.includes('/audio/') || req.destination === 'audio') return;
  e.respondWith(
    // no-cache: beim Server nachfragen, ob es Neues gibt. Sonst liefert der Browser bis zu 10 Minuten lang alte Dateien.
    fetch(req, { cache: 'no-cache' }).then(res => {
      if (res.status === 200) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req.url.split('?')[0], copy)); }
      return res;
    }).catch(() => caches.match(req.url.split('?')[0]))
  );
});
