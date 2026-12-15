/* Guarda la app para que abra rápido y funcione con mala señal.
   Si cambias archivos, sube el número de VERSION. */
const VERSION = 'la-mafia-v10';
const ARCHIVOS = ['./', './index.html', './css/styles.css', './js/qrcode.js', './js/data.js', './js/fondo.js', './js/app.js', './js/intro.js',
  './manifest.webmanifest', './assets/logo.png', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
  './assets/fonts/bricolage-grotesque-latin-standard-normal.woff2', './assets/fonts/figtree-latin-wght-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && (e.request.url.startsWith(self.location.origin) || e.request.url.includes('fonts.'))) {
      const c = r.clone(); caches.open(VERSION).then(ca => ca.put(e.request, c));
    }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});