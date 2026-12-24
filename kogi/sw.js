/* きょうの講義：オフライン用。SHELL を変えたら版を上げる */
var V = 'kogi-v14' + '-art24c';
var SHELL = ['./', 'index.html', 'kogi.css', 'kogi.js', 'fav.js', 'play.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'shorei/shorei.css', 'shorei/shorei.js', '/common/koubou.js'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL).catch(function () {}); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('kogi-') === 0 && k !== V && k !== 'kogi-pages' && k !== 'kogi-font'; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function netFirst(req, cache) {
  return fetch(req).then(function (r) {
    if (r && r.ok) { var cp = r.clone(); caches.open(cache).then(function (c) { c.put(req, cp); }); }
    return r;
  }).catch(function () { return caches.match(req, { ignoreSearch: true }); });
}
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u = new URL(req.url);
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com' || (u.origin === location.origin && u.pathname.indexOf('/common/fonts/') === 0)) {
    e.respondWith(caches.open('kogi-font').then(function (c) {
      return c.match(req).then(function (hit) {
        var net = fetch(req).then(function (r) { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(function () { return hit; });
        return hit || net;
      });
    }));
    return;
  }
  if (u.origin !== location.origin) return;
  if (u.pathname.indexOf('/common/') === 0 && /\.(js|css)$/.test(u.pathname)) { e.respondWith(fetch(req, { cache: 'no-cache' }).then(function (r) { if (r && r.ok) { var cp = r.clone(); caches.open(V).then(function (c) { c.put(req, cp); }); } return r; }).catch(function () { return caches.match(req, { ignoreSearch: true }); })); return; }
  /* 一覧のデータ・講義・症例・PDF：通信できれば最新、だめなら一度開いたもの */
  if (/\/kogi\/(.*data\/.+\.json|l\/|s\/|pdf\/|shorei\/)/.test(u.pathname) || req.mode === 'navigate') { e.respondWith(netFirst(req, 'kogi-pages')); return; }
  e.respondWith(caches.open(V).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req).then(function (r) { if (r && r.ok) c.put(req, r.clone()); return r; }).catch(function () { return hit; });
      return hit || net;
    });
  }));
});
