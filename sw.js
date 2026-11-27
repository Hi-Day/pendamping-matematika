// Service worker untuk versi statis: app tetap bisa dibuka tanpa internet.
// build.js mengganti BERKAS dengan daftar semua berkas di dist/ dan VERSI dengan cap waktu build.
const VERSI = '20261127105851';
const BERKAS = ["./","app.js","ikon-180.png","ikon-192.png","ikon-512.png","ikon.svg","manifest.webmanifest","model.js","soal.js","katex/katex.min.css","katex/katex.min.js","katex/contrib/auto-render.min.js","katex/fonts/KaTeX_AMS-Regular.woff2","katex/fonts/KaTeX_Caligraphic-Bold.woff2","katex/fonts/KaTeX_Caligraphic-Regular.woff2","katex/fonts/KaTeX_Fraktur-Bold.woff2","katex/fonts/KaTeX_Fraktur-Regular.woff2","katex/fonts/KaTeX_Main-Bold.woff2","katex/fonts/KaTeX_Main-BoldItalic.woff2","katex/fonts/KaTeX_Main-Italic.woff2","katex/fonts/KaTeX_Main-Regular.woff2","katex/fonts/KaTeX_Math-BoldItalic.woff2","katex/fonts/KaTeX_Math-Italic.woff2","katex/fonts/KaTeX_SansSerif-Bold.woff2","katex/fonts/KaTeX_SansSerif-Italic.woff2","katex/fonts/KaTeX_SansSerif-Regular.woff2","katex/fonts/KaTeX_Script-Regular.woff2","katex/fonts/KaTeX_Size1-Regular.woff2","katex/fonts/KaTeX_Size2-Regular.woff2","katex/fonts/KaTeX_Size3-Regular.woff2","katex/fonts/KaTeX_Size4-Regular.woff2","katex/fonts/KaTeX_Typewriter-Regular.woff2"];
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
