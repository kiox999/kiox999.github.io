/* オフライン用キャッシュ。ビルドごとに CACHE 名が変わり、古いキャッシュは削除される */
var CACHE = 'kokushi-20261223policy' + '-art24';
var FILES = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192-v2.png', 'icons/icon-512-v2.png',
             'icons/icon-maskable-512-v2.png', 'icons/apple-touch-icon-v2.png', 'privacy.html', 'terms.html'];
/* 問題データと別冊の画像は、初回にまとめて取らず、開いたときにキャッシュする。
   版番号（CACHE）にはこれらの中身も含まれる（tools/stamp.py）ので、データを直せば入れ替わる */
var LAZY = ['data/kokushi.js', 'data/ref.js', 'sync.bundle.js'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k.indexOf('kokushi-') === 0 && k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  if(e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if(url.origin !== location.origin) return;
  /* ページ本体は通信できれば最新を取り、だめならキャッシュ。問題データはキャッシュ優先 */
  if(e.request.mode === 'navigate'){
    /* 利用規約などの別ページは、そのページとしてキャッシュする（アプリ本体の index.html を上書きしない） */
    var sub = /\/(privacy|terms)\.html$/.exec(url.pathname);
    var key = sub ? sub[1] + '.html' : 'index.html';
    e.respondWith(fetch(e.request).then(function(r){
      if(r.ok){ var copy = r.clone(); caches.open(CACHE).then(function(c){ c.put(key, copy); }); }
      return r;
    }).catch(function(){ return caches.match(key).then(function(h){ return h || caches.match('index.html'); }); }));
    return;
  }
  /* 設定ファイルは小さいので通信できれば最新を使う（キーの変更をすぐ反映するため） */
  if(false){
    e.respondWith(fetch(e.request).then(function(r){
      var copy = r.clone(); caches.open(CACHE).then(function(c){ c.put('firebase-config.js', copy); }); return r;
    }).catch(function(){ return caches.match('firebase-config.js', {ignoreSearch:true}); }));
    return;
  }
  /* 正答率の書き出し（毎日更新）はキャッシュしない */
  if(/\/data\/stats\.json$/.test(url.pathname)) return;
  var lazy = LAZY.some(function(n){ return url.pathname.slice(-n.length - 1) === '/' + n; }) || /\/data\/k\d+\/(fig|tbl)\//.test(url.pathname);
  /* 問題データ（?v=版番号つき）は版番号まで一致したときだけキャッシュを使う。
     古い版しか無ければ通信して取り直し、通信できないときだけ古い版で動かす */
  var isData = LAZY.some(function(n){ return url.pathname.slice(-n.length - 1) === '/' + n; });
  e.respondWith(caches.match(e.request, {ignoreSearch: !isData}).then(function(hit){
    if(hit) return hit;
    return fetch(e.request).then(function(r){
      if(lazy && r.ok){ var copy = r.clone(); caches.open(CACHE).then(function(c){ c.put(e.request, copy); }); }
      return r;
    }).catch(function(err){
      return caches.match(e.request, {ignoreSearch:true}).then(function(h){ if(h) return h; throw err; });
    });
  }));
});
