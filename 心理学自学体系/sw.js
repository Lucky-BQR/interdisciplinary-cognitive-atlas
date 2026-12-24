const CACHE_NAME = 'psyche-odyssey-v3.0.0';
const ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './data/01_curriculum.js',
  './data/02_concepts_schools.js',
  './data/03_roundtable_cases.js',
  './data/04_effects_studies.js',
  './data/05_scales_emotions.js',
  './data/06_v2_expansion.js',
  './data/07_v3_concepts.js',
  './data/08_v3_cases_books.js',
  './js/lab_experiments.js',
  './js/app.js',
  './icon.svg',
  './manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// Network-First：优先拉取最新文件并更新缓存，离线时自动回退缓存
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
