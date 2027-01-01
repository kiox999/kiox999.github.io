/* くすり帳：オフライン用。SHELL を変えたら版を上げる */
var V = 'kusuri-v108' + '-art24';
var SHELL = ['./', 'index.html', 'app.js', 'app.css', 'manifest.webmanifest', 'data/drugs.json', 'data/spectrum.json', 'data/kampo.json', 'data/switch.json', 'data/infect.json', 'data/combo.json', 'data/tsukai.json', 'icons/icon-192.png', 'icons/apple-touch-icon.png', '/icons/logo.svg', '/common/koubou.js', '/common/kashiore-gothic.css'];
var FONTS = ['Black', 'ExtraBold', 'Regular'].reduce(function (a, w) { return a.concat(['base', 'kanji1', 'kanji2'].map(function (p) { return '/common/fonts/KashioreGothic-' + w + '-' + p + '.woff2'; })); }, []);
var GF = 'https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap';
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () {
    /* 字体は失敗しても止めない */
    return caches.open('kusuri-font').then(function (f) {
      return Promise.all(FONTS.map(function (u) { return f.add(u).catch(function () {}); }).concat([
        fetch(GF).then(function (r) { if (!r.ok) return; return f.put(GF, r.clone()).then(function () { return r.text(); }).then(function (css) {
          var us = (css.match(/url\((https:[^)]+)\)/g) || []).map(function (x) { return x.slice(4, -1); });
          return Promise.all(us.map(function (u) { return fetch(u, { mode: 'no-cors' }).then(function (rr) { return f.put(u, rr); }).catch(function () {}); }));
        }); }).catch(function () {})
      ]));
    });
  }).then(function () { return self.skipWaiting(); }));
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
