/* Service worker Jurnal Tendik. Naikkan VERSI setiap kali file aplikasi diganti. */
const VERSI = 'jt-v9';
const FILE = ['./', './index.html', './style.css', './login.css', './admin.css', './member.css', './script.js', './storage.js', './config.js',
  './manifest.webmanifest', './image/logo-jt.png', './image/ilustrasi-1.svg', './image/ilustrasi-2.svg', './image/ilustrasi-3.svg'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(VERSI)
      .then(c => Promise.allSettled(FILE.map(f => c.add(f))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSI).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Data Firebase/Firestore selalu langsung ke jaringan (jangan di-cache).
  if (url.origin !== location.origin && !/cdnjs\.cloudflare\.com|gstatic\.com/.test(url.host)) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res && res.ok) { const salinan = res.clone(); caches.open(VERSI).then(c => c.put(req, salinan)); }
      return res;
    }).catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
  );
});