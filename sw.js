const CACHE_NAME = 'iptv-pro-ultra-manual-v5-20261207b';
const LOCAL_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/themes.css',
  './css/tv-mode.css',
  './js/skins.js?v=20261207b',
  './js/storage.js?v=20261207b',
  './js/epg.js?v=20261207b',
  './js/playlists.js?v=20261207b',
  './js/player.js?v=20261207b',
  './js/remote.js?v=20261207b',
  './js/app.js?v=20261207b'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(LOCAL_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
