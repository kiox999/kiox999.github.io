/* fuda：オフラインでも遊べるように。PRE は最初にまとめて保存し、ほかは開いたときに保存する */
var N = 'fuda', V = N + '-79bb13394c';
var PRE = ["./", "manifest.webmanifest", "icons/icon-192.png", "/common/koubou.js", "/common/kashiore-gothic.css", "fuda.css?v=f9b0d55aa4", "js/core.js?v=be42ca1e0b", "js/glyphs.js?v=95c2c43cb4", "js/hana-art.js?v=a357416881", "js/trump-art.js?v=dfe8bfb4af", "js/g-hana.js?v=168bb432dc", "js/g-trump.js?v=3356177e76", "js/g-trick.js?v=330318c019", "js/g-cash.js?v=cc978ca83e", "js/rules.js?v=73df7a49f2", "js/host.js?v=94906edb7a", "js/net.js?v=3798b7af72", "js/draw.js?v=4f03f06eeb", "js/solver.js?v=b32ed47c4f", "js/solitaire.js?v=80192c656e", "js/app.js?v=b1e25c9af8"];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) {
    return Promise.all(PRE.map(function (u) { return c.add(new Request(u, { cache: 'reload' })).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf(N + '-') === 0 && k !== V && k !== N + '-rt' && k !== N + '-font'; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function put(cache, req, r) { if (r && (r.ok || r.type === 'opaque')) { var cp = r.clone(); caches.open(cache).then(function (c) { c.put(req, cp); }); } return r; }
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u = new URL(req.url);
  /* フォントと Firebase の読み込みファイルは一度取ったら使い回す */
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com' || (u.hostname === 'www.gstatic.com' && u.pathname.indexOf('/firebasejs/') === 0)) {
    e.respondWith(caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (r) { return put(N + '-font', req, r); }).catch(function () { return hit; });
      return hit || net;
    }));
    return;
  }
  if (u.origin !== location.origin) return;
  if (/\.(m4a|mp3|ogg|wav|mp4)$/i.test(u.pathname)) return;
  
  /* 工房共通の部品（カシスなど）は、つながっていれば必ず最新を使う */
  if (u.pathname.indexOf('/common/') === 0 && /\.(js|css)$/.test(u.pathname)) {
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(function (r) { return put(N + '-rt', req, r); }).catch(function () { return caches.match(req, { ignoreSearch: true }); }));
    return;
  }
  /* 画面：通信できれば最新、だめなら保存分 */
  if (req.mode === 'navigate') {
    var key = u.pathname;
    e.respondWith(fetch(req).then(function (r) { return put(V, key, r); }).catch(function () {
      return caches.match(key, { ignoreSearch: true }).then(function (h) { return h || caches.match("/fuda/index.html"); });
    }));
    return;
  }
  /* そのほか：保存分をすぐ返し、裏で新しくする */
  e.respondWith(caches.match(req).then(function (hit) {
    var net = fetch(req).then(function (r) { return put(N + '-rt', req, r); }).catch(function () {
      return hit || caches.match(req, { ignoreSearch: true });
    });
    return hit || net;
  }));
});
