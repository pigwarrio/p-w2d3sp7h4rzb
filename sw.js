// Offline cache. Raise the version whenever any app file changes.
const CACHE = 'regimen-1.10.0';
const FILES = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'store.js', 'ui/app.js', 'ui/figures.js', 'ui/icons.js', 'ui/charts.js', 'logic/dates.js', 'logic/training.js', 'logic/nutrition.js', 'logic/calendar-file.js', 'data/exercises.js', 'data/program.js', 'data/meals.js', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('regimen-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
