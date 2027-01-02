/* fuda：オフラインでも遊べるように。PRE は最初にまとめて保存し、ほかは開いたときに保存する */
var N = 'fuda', V = N + '-a647ecea3e';
var PRE = ["./", "manifest.webmanifest", "icons/icon-192.png", "/common/koubou.js", "/common/kashiore-gothic.css", "fuda.css?v=df55231d36", "js/core.js?v=d716f4b782", "js/se.js?v=e2993c2ac0", "js/glyphs.js?v=95c2c43cb4", "js/hana-art.js?v=a043fb7bda", "js/trump-art.js?v=bea29b82ea", "js/skins.js?v=486d97fe0d", "js/atelier.js?v=8edf5fccc8", "js/stamps.js?v=1c23ced9b7", "js/g-hana.js?v=8c2099653c", "js/g-trump.js?v=2f4518fefa", "js/g-trick.js?v=adb7cb3f61", "js/g-cash.js?v=cc978ca83e", "js/g-more.js?v=bd744459db", "js/g-ofc.js?v=342394bec2", "js/g-canasta.js?v=dce18393ef", "js/g-barbu.js?v=909cc50498", "js/g-bridge.js?v=e7ed8d9e75", "js/g-new.js?v=879654a4d8", "js/g-plus.js?v=d00c3a97af", "js/g-deep.js?v=ebb6de96d0", "js/g-add.js?v=7b74682123", "js/g-tri.js?v=65b90c4268", "js/g-team.js?v=cc4d2f8cdf", "js/g-fuse.js?v=d802141da5", "js/rules.js?v=cff2e13213", "js/rules-more.js?v=cb43f9bb31", "js/rules-big.js?v=28f3b8ff7e", "js/rules-new.js?v=89f4aef329", "js/rules-plus.js?v=c942df0ca7", "js/rules-deep.js?v=fe5ecf234d", "js/rules-add.js?v=8b50eed408", "js/rules-tri.js?v=4dbfa32809", "js/rules-team.js?v=ab7867e81c", "js/rules-fuse.js?v=d2f9095daa", "js/host.js?v=c71d057338", "js/net.js?v=8fde60035d", "js/draw.js?v=1cdebc78c6", "js/draw-more.js?v=2f2aa5e352", "js/draw-big.js?v=98f751c8a4", "js/draw-new.js?v=d57477c002", "js/draw-plus.js?v=2da8d8a651", "js/draw-deep.js?v=df21d9462a", "js/draw-add.js?v=223c62dac3", "js/draw-tri.js?v=cf3e8be0eb", "js/draw-team.js?v=b5327a860b", "js/draw-fuse.js?v=933934cbbe", "js/solver.js?v=7b9c56bd9b", "js/solitaire.js?v=38cf3adaaa", "js/solitaire2.js?v=308a904ceb", "js/solhint.js?v=392cc692f4", "js/app.js?v=52ff6d28e1", "js/lessons.js?v=c246123073", "js/lessons-big.js?v=c74c1df901", "js/lessons-new.js?v=0a73819027", "js/lessons-plus.js?v=1d6ce12a40", "js/lessons-deep.js?v=c3425caefc", "js/lessons-add.js?v=f5a81e103a", "js/lessons-tri.js?v=7780f04cde", "js/lessons-team.js?v=3089d48530", "js/lessons-fuse.js?v=e1aa3536a2", "js/lesson.js?v=762da70271", "js/guide.js?v=5e3990a67d", "js/npc.js?v=1d2683e825", "js/wear.js?v=4ecdabcd71", "cards/alley.svg", "cards/credits.txt", "cards/grain.svg", "cards/h0.webp", "cards/h1.webp", "cards/h10.webp", "cards/h11.webp", "cards/h12.webp", "cards/h13.webp", "cards/h14.webp", "cards/h15.webp", "cards/h16.webp", "cards/h17.webp", "cards/h18.webp", "cards/h19.webp", "cards/h2.webp", "cards/h20.webp", "cards/h21.webp", "cards/h22.webp", "cards/h23.webp", "cards/h24.webp", "cards/h25.webp", "cards/h26.webp", "cards/h27.webp", "cards/h28.webp", "cards/h29.webp", "cards/h3.webp", "cards/h30.webp", "cards/h31.webp", "cards/h32.webp", "cards/h33.webp", "cards/h34.webp", "cards/h35.webp", "cards/h36.webp", "cards/h37.webp", "cards/h38.webp", "cards/h39.webp", "cards/h4.webp", "cards/h40.webp", "cards/h41.webp", "cards/h42.webp", "cards/h43.webp", "cards/h44.webp", "cards/h45.webp", "cards/h46.webp", "cards/h47.webp", "cards/h5.webp", "cards/h6.webp", "cards/h7.webp", "cards/h8.webp", "cards/h9.webp", "cards/hb.svg", "cards/kacho-0.webp", "cards/kacho-1.svg", "cards/kacho-10.webp", "cards/kacho-11.webp", "cards/kacho-12.webp", "cards/kacho-13.webp", "cards/kacho-14.webp", "cards/kacho-15.webp", "cards/kacho-16.webp", "cards/kacho-17.webp", "cards/kacho-18.webp", "cards/kacho-19.webp", "cards/kacho-2.webp", "cards/kacho-20.webp", "cards/kacho-21.webp", "cards/kacho-22.webp", "cards/kacho-23.webp", "cards/kacho-24.webp", "cards/kacho-25.webp", "cards/kacho-26.webp", "cards/kacho-27.webp", "cards/kacho-28.webp", "cards/kacho-29.webp", "cards/kacho-3.webp", "cards/kacho-30.webp", "cards/kacho-31.webp", "cards/kacho-32.webp", "cards/kacho-33.webp", "cards/kacho-34.webp", "cards/kacho-35.webp", "cards/kacho-36.webp", "cards/kacho-37.webp", "cards/kacho-38.webp", "cards/kacho-39.webp", "cards/kacho-4.webp", "cards/kacho-40.webp", "cards/kacho-41.webp", "cards/kacho-42.webp", "cards/kacho-43.webp", "cards/kacho-44.webp", "cards/kacho-45.webp", "cards/kacho-46.webp", "cards/kacho-47.webp", "cards/kacho-5.svg", "cards/kacho-6.webp", "cards/kacho-7.webp", "cards/kacho-8.webp", "cards/kacho-9.svg", "cards/t0.webp", "cards/t1.webp", "cards/t10.webp", "cards/t11.webp", "cards/t12.webp", "cards/t13.webp", "cards/t14.webp", "cards/t15.webp", "cards/t16.webp", "cards/t17.webp", "cards/t18.webp", "cards/t19.webp", "cards/t2.webp", "cards/t20.webp", "cards/t21.webp", "cards/t22.webp", "cards/t23.webp", "cards/t24.webp", "cards/t25.webp", "cards/t26.webp", "cards/t27.webp", "cards/t28.webp", "cards/t29.webp", "cards/t3.webp", "cards/t30.webp", "cards/t31.webp", "cards/t32.webp", "cards/t33.webp", "cards/t34.webp", "cards/t35.webp", "cards/t36.webp", "cards/t37.webp", "cards/t38.webp", "cards/t39.webp", "cards/t4.webp", "cards/t40.webp", "cards/t41.webp", "cards/t42.webp", "cards/t43.webp", "cards/t44.webp", "cards/t45.webp", "cards/t46.webp", "cards/t47.webp", "cards/t48.webp", "cards/t49.webp", "cards/t5.webp", "cards/t50.webp", "cards/t51.webp", "cards/t52.webp", "cards/t53.webp", "cards/t6.webp", "cards/t7.webp", "cards/t8.webp", "cards/t9.webp", "cards/tb.svg", "cards/wood.svg", "se/se4.bin", "fonts/abril.woff2", "fonts/dela.woff2"];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) {
    return Promise.all(PRE.map(function (u) { return c.add(new Request(u, { cache: 'reload' })).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf(N + '-') === 0 && k !== V && k !== N + '-rt' && k !== N + '-font' && k !== N + '-bgm'; }).map(function (k) { return caches.delete(k); }));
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
  /* 曲：一度聞いたものは取っておく（途中からの読み込みには手を出さない） */
  if (/\.m4a$/i.test(u.pathname)) {
    if (req.headers.has('range')) return;
    e.respondWith(caches.match(req).then(function (hit) { return hit || fetch(req).then(function (r) { return r.status === 200 ? put(N + '-bgm', req, r) : r; }); }));
    return;
  }
  if (/\.(mp3|ogg|wav|mp4)$/i.test(u.pathname)) return;
  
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
