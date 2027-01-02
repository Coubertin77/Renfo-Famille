const CACHE = 'renfo-famille-v13';
const ASSETS = [
  './',
  './index.html',
  './css/styles.css',
  './styles.css',
  './js/app.js',
  './app.js',
  './js/seed.js',
  './seed.js',
  './js/storage.js',
  './storage.js',
  './js/cloud.js',
  './cloud.js',
  './js/audio.js',
  './audio.js',
  './js/diagrams.js',
  './diagrams.js',
  './js/knowledge.js',
  './knowledge.js',
  './js/supabase-config.js',
  './supabase-config.js',
  './icon.svg',
  './manifest.webmanifest',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => Promise.all(
      ASSETS.map((url) => cache.add(url).catch(() => null))
    ))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request, { cache: 'no-store' })
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy)).catch(() => {});
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
  );
});
