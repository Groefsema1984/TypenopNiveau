// Typen op Niveau: werkt ook offline. Bij een nieuwe versie verandert de cachenaam.
const CACHE = 'typen-b4420ed443';
const BESTANDEN = ['./', 'index.html', 'actie.js', 'app.b4420ed443.js', 'huisstijl/op-niveau.css', 'huisstijl/fonts/montserrat-latin.woff2', 'huisstijl/fonts/lexend-latin.woff2', 'huisstijl/logo/icoon.svg', 'huisstijl/logo/woordmerk-typen-licht.svg', 'huisstijl/logo/woordmerk-typen-donker.svg', 'huisstijl/logo/woordmerk-algemeen-licht.svg', 'huisstijl/logo/woordmerk-algemeen-donker.svg', 'huisstijl/logo/golfpijl.svg', 'manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(BESTANDEN.map(b => c.add(b).catch(() => null)))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('typen-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // alleen een goed antwoord (r.ok) komt in de cache; bij een storing (bijv. 503) opent de bewaarde app
  // losse pagina's, zoals de zoekpagina's, gewoon van het netwerk: alleen de app zelf hoort als index.html in de cache
  if (e.request.mode === 'navigate' && !/^\/(index\.html)?$/.test(u.pathname)) return;
  if (e.request.mode === 'navigate') { e.respondWith(fetch(e.request).then(r => { if (!r.ok) return caches.match('index.html').then(o => o || r); const k = r.clone(); caches.open(CACHE).then(c => c.put('index.html', k)); return r; }).catch(() => caches.match('index.html'))); return; }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(n => { if (n.ok) { const k = n.clone(); caches.open(CACHE).then(c => c.put(e.request, k)); } return n; })));
});
