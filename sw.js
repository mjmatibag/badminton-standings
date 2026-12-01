/* App-shell service worker: makes the hosted app installable (Chrome requires
 * a real fetch handler) and lets the installed app open with no network.
 * Pages are network-first so the build-stamp self-update check stays honest;
 * static shell files are cache-first. Cross-origin requests (Firebase SDK,
 * CDN) pass straight through. */
const CACHE = 'bq-shell-v2';
const SHELL = ['manifest.json', 'icon-512.png', 'app.html', 'index.html', 'view/index.html'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => clients.claim())
  );
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  const wantsPage = e.request.mode === 'navigate' ||
    (e.request.headers.get('accept') || '').indexOf('text/html') !== -1;
  if (wantsPage){
    e.respondWith(fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return r;
    }).catch(() => caches.match(e.request)));
  } else {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
  }
});
