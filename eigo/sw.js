/* eigo：オフラインでも遊べるように。PRE は最初にまとめて保存し、ほかは開いたときに保存する */
var N = 'eigo', V = N + '-8084d6e54d' + '-2';
var PRE = ["./", "course.js", "data.js", "data2.js", "data3.js", "data4.js", "data5.js", "data6.js", "data7.js", "drama.js", "drama2.js", "icons/apple-touch-icon.png", "icons/cassis-v2-apple-touch-icon.png", "icons/cassis-v2-favicon-32.png", "icons/cassis-v2-icon-192.png", "icons/cassis-v2-icon-512.png", "icons/cassis-v2-icon-maskable-512.png", "icons/cassis-v2-icon.svg", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/icon.svg", "index.html", "manifest.webmanifest", "portraits.webp", "triage.js", "ward.js", "yomi.js", "/common/koubou.js", "/common/ksync.js"];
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
      return caches.match(key, { ignoreSearch: true }).then(function (h) { return h || caches.match("/eigo/index.html"); });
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
