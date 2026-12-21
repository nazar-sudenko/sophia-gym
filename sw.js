// Keeps the app working offline. Bump VERSION when files change.
const VERSION = 'sophi-gym-v26';
const FILES = ['./', 'index.html', 'app.css', 'app.js', 'data.js', 'muscles.js', 'fx.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION && k !== 'fonts'; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.hostname.indexOf('fonts.g') === 0) {
    // Fonts: use the saved copy, fetch once when online.
    e.respondWith(caches.open('fonts').then(function (c) {
      return c.match(e.request).then(function (hit) {
        return hit || fetch(e.request).then(function (r) { c.put(e.request, r.clone()); return r; });
      });
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  // App files: try the network so updates arrive, fall back to the saved copy offline.
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(function (r) {
    const copy = r.clone(); caches.open(VERSION).then(function (c) { c.put(e.request, copy); });
    return r;
  }).catch(function () {
    return caches.match(e.request).then(function (hit) { return hit || caches.match('index.html'); });
  }));
});
