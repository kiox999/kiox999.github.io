/* けさの医療ニュース：オフライン用。SHELL を変えたら版を上げる */
var V = 'news-v6' + '-art24c';
var SHELL = ['./', 'index.html', 'art.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', '/common/koubou.js'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf('news-') === 0 && k !== V && k !== 'news-data' && k !== 'news-font'; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function netFirst(req, cache, key) {
  return fetch(req).then(function (r) {
    if (r && r.ok) { var cp = r.clone(); caches.open(cache).then(function (c) { c.put(key || req, cp); }); }
    return r;
  }).catch(function () { return caches.match(key || req, { ignoreSearch: true }); });
}
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u = new URL(req.url);
  /* フォントは一度取ったら使い回す */
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com' || (u.origin === location.origin && u.pathname.indexOf('/common/fonts/') === 0)) {
    e.respondWith(caches.open('news-font').then(function (c) {
      return c.match(req).then(function (hit) {
        var net = fetch(req).then(function (r) { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(function () { return hit; });
        return hit || net;
      });
    }));
    return;
  }
  if (u.origin !== location.origin) return;
  /* ニュースのデータ：通信できれば最新、だめなら保存分 */
  if (/\/news\/(data|manga)\/.+\.json$/.test(u.pathname)) { e.respondWith(netFirst(req, 'news-data', u.pathname)); return; }
  /* 4コマの絵は保存せず、そのまま通信で */
  if (/\/news\/manga\//.test(u.pathname)) return;
  /* 画面本体：通信できれば最新、だめなら保存分 */
  if (req.mode === 'navigate') { e.respondWith(netFirst(req, V, 'index.html')); return; }
  /* そのほか（アイコン・共通スクリプト）：保存分をすぐ返し、裏で更新 */
  e.respondWith(caches.open(V).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req).then(function (r) { if (r && r.ok) c.put(req, r.clone()); return r; }).catch(function () { return hit; });
      return hit || net;
    });
  }));
});
