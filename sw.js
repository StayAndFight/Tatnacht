// Hält nur die Startseite vor, damit Tatnacht auch ohne Netz aufgeht. Das Spiel selbst legt index.html ab.
const NAME = 'tatnacht-start-1', DATEIEN = ['./', 'symbol-180.png', 'symbol-192.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(NAME).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url), seite = e.request.mode === 'navigate';
  if (e.request.method !== 'GET' || u.origin !== location.origin || !(seite || /symbol-\d+\.png$/.test(u.pathname))) return;
  const schluessel = seite ? './' : e.request;
  e.respondWith(caches.open(NAME).then(async (c) => {
    try {
      const r = await Promise.race([fetch(e.request), new Promise((_, n) => setTimeout(n, 4000))]);
      if (r.ok) c.put(schluessel, r.clone()); return r;
    } catch (x) { return (await c.match(schluessel)) || fetch(e.request); }
  }));
});
