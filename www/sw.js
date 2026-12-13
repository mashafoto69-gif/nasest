// Offline cache for the web version. Bump the number after every change to the app.
const CACHE = 'nasest-1';
const FILES = ['./', 'index.html', 'app.css', 'app.js', 'native.js', 'pwa.js', 'privacy.html', 'manifest.webmanifest', 'icon-192.png',
  ...['nunito-cyrillic-400','nunito-cyrillic-600','nunito-cyrillic-800','nunito-latin-400','nunito-latin-600','nunito-latin-800','neucha-cyrillic-400','neucha-latin-400'].map(f => `fonts/${f}-normal.woff2`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET') e.respondWith(caches.match(e.request).then(r => r || fetch(e.request))); });
