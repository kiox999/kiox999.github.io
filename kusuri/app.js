/* くすり帳 */
(function () {
  'use strict';
  var KEY = 'kusuri-v1';
  var DB = null, BYID = {}, CATS = [], CATBY = {};
  var $ = function (id) { return document.getElementById(id); };
  var view = $('view'), q = $('q'), qx = $('qx');
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* 保存 */
  function load() {
    try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && typeof o === 'object') return { fav: o.fav || [], recent: o.recent || [], wt: o.wt || '' }; } catch (e) {}
    return { fav: [], recent: [], wt: '' };
  }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  /* 検索用に文字をそろえる */
  function norm(s) {
    s = String(s || '').normalize('NFKC').toLowerCase();
    s = s.replace(/[\u30a1-\u30f6]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); });
    return s.replace(/[\s・･\-‐－/／（）()「」]/g, '');
  }
  function prep(d) {
    d._n = norm(d.n); d._b = d.b.map(norm); d._e = norm(d.e); d._c = norm(d.c);
    d._cat = CATBY[d.cat] ? norm(CATBY[d.cat].name) : '';
  }
  function search(str) {
    var t = norm(str); if (!t) return [];
    var out = [];
    DB.drugs.forEach(function (d) {
      var s = 0;
      if (d._n.indexOf(t) === 0) s = 100; else if (d._b.some(function (b) { return b.indexOf(t) === 0; })) s = 90;
      else if (d._e.indexOf(t) === 0) s = 85; else if (d._n.indexOf(t) > 0) s = 60;
      else if (d._b.some(function (b) { return b.indexOf(t) > 0; })) s = 50; else if (d._e.indexOf(t) > 0) s = 40;
      else if (d._c.indexOf(t) >= 0) s = 30; else if (d._cat.indexOf(t) >= 0) s = 20;
      if (s) out.push([s, d]);
    });
    out.sort(function (a, b) { return b[0] - a[0] || a[1]._n.localeCompare(b[1]._n, 'ja'); });
    return out.map(function (x) { return x[1]; });
  }

  /* 行 */
  function row(d) {
    var tags = (d.hi ? '<span class="pill hi">注意</span>' : '') + (d.pc ? '<span class="pill kid">小児量</span>' : '');
    return '<li><a class="row" href="#/d/' + esc(d.id) + '"><b>' + esc(d.n) + '</b><small>' + esc(d.b.length ? d.b.join('・') : d.c) + '</small><span class="tag">' + tags + '</span></a></li>';
  }
  function list(arr) { return arr.length ? '<ul class="list">' + arr.map(row).join('') + '</ul>' : '<p class="empty">見つかりませんでした</p>'; }
  function byKana(a, b) { return a._n.localeCompare(b._n, 'ja'); }

  /* 小児量の計算 */
  function rnd(v) {
    if (v >= 100) return String(Math.round(v));
    if (v >= 10) return String(Math.round(v * 10) / 10);
    if (v >= 1) return String(Math.round(v * 100) / 100);
    return String(Math.round(v * 1000) / 1000);
  }
  function rng(a, b, u) { return (rnd(a) === rnd(b) ? rnd(a) : rnd(a) + '〜' + rnd(b)) + u; }
  function calc(pc, w) {
    var lo = pc.lo * w, hi = pc.hi * w, capped = false, per = pc.per;
    if (pc.max && pc.maxper === per) { if (hi > pc.max) { hi = pc.max; capped = true; } if (lo > pc.max) lo = pc.max; }
    var main, sub = [];
    if (per === '日') {
      main = (pc.div === 1 ? '1日1回 ' : '1日 ') + rng(lo, hi, pc.u);
      if (pc.div > 1) sub.push('1回 ' + rng(lo / pc.div, hi / pc.div, pc.u) + ' を1日' + pc.div + '回');
    } else {
      main = '1回 ' + rng(lo, hi, pc.u);
    }
    if (pc.c) {
      var one = per === '日' && pc.div ? pc.div : 1;
      sub.push((pc.cn ? pc.cn + 'なら' : '') + (per === '日' && pc.div ? '1回 ' : per === '日' ? '1日 ' : '1回 ') + rng(lo / one / pc.c, hi / one / pc.c, pc.cu));
    }
    if (pc.max && pc.maxper !== per) sub.push('上限 ' + pc.max + pc.u + '/' + pc.maxper);
    return { main: main, sub: sub, capped: capped };
  }
  function calcHTML(d, w) {
    if (!d.pc) return '';
    return '<ul class="calc">' + d.pc.map(function (pc) {
      var basis = (pc.lo === pc.hi ? pc.lo : pc.lo + '〜' + pc.hi) + pc.u + '/kg/' + pc.per + (pc.div ? ' 分' + pc.div : '');
      if (!w) return '<li><div class="lb">' + esc(pc.l) + '</div><div class="sub">' + esc(basis) + (pc.n ? '、' + esc(pc.n) : '') + (pc.max ? '（上限 ' + pc.max + pc.u + '/' + pc.maxper + '）' : '') + '</div></li>';
      var r = calc(pc, w);
      return '<li><div class="lb">' + esc(pc.l) + '</div><div class="res">' + esc(r.main) + '</div>' +
        (r.capped ? '<div class="sub cap">成人の上限（' + pc.max + pc.u + '/' + pc.maxper + '）で止めています</div>' : '') +
        '<div class="sub">' + esc(r.sub.concat([basis + (pc.n ? '、' + pc.n : '')]).join('／')) + '</div></li>';
    }).join('') + '</ul>';
  }
  function wtInput(id) {
    return '<div class="wt"><label for="' + id + '">体重</label><span class="in"><input id="' + id + '" type="number" inputmode="decimal" min="0.3" max="150" step="0.1" value="' + esc(S.wt) + '" placeholder="0"><span>kg</span></span></div>';
  }
  function getW() { var w = parseFloat(S.wt); return w > 0 && w <= 150 ? w : 0; }
  function bindW(id, redraw) {
    var el = $(id); if (!el) return;
    el.addEventListener('input', function () { S.wt = el.value; save(); redraw(); });
  }

  /* 画面 */
  function setTab(t) {
    document.querySelectorAll('.tabs a').forEach(function (a) { if (a.dataset.tab === t) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
  var NOTE = '<p class="note">内容はAI（Claude）が添付文書などをもとに書いたもので、カシオレ工房の医師がすべての項目を確かめたわけではありません。用量や禁忌は改訂されます。使う前に必ず最新の添付文書で確かめてください。</p>';

  function home() {
    setTab('home');
    var rec = S.recent.map(function (id) { return BYID[id]; }).filter(Boolean).slice(0, 6);
    var fav = S.fav.map(function (id) { return BYID[id]; }).filter(Boolean).slice(0, 6);
    var h = '';
    if (rec.length) h += '<h2 class="sec">最近見た薬<a href="#/fav">すべて</a></h2>' + list(rec);
    if (fav.length) h += '<h2 class="sec">お気に入り<a href="#/fav">すべて</a></h2>' + list(fav);
    h += '<h2 class="sec">薬効からさがす</h2><ul class="chips">' + CATS.map(function (c) { return '<li><a href="#/c/' + esc(c.id) + '">' + esc(c.name) + '</a></li>'; }).join('') + '</ul>';
    if (!rec.length && !fav.length) h = '<div class="pagehead"><h1>くすり帳</h1><p class="num">研修医がよく使う ' + DB.drugs.length + ' の薬。上の欄に商品名でも一般名でも。</p></div>' + h;
    h += NOTE + '<div class="foot"><span class="num">収載 ' + DB.drugs.length + ' 剤</span><a href="/">カシオレ工房トップ</a></div>';
    view.innerHTML = h;
  }
  function cats() {
    setTab('cats');
    view.innerHTML = '<div class="pagehead"><h1>薬効</h1></div><ul class="cats">' + CATS.map(function (c) {
      var n = DB.drugs.filter(function (d) { return d.cat === c.id; }).length;
      return '<li><a href="#/c/' + esc(c.id) + '">' + esc(c.name) + '<span class="num">' + n + ' 剤</span></a></li>';
    }).join('') + '</ul>';
  }
  function cat(id) {
    setTab('cats');
    var c = CATBY[id]; if (!c) return notFound();
    var ds = DB.drugs.filter(function (d) { return d.cat === id; });
    var groups = {};
    ds.forEach(function (d) { (groups[d.c] = groups[d.c] || []).push(d); });
    var keys = Object.keys(groups);
    var h = '<div class="pagehead"><h1>' + esc(c.name) + '</h1><p class="num">' + ds.length + ' 剤</p></div>';
    if (keys.length > 4) {
      keys.forEach(function (k) { h += '<h2 class="sec">' + esc(k) + '</h2>' + list(groups[k].sort(byKana)); });
    } else h += list(ds.sort(byKana));
    view.innerHTML = h;
  }
  function sect(cls, title, body) { return body ? '<section class="sect ' + cls + '"><h2>' + title + '</h2>' + body + '</section>' : ''; }
  function para(s) { return s ? '<p>' + esc(s) + '</p>' : ''; }
  function detail(id) {
    var d = BYID[id]; if (!d) return notFound();
    setTab('');
    S.recent = [id].concat(S.recent.filter(function (x) { return x !== id; })).slice(0, 30); save();
    var faved = S.fav.indexOf(id) >= 0;
    var kw = d.n.replace(/（.*?）/g, '').split('・')[0];
    var h = '<div class="dhead"><div class="cls">' + esc(d.c) + '</div><h1>' + esc(d.n) + '</h1><div class="en">' + esc(d.e) + '</div>' +
      (d.b.length ? '<p class="brands"><b>商品名</b>　' + esc(d.b.join('、')) + '</p>' : '') +
      '<div class="dacts"><button class="btn" id="fav" type="button" aria-pressed="' + faved + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" fill="' + (faved ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>' + (faved ? 'お気に入り済み' : 'お気に入り') + '</button>' +
      '<a class="btn" href="https://www.kegg.jp/medicus-bin/search_drug?display=med&search_keyword=' + encodeURIComponent(kw) + '" target="_blank" rel="noopener">添付文書 ↗</a></div>' +
      (d.hi ? '<p class="hiwarn">ハイリスク薬。投与前にダブルチェックを</p>' : '') + '</div>';
    h += sect('', '剤形・規格', para(d.f));
    h += sect('', '成人の用法・用量', '<ul>' + d.d.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>');
    h += sect('', '腎機能', para(d.r));
    h += sect('kid', '小児', para(d.p) + (d.pc ? wtInput('w1') + '<div id="calc1">' + calcHTML(d, getW()) + '</div>' : ''));
    h += sect('x', '禁忌', para(d.x));
    h += sect('', '主な副作用', para(d.a));
    h += sect('', '相互作用', para(d.i));
    h += sect('memo', '使いどころ', para(d.m));
    var sib = DB.drugs.filter(function (o) { return o.c === d.c && o.id !== d.id; }).sort(byKana);
    if (sib.length) h += '<h2 class="sec">同じ薬効（' + esc(d.c) + '）</h2>' + list(sib);
    h += NOTE;
    view.innerHTML = h;
    $('fav').addEventListener('click', function () {
      var i = S.fav.indexOf(id);
      if (i >= 0) S.fav.splice(i, 1); else S.fav.unshift(id);
      save(); detail(id);
    });
    bindW('w1', function () { $('calc1').innerHTML = calcHTML(d, getW()); });
  }
  var kidCat = '';
  function kids() {
    setTab('kids');
    var all = DB.drugs.filter(function (d) { return d.pc; });
    var cs = CATS.filter(function (c) { return all.some(function (d) { return d.cat === c.id; }); });
    var h = '<div class="pagehead"><h1>小児量</h1><p>体重を入れると、1回量・1日量をまとめて出します</p></div>' + wtInput('w2') +
      '<ul class="chips" style="margin-top:10px"><li><button type="button" data-k="" aria-pressed="' + (!kidCat) + '">すべて</button></li>' +
      cs.map(function (c) { return '<li><button type="button" data-k="' + esc(c.id) + '" aria-pressed="' + (kidCat === c.id) + '">' + esc(c.name.split('・')[0]) + '</button></li>'; }).join('') + '</ul><div id="klist"></div>' + NOTE;
    view.innerHTML = h;
    function draw() {
      var w = getW();
      var ds = all.filter(function (d) { return !kidCat || d.cat === kidCat; }).sort(byKana);
      $('klist').innerHTML = '<ul class="calc kidlist" style="margin-top:12px">' + ds.map(function (d) {
        return '<li><a class="drug" href="#/d/' + esc(d.id) + '">' + esc(d.n) + '</a>' + (d.b.length ? '<div class="sub">' + esc(d.b.slice(0, 3).join('・')) + '</div>' : '') + calcHTML(d, w) + '</li>';
      }).join('') + '</ul>';
    }
    draw();
    bindW('w2', draw);
    view.querySelectorAll('.chips button').forEach(function (b) {
      b.addEventListener('click', function () {
        kidCat = b.dataset.k;
        view.querySelectorAll('.chips button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        draw();
      });
    });
  }
  function fav() {
    setTab('fav');
    var f = S.fav.map(function (id) { return BYID[id]; }).filter(Boolean);
    var r = S.recent.map(function (id) { return BYID[id]; }).filter(Boolean);
    view.innerHTML = '<div class="pagehead"><h1>お気に入り</h1></div>' +
      (f.length ? list(f) : '<p class="empty">薬の画面の「お気に入り」で、ここに並びます</p>') +
      (r.length ? '<h2 class="sec">最近見た薬<button class="btn" id="clr" type="button" style="min-height:32px;font-size:12px">消す</button></h2>' + list(r) : '');
    var c = $('clr'); if (c) c.addEventListener('click', function () { S.recent = []; save(); fav(); });
  }
  function results(str) {
    setTab('');
    var r = search(str);
    var shown = 40;
    function draw() {
      view.innerHTML = '<h2 class="sec num">「' + esc(str) + '」' + r.length + ' 件</h2>' + list(r.slice(0, shown)) + (r.length > shown ? '<button class="more" id="more" type="button">もっと見る</button>' : '');
      var m = $('more'); if (m) m.addEventListener('click', function () { shown += 40; draw(); });
    }
    draw();
  }
  function notFound() { view.innerHTML = '<p class="empty">見つかりませんでした。<a href="#/">ホームへ</a></p>'; }

  function route() {
    if (!DB) return;
    var h = location.hash.replace(/^#/, '') || '/';
    if (q.value.trim() && h.indexOf('/d/') !== 0) return results(q.value.trim());
    var m;
    if (h === '/' ) home();
    else if (h === '/cats') cats();
    else if ((m = h.match(/^\/c\/(.+)$/))) cat(decodeURIComponent(m[1]));
    else if ((m = h.match(/^\/d\/(.+)$/))) detail(decodeURIComponent(m[1]));
    else if (h === '/kids') kids();
    else if (h === '/fav') fav();
    else home();
    window.scrollTo(0, 0);
  }

  /* 検索欄 */
  var timer = 0;
  q.addEventListener('input', function () {
    qx.hidden = !q.value;
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (q.value.trim()) { if (/^#\/d\//.test(location.hash)) history.replaceState(null, '', '#/'); results(q.value.trim()); }
      else route();
    }, 120);
  });
  q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { q.blur(); } });
  qx.addEventListener('click', function () { q.value = ''; qx.hidden = true; route(); q.focus(); });
  window.addEventListener('hashchange', route);
  document.querySelectorAll('.tabs a, .brand').forEach(function (a) {
    a.addEventListener('click', function () {
      if (!q.value) return;
      q.value = ''; qx.hidden = true;
      if (a.getAttribute('href') === location.hash || (a.getAttribute('href') === '#/' && !location.hash)) route();
    });
  });

  fetch('data/drugs.json').then(function (r) { return r.json(); }).then(function (j) {
    DB = j; CATS = j.cats; CATS.forEach(function (c) { CATBY[c.id] = c; });
    j.drugs.forEach(function (d) { BYID[d.id] = d; prep(d); });
    route();
  }).catch(function () { view.innerHTML = '<p class="empty">読みこめませんでした。通信を確かめて、もう一度開いてください。</p>'; });

  try { if (window.Koubou) window.Koubou.track('kusuri'); } catch (e) {}
  if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
})();
