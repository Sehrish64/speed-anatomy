// Speed Anatomy service worker — PWA offline support (13 Dec 2026 preview)
// Strategy: pages/assets pehle cache se (foran khule), peeche network se
// fresh copy cache mein. 3D models (.glb/.b64) sirf runtime cache mein —
// pehli dafa load hon to agli dafa offline bhi chalein, lekin install par
// zabardasti download NAHI (page speed law: halka rakho).
var CACHE = 'speed-anatomy-v1';
var CORE = [
  './', './index.html', './styles.css',
  './data.js', './app.js', './quiz.js', './topic.js', './clinical-tips.js',
  './spotter-data.js', './pwa.js', './manifest.webmanifest',
  './icon-192.png', './icon-512.png',
  './foramina.html', './vertebrae.html', './quiz-hub.html',
  './clinical-case.html', './ghaltiyan.html',
  './spotter.html', './daily-challenge.html', './spine.html', './progress.html',
  './hand.html', './cage.html', './heart.html', './brain.html',
  './nerves.html', './muscles.html', './arteries.html',
  './shoulder.html', './arm.html', './elbow.html'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      // Ek file fail ho to poora install na ruke.
      return Promise.all(CORE.map(function (u) {
        return c.add(u).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k === CACHE ? null : caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      // Cache hit = foran jawab, network peeche update karta rahe.
      return hit || net;
    })
  );
});
