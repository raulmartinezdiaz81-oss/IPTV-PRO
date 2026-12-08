const CACHE_NAME = 'iptv-pro-ultra-v20261208c';
const LOCAL_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/themes.css',
  './css/tv-mode.css',
  './js/skins.js?v=20261208c',
  './js/storage.js?v=20261208c',
  './js/epg.js?v=20261208c',
  './js/playlists.js?v=20261208c',
  './js/player.js?v=20261208c',
  './js/remote.js?v=20261208c',
  './js/app.js?v=20261208c'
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
