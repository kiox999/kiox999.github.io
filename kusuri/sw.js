/* くすり帳：オフライン用。SHELL を変えたら版を上げる */
var V = 'kusuri-v60';
var SHELL = ['./', 'index.html', 'app.js', 'app.css', 'manifest.webmanifest', 'data/drugs.json', 'data/spectrum.json', 'data/kampo.json', 'data/switch.json', 'data/infect.json', 'data/combo.json', 'icons/icon-192.png', '/common/koubou.js', '/common/kashiore-gothic.css'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('kusuri-') === 0 && k !== V && k !== 'kusuri-font'; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u = new URL(req.url);
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com' || (u.origin === location.origin && u.pathname.indexOf('/common/fonts/') === 0)) {
    e.respondWith(caches.open('kusuri-font').then(function (c) {
      return c.match(req).then(function (hit) {
        var net = fetch(req).then(function (r) { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(function () { return hit; });
        return hit || net;
      });
    }));
    return;
  }
  if (u.origin !== location.origin) return;
  /* 通信できれば最新、だめなら保存分 */
  var key = req.mode === 'navigate' ? 'index.html' : req;
  /* 電波が弱いときは3秒で保存分に切り替え、裏で更新する */
  var net = fetch(req).then(function (r) {
    if (r && r.ok) { var cp = r.clone(); caches.open(V).then(function (c) { c.put(key, cp); }); }
    return r;
  });
  e.respondWith(caches.match(key, { ignoreSearch: true }).then(function (hit) {
    if (!hit) return net;
    return Promise.race([net.catch(function () { return hit; }), new Promise(function (ok) { setTimeout(function () { ok(hit); }, 3000); })]);
  }));
});
