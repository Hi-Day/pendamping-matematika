// Service worker untuk versi statis: app tetap bisa dibuka tanpa internet.
// build.js mengganti BERKAS dengan daftar semua berkas di dist/ dan VERSI dengan cap waktu build.
const VERSI = '__VERSI__';
const BERKAS = ['__BERKAS__'];
const CACHE = 'pendamping-' + VERSI;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BERKAS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // buang cache dari build sebelumnya
  e.waitUntil(caches.keys()
    .then(daftar => Promise.all(daftar.filter(k => k.startsWith('pendamping-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Jaringan dulu supaya pembaruan langsung terlihat; cache hanya dipakai saat luring.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok) { const salin = res.clone(); caches.open(CACHE).then(c => c.put(e.request, salin)); }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))),
  );
});
