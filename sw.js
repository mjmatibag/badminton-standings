/* Installability only: a no-op fetch handler lets Chrome offer "Install app".
 * Network-first everything — the app is online-first (cloud data) and its
 * own self-update check handles fresh code. */
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('fetch', e => {});
