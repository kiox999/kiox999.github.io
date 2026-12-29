/* くすり帳 */
(function () {
  'use strict';
  var KEY = 'kusuri-v1';
  var DB = null, BYID = {}, CATS = [], CATBY = {};
  var $ = function (id) { return document.getElementById(id); };
  var view = $('view'), q = $('q'), qx = $('qx');
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* 薬効ごとの色とマーク */
  var P = {
    list: '<path d="M6 4v6a4 4 0 0 0 4 4h4"/><path d="M6 4v16"/><circle cx="17" cy="14" r="2.5"/><circle cx="6" cy="20" r="0.5"/><path d="M14 6h6M14 10h4"/>',
    bag: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/><path d="M12 12v5M9.5 14.5h5"/>',
    drop: '<path d="M12 3c3.5 4.5 6 7.8 6 11a6 6 0 0 1-12 0c0-3.2 2.5-6.5 6-11z"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M8.5 11h2l1-2 1.5 4 1-2h1.5"/>',
    kidney: '<path d="M10 4C6 4 4 8 4 12s2 8 6 8c2 0 2.5-2 2.5-4s-1.5-2.5-1.5-4 1.5-2 1.5-4S12 4 10 4z"/><path d="M15 9c2 0 3 1.5 3 3s-1 3-3 3"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    swap: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
    pill: '<path d="M10.5 3.5l-7 7a4.95 4.95 0 0 0 7 7l7-7a4.95 4.95 0 0 0-7-7zM7 7l7 7"/>',
    tab: '<circle cx="12" cy="12" r="8"/><path d="M6.5 17.5l11-11"/>',
    bug: '<circle cx="12" cy="12" r="5"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
    vir: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5"/><circle cx="12" cy="12" r="1"/>',
    gauge: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/>',
    pulse: '<path d="M3 12h4l2-5 4 10 2-5h6"/>',
    drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9 14.5h6"/>',
    bone: '<path d="M8 16l8-8"/><circle cx="6" cy="15.5" r="2"/><circle cx="8.5" cy="18" r="2"/><circle cx="15.5" cy="6" r="2"/><circle cx="18" cy="8.5" r="2"/>',
    lung: '<path d="M12 3v8l-3-2M12 11l3-2"/><path d="M8.5 8C5 8 4 14 4 17c0 2 1.5 3 3 3 2 0 3-1 3-3v-6M15.5 8C19 8 20 14 20 17c0 2-1.5 3-3 3-2 0-3-1-3-3v-6"/>',
    gut: '<path d="M9 3v4c0 2-3 3-3 7a6 6 0 0 0 6 6h2a5 5 0 0 0 5-5c0-3-3-4-5-4h-2V3"/>',
    cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
    brain: '<path d="M10 4.5A3 3 0 0 0 6 7a3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1.5V6a2 2 0 0 0-2-1.5zM14 4.5A3 3 0 0 1 18 7a3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1.5"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    bag: '<path d="M8 3h8v12a4 4 0 0 1-8 0z"/><path d="M12 19v3M8 8h8"/>',
    kid: '<path d="M15 4c-4 0-7 3-7 8s3 8 7 8c2.5 0 4-2 4-4 0-1.5-1-2.5-2-3 1-.5 2-1.5 2-3 0-3-1.5-6-4-6z"/>',
    band: '<rect x="2.5" y="8" width="19" height="8" rx="4" transform="rotate(-45 12 12)"/><path d="M10.5 10.5h.01M13.5 13.5h.01M10.5 13.5h.01M13.5 10.5h.01"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    leaf: '<path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15z"/><path d="M5 19l8-8"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    syr: '<path d="M18 2l4 4M20 4l-9.5 9.5M15 5l4 4M9 11l4 4M11 13l-6.5 6.5M4.5 19.5L2 22"/>',
    ob: '<circle cx="12" cy="8.5" r="5"/><path d="M12 13.5V21M9 18h6"/>',
    blood: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7.5 15h9"/>',
    mask: '<path d="M4 9c3-1 5-4 8-4s5 3 8 4v3c0 4-4 7-8 7s-8-3-8-7z"/><path d="M9 13h6"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'
  };
  var STY = {
    pain: ['#e0633a', 'pill'], abxiv: ['#2f6fd8', 'bug'], abxpo: ['#2a8fc4', 'tab'], antiinf: ['#7b4bd6', 'vir'],
    htn: ['#c2410c', 'gauge'], cardio: ['#dc2626', 'pulse'], anticoag: ['#9f1239', 'drop'], metab: ['#a16207', 'bone'],
    resp: ['#0891b2', 'lung'], gi: ['#b7791f', 'gut'], endo: ['#0d9488', 'cube'], neuro: ['#6d28d9', 'brain'],
    psy: ['#4f46e5', 'moon'], er: ['#e11d48', 'bolt'], fluid: ['#0284c7', 'bag'], uro: ['#9333ea', 'kid'],
    topical: ['#db2777', 'band'], misc: ['#57534e', 'grid'], onco: ['#be123c', 'target'], immuno: ['#15803d', 'shield'],
    vaccine: ['#16a34a', 'syr'], eye: ['#0e7490', 'eye'], kampo: ['#65a30d', 'leaf'], otc: ['#0891b2', 'bag'], heme: ['#991b1b', 'blood'],
    ob: ['#c026d3', 'ob'], anes: ['#475569', 'mask'], diag: ['#64748b', 'flask']
  };
  function sty(cat) { return STY[cat] || ['#0f5c55', 'pill']; }
  function svg(name) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || P.pill) + '</svg>'; }
  function ico(cat, cls) { var s = sty(cat); return '<span class="ico' + (cls ? ' ' + cls : '') + '" style="--c:' + s[0] + '">' + svg(s[1]) + '</span>'; }
  function cvar(cat) { return '--c:' + sty(cat)[0]; }

  /* 保存 */
  function load() {
    try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && typeof o === 'object') return { fav: o.fav || [], recent: o.recent || [], wt: o.wt || '', adopt: o.adopt || [], sets: o.sets || null, days: o.days || '5', age: o.age || '', renal: o.renal || {}, ix: o.ix || [], notes: o.notes || {}, tabs: o.tabs || null }; } catch (e) {}
    return { fav: [], recent: [], wt: '', adopt: [], sets: null, days: '5', age: '', renal: {}, ix: [], notes: {} };
  }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S, function (k, v) { return this === S && ['wt','age','renal','ix'].includes(k) ? undefined : v; })); } catch (e) {} }
  // 患者ごとの数値（体重・年齢・腎機能・飲み合わせ）は開くたびに空にする
  function clearPatient() { S.wt = ''; S.age = ''; S.renal = {}; S.ix = []; save(); }
  clearPatient();

  /* 検索用に文字をそろえる（元の位置も覚えておく） */
  var DROP = /[\s・･\-‐－/／（）()「」、,.]/;
  var SMALL = { 'ぁ': 'あ', 'ぃ': 'い', 'ぅ': 'う', 'ぇ': 'え', 'ぉ': 'お', 'っ': 'つ', 'ゃ': 'や', 'ゅ': 'ゆ', 'ょ': 'よ', 'ゎ': 'わ' };
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { var q = [i], mn = i; for (j = 1; j <= b.length; j++) { q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (q[j] < mn) mn = q[j]; } if (mn > max) return max + 1; p = q; }
    return p[b.length];
  }
  function normMap(s) {
    var out = '', map = [];
    for (var i = 0; i < s.length; i++) {
      var c = s[i].normalize('NFKC').toLowerCase();
      if (DROP.test(c)) continue;
      c = c.replace(/[\u30a1-\u30f6]/g, function (x) { return String.fromCharCode(x.charCodeAt(0) - 0x60); });
      c = c.replace(/ー/g, '').replace(/[ぁぃぅぇぉっゃゅょゎ]/g, function (x) { return SMALL[x]; }).replace(/ゔ/g, 'ぶ').replace(/[ぢ]/g, 'じ').replace(/[づ]/g, 'ず');
      for (var j = 0; j < c.length; j++) { out += c[j]; map.push(i); }
    }
    return { s: out, m: map };
  }
  function norm(s) { return normMap(String(s || '')).s; }
  function hl(text, t) {
    var nm = normMap(text), k = nm.s.indexOf(t);
    if (!t || k < 0) return esc(text);
    var a = nm.m[k], b = nm.m[k + t.length - 1] + 1;
    return esc(text.slice(0, a)) + '<mark>' + esc(text.slice(a, b)) + '</mark>' + esc(text.slice(b));
  }
  var ROWS = 'あかさたなはまやらわ';
  var ROWSTART = ['あ', 'か', 'さ', 'た', 'な', 'は', 'ま', 'や', 'ら', 'わ'];
  function kanaRow(name) {
    var c = norm(name).normalize('NFD').replace(/[\u3099\u309a]/g, '')[0] || '';
    c = c.replace(/[ぁぃぅぇぉっゃゅょゎ]/, function (x) { return String.fromCharCode(x.charCodeAt(0) + 1); });
    if (!/[\u3041-\u3096]/.test(c)) return '他';
    for (var i = ROWSTART.length - 1; i >= 0; i--) if (c >= ROWSTART[i]) return ROWS[i];
    return 'あ';
  }
  function refUrls(ref) { return String(ref[2] || '').split(/\s*,\s*/).filter(function (u) { return /^https:\/\//.test(u); }); }
  function refLinks(us, lab) { return us.map(function (u, i) { return '<a target="_blank" rel="noopener noreferrer" href="' + esc(u) + '">' + esc(lab) + (us.length > 1 ? (i + 1) : '') + '</a>'; }).join('　'); }
  function sourceNote(d) {
    var ref = d.v || [], us = refUrls(ref);
    var link = us.length ? refLinks(us, '参照した添付文書') :
      '参照した添付文書は未登録';
    return '<p class="note">' + link + (ref[1] ? '　' + esc(ref[1]) : '') +
      '　<a href="https://www.pmda.go.jp/PmdaSearch/iyakuSearch/" target="_blank" rel="noopener noreferrer">最新版をPMDAで探す</a></p>';
  }
  function prep(d) {
    d._n = norm(d.n); d._u = d.u ? norm(d.u) : ''; d._y = d.y ? norm(d.y) : ''; d._b = d.b.map(norm); d._ab = (d.ab || []).map(norm); d._e = norm(d.e); d._c = norm(d.c);
    d._cat = CATBY[d.cat] ? norm(CATBY[d.cat].name) : '';
    d._row = kanaRow(d.y || d.n);
  }
  function search(str) {
    var t = norm(String(str || '').normalize('NFKC')); if (!t) return [];
    var out = [];
    DB.drugs.forEach(function (d) {
      var s = 0, hit = -1;
      if (d._ab.indexOf(t) >= 0) s = 95;
      else if (d._n.indexOf(t) === 0 || (d._y && d._y.indexOf(t) === 0)) s = 100;
      else if ((hit = d._b.findIndex(function (b) { return b.indexOf(t) === 0; })) >= 0) s = 90;
      else if (d._e.indexOf(t) === 0) s = 85;
      else if (t.length >= 2 && d._ab.some(function (a) { return a.indexOf(t) === 0; })) s = 80;
      else if (d._n.indexOf(t) > 0) s = 60;
      else if ((hit = d._b.findIndex(function (b) { return b.indexOf(t) > 0; })) >= 0) s = 50;
      else if (d._e.indexOf(t) > 0) s = 40;
      else if (d._c.indexOf(t) >= 0) s = 30;
      else if (t.length >= 2 && d._u && d._u.indexOf(t) >= 0) s = 25;
      else if (d._cat.indexOf(t) >= 0) s = 20;
      if (s) out.push({ s: s, d: d, b: hit });
    });
    if (out.length < 5 && t.length >= 3) {
      var mx = t.length >= 7 ? 2 : 1, seen = {}; out.forEach(function (o) { seen[o.d.id] = 1; });
      DB.drugs.forEach(function (d) {
        if (seen[d.id]) return;
        var cands = [d._n, d._y].concat(d._b).filter(Boolean), best = 9, bi = -1;
        cands.forEach(function (c, k) { var v = Math.min(lev(t, c.slice(0, t.length), mx), lev(t, c, mx)); if (v < best) { best = v; bi = k; } });
        if (best <= mx) out.push({ s: 10 - best, d: d, b: bi >= 2 ? bi - 2 : -1, fz: 1 });
      });
    }
    out.sort(function (a, b) { return b.s - a.s || a.d._n.localeCompare(b.d._n, 'ja'); });
    return out;
  }

  /* 腎機能の印 */
  var WARNI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/></svg>';
  function rkPill(d) {
    if (!d || !d.q) return '';
    var b = d.q[0], t = (b && d.q[1] === 1 ? '調整・' : '') + (b === 2 ? '禁忌' : b ? '避ける' : d.q[1] === 1 ? '調整' : '確認');
    return '<span class="pill rk' + (b ? ' ng' : '') + '">' + WARNI + '腎 ' + t + '</span>';
  }
  function rkName(n, u) { var h = '<a href="' + u + '">' + esc(n) + '</a>' + rkPill(BYID[u.slice(4)]); return n.length > 11 ? h : '<span class="nb">' + h + '</span>'; }
  function rkLine(d) {
    if (!d.q) return '';
    var b = d.q[0], a = d.q[1], t = [];
    if (b === 2) t.push('腎障害で禁忌になる場合あり'); else if (b) t.push('重い腎障害では避ける');
    if (a === 1) t.push('腎機能で量や間隔を調整'); else if (a === 2) t.push('腎機能で使えるか確認');
    return '<a class="rkline' + (b ? ' ng' : '') + '" href="#s-r" data-s="s-r">' + WARNI + '<span>' + t.join('。') + '</span><em>くわしく</em></a>';
  }

  /* 行 */
  function row(d, t, bi) {
    var tags = (S.adopt.indexOf(d.id) >= 0 ? '<span class="pill adp">採用</span>' : '') + rkPill(d) + (d.hi ? '<span class="pill hi">注意</span>' : '') + (d.pc ? '<span class="pill kid">小児量</span>' : '');
    var sub;
    if (bi != null && bi >= 0) sub = hl(d.b[bi], t) + (d.b.length > 1 ? '・' + esc(d.b.filter(function (_, i) { return i !== bi; }).join('・')) : '');
    else sub = esc(d.b.length ? d.b.join('・') : d.c);
    return '<li><a class="row" href="#/d/' + esc(d.id) + '" style="' + cvar(d.cat) + '">' + ico(d.cat) + '<span class="t"><b>' + rb(d, t ? hl(d.n, t) : esc(d.n)) + '</b><small>' + sub + '</small>' + (ROWCLS && d.cat !== 'kampo' ? '<i class="rc">' + esc(d.c) + '</i>' : '') + '</span>' + (tags ? '<span class="tag">' + tags + '</span>' : '') + '</a></li>';
  }
  var ROWCLS = true;
  function list(arr) { return arr.length ? '<ul class="list">' + arr.map(function (d) { return row(d); }).join('') + '</ul>' : '<p class="empty">見つかりませんでした</p>'; }
  function byKana(a, b) { return (a._y || a._n).localeCompare(b._y || b._n, 'ja'); }
  function rb(d, inner) { return d.y ? '<ruby>' + inner + '<rt>' + esc(d.y) + '</rt></ruby>' : inner; }
  function count(cat) { return DB.drugs.filter(function (d) { return d.cat === cat; }).length; }

  /* 小児量の計算 */
  function rnd(v) {
    if (v > 0 && v < 0.01) return String(Number(v.toPrecision(3)));
    if (v >= 100) return String(Math.round(v));
    if (v >= 10) return String(Math.round(v * 10) / 10);
    if (v >= 1) return String(Math.round(v * 100) / 100);
    return String(Math.round(v * 1000) / 1000);
  }
  function rng(a, b, u) { return (rnd(a) === rnd(b) ? rnd(a) : rnd(a) + '〜' + rnd(b)) + u; }
  // 体重はkg。年齢・適応は自動判定しない。表示用の文章から回数を推測しない。
  function timesPerDay(pc, w) {
    if (pc.per === '日') return pc.div || 1;
    return (w < 10 && pc.timesBelow10) || pc.times || 0;
  }
  function calc(pc, w) {
    if (!isFinite(w) || w < 0.3 || w > 150) return { error: '体重は0.3〜150kgで入力してください' };
    if (w < pc.minKg || w <= pc.overKg || w >= pc.underKg || w > pc.throughKg)
      return { error: '体重' + w + 'kgはこの計算式の対象外です。薬剤の小児欄を確認してください' };
    var times = timesPerDay(pc, w);
    var max = (w < 10 && pc.maxBelow10) || pc.max;
    var limit = max;
    if (max && pc.maxper !== pc.per) {
      if (!times) return { error: '投与回数が不明のため上限を計算できません' };
      limit = pc.per === '日' ? max * times : max / times;
    }
    var lo = pc.lo * w, hi = pc.hi * w, capped = false, per = pc.per;
    if (limit && hi > limit) { hi = limit; lo = Math.min(lo, limit); capped = true; }
    var main, sub = [];
    if (per === '日') {
      main = (pc.div === 1 && !/[0-9]〜[0-9]回/.test(pc.n || '') ? '1日1回 ' : '1日 ') + rng(lo, hi, pc.u);
      if (pc.div > 1) sub.push('1回 ' + rng(lo / pc.div, hi / pc.div, pc.u) + ' を1日' + pc.div + '回' + (/[0-9]〜[0-9]回/.test(pc.n || '') ? 'の場合' : ''));
    } else main = '1回 ' + rng(lo, hi, pc.u);
    if (pc.c) {
      var one = per === '日' && pc.div ? pc.div : 1;
      sub.push((pc.cn ? pc.cn + 'なら' : '') + (per === '日' && !pc.div ? '1日 ' : '1回 ') + rng(lo / one / pc.c, hi / one / pc.c, pc.cu));
    }
    if (max && pc.maxper !== per) sub.push('上限 ' + max + pc.u + '/' + pc.maxper);
    if (pc.timesBelow10) sub.push('この体重では1日' + times + '回');
    return { main: main, sub: sub, capped: capped, max: max, lo: lo, hi: hi, times: times };
  }
  function calcHTML(d, w) {
    if (!d.pc) return '';
    var ref = d.v || [], us = refUrls(ref);
    var src = us.length ? '<li class="csrc"><div class="sub">参照：' + esc(ref[1] || '') + '　' + refLinks(us, '資料') + '</div></li>' : '<li class="csrc"><div class="sub">参照資料は未登録です</div></li>';
    return '<ul class="calc">' + d.pc.map(function (pc) {
      var basis = (pc.lo === pc.hi ? pc.lo : pc.lo + '〜' + pc.hi) + pc.u + '/kg/' + pc.per + (pc.div ? ' 分' + pc.div + (/[0-9]〜[0-9]回/.test(pc.n || '') ? 'の例' : '') : '');
      var tag = pc.lab === 0 ? '<span class="labtag" title="登録資料の用法・用量に同じ数値が見つからなかった式">添文で未確認</span>' : '';
      if (!w) return '<li><div class="lb">' + esc(pc.l) + tag + '</div><div class="sub">' + esc(basis) + (pc.n ? '、' + esc(pc.n) : '') + (pc.maxBelow10 ? '（上限は体重別）' : pc.max ? '（上限 ' + pc.max + pc.u + '/' + pc.maxper + '）' : '') + '</div></li>';
      var r = calc(pc, w);
      if (r.error) return '<li><div class="lb">' + esc(pc.l) + tag + '</div><div class="sub cap">' + esc(r.error) + '</div></li>';
      return '<li><div class="lb">' + esc(pc.l) + tag + '</div><div class="res">' + esc(r.main) + '</div>' +
        (r.capped ? '<div class="sub cap">上限の' + r.max + pc.u + '/' + pc.maxper + 'で止めています</div>' : '') +
        '<div class="sub">' + esc(r.sub.concat([basis + (pc.n ? '、' + pc.n : '')]).join('／')) + '</div></li>';
    }).join('') + src + '</ul>';
  }
  function wtInput(id) {
    return '<div class="wt"><label for="' + id + '">体重</label><span class="in"><input id="' + id + '" type="number" autocomplete="off" inputmode="decimal" min="0.3" max="150" step="0.1" value="' + esc(S.wt) + '" placeholder="0"><span>kg</span></span></div>';
  }
  function getW() { var w = Number(S.wt); return isFinite(w) ? w : 0; }
  function bindW(id, redraw) { var el = $(id); if (el) el.addEventListener('input', function () { S.wt = el.value; save(); redraw(); }); }

  /* 画面 */
  /* 下のタブ（ホーム以外は入れかえ可） */
  var NAV0 = {}; document.querySelectorAll('.tabs a').forEach(function (a) { NAV0[a.dataset.tab] = a.innerHTML; });
  function bare(x) { return (x.match(/<svg[\s\S]*<\/svg>/) || [''])[0]; }
  var TABOPT = [
    ['cats', '#/cats', '薬効'], ['kids', '#/kids', '小児量'], ['sw', '#/sw', '持参薬'], ['fav', '#/fav', 'お気に入り'],
    ['pals', '#/pals', '小児救急', svg('heart')], ['inf', '#/inf', '感染症', ''], ['abx', '#/abx', 'スペクトル', ''],
    ['gamma', '#/gamma', 'γ計算', svg('drop')], ['renal', '#/renal', '腎機能', svg('kidney')], ['ix', '#/ix', '飲み合わせ', svg('link')],
    ['preg', '#/ix/preg', '妊婦・授乳', svg('link')], ['kampo', '#/kampo', '漢方', ''], ['tsukai', '#/tsukai', '使い分け', svg('list')], ['aiu', '#/aiu', '五十音', '<svg viewBox="0 0 24 24" aria-hidden="true"><text x="12" y="18" text-anchor="middle" font-size="17" font-weight="800" fill="currentColor">あ</text></svg>']
  ];
  var TABDEF = ['cats', 'kids', 'sw', 'fav'];
  function tabOpt(k) { return TABOPT.filter(function (o) { return o[0] === k; })[0]; }
  function myTabs() { var t = (S.tabs || TABDEF).filter(tabOpt); return t.length === 4 ? t : TABDEF.slice(); }
  function renderTabs() {
    var nav = document.querySelector('.tabs'); if (!nav) return;
    nav.innerHTML = '<a href="#/" data-tab="home">' + NAV0.home + '</a>' + myTabs().map(function (k) {
      var o = tabOpt(k), ic = NAV0[k] ? NAV0[k] : (o[3] || bare(ico(k === 'inf' ? 'abxiv' : k === 'abx' ? 'antiinf' : k))) + o[2];
      return '<a href="' + o[1] + '" data-tab="' + k + '">' + ic + '</a>';
    }).join('');
  }
  setTimeout(renderTabs, 0);
  function setTab(t) {
    var h = location.hash || '#/', hit = null;
    document.querySelectorAll('.tabs a').forEach(function (a) { var r = a.getAttribute('href'); if (r !== '#/' && (h === r || h.indexOf(r + '/') === 0) && (!hit || r.length > hit.getAttribute('href').length)) hit = a; });
    document.querySelectorAll('.tabs a').forEach(function (a) { if (hit ? a === hit : a.dataset.tab === t) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
  function tabsPage() {
    setTab('home');
    var cur = myTabs();
    view.innerHTML = '<div class="pagehead"><div><h1>下のタブ</h1><p class="num">ホームのほかに4つ選べます</p></div></div>' +
      '<section class="tcard tabset">' + [0, 1, 2, 3].map(function (i) {
        return '<label><span>' + (i + 2) + '番目</span><select data-i="' + i + '">' + TABOPT.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === cur[i] ? ' selected' : '') + '>' + esc(o[2]) + '</option>'; }).join('') + '</select></label>';
      }).join('') + '<button type="button" class="xall" id="tabdef">元に戻す</button></section>';
    view.querySelectorAll('.tabset select').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var t = myTabs(), i = +sel.dataset.i, j = t.indexOf(sel.value);
        if (j >= 0 && j !== i) t[j] = t[i];
        t[i] = sel.value; S.tabs = t; save(); renderTabs(); tabsPage();
      });
    });
    $('tabdef').addEventListener('click', function () { S.tabs = null; save(); renderTabs(); tabsPage(); });
  }
  var NOTE = '<p class="note">AI（Claude、ChatGPT）が添付文書などをもとに書きました</p>';

  function home() {
    setTab('home');
    var rec = S.recent.map(function (id) { return BYID[id]; }).filter(Boolean).slice(0, 12);
    var fav = S.fav.map(function (id) { return BYID[id]; }).filter(Boolean).slice(0, 12);
    var chip = function (d) { return '<li><a class="chip" href="#/d/' + esc(d.id) + '">' + ico(d.cat) + esc(d.n) + '</a></li>'; };
    var h = '<div class="hello"><h1>くすりをさがす</h1><p class="num">' + DB.drugs.length.toLocaleString() + '剤。商品名でも一般名でも</p><p class="offst" id="offst"></p></div>';
    h += '<div class="tools"><a class="tool" href="#/kids" style="background:var(--kid2)">' + '<span class="ico" style="--c:var(--kid)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="7" r="3.2"/><path d="M6 20c0-4 2.7-7 6-7s6 3 6 7"/></svg></span><span>小児量<small>体重から</small></span></a>' +
      '<a class="tool tint" href="#/pals" style="--c:#e11d48"><span class="ico" style="--c:#e11d48">' + svg('heart') + '</span><span>小児救急<small>体重で蘇生の量</small></span></a>' +
      (infOK() ? '<a class="tool tint" href="#/inf" style="--c:#2f6fd8">' + ico('abxiv') + '<span>感染症の処方<small>病名から</small></span></a>' : '') +
      '<a class="tool tint" href="#/abx" style="--c:#2f6fd8">' + ico('antiinf') + '<span>スペクトル<small>菌ごとに効く薬</small></span></a>' +
      '<a class="tool tint" href="#/gamma" style="--c:#dc2626"><span class="ico" style="--c:#dc2626">' + svg('drop') + '</span><span>γ計算<small>持続静注の流量</small></span></a>' +
      '<a class="tool tint" href="#/renal" style="--c:#0d9488"><span class="ico" style="--c:#0d9488">' + svg('kidney') + '</span><span>腎機能<small>Ccr・eGFR</small></span></a>' +
      '<a class="tool tint" href="#/ix" style="--c:#ea580c"><span class="ico" style="--c:#ea580c">' + svg('link') + '</span><span>飲み合わせ<small>禁忌・相互作用</small></span></a>' +
      '<a class="tool tint" href="#/ix/preg" style="--c:#ea580c"><span class="ico" style="--c:#ea580c">' + svg('link') + '</span><span>妊婦・授乳<small>禁忌をチェック</small></span></a>' +
      '<a class="tool tint" href="#/tsukai" style="--c:#7c3aed"><span class="ico" style="--c:#7c3aed">' + svg('list') + '</span><span>使い分け<small>種類の多い薬の選び方</small></span></a>' +
      '<a class="tool tint" href="#/kampo" style="--c:#65a30d">' + ico('kampo') + '<span>漢方<small>症状から選ぶ</small></span></a>' +
      '<a class="tool tint" href="#/aiu" style="--c:#0f5c55"><span class="ico" style="--c:#0f5c55"><b style="font-size:17px">あ</b></span><span>五十音<small>全部の薬を順に</small></span></a></div>';
    if (rec.length) h += '<h2 class="sec">最近見た<a href="#/fav">すべて</a></h2><ul class="scroller">' + rec.map(chip).join('') + '</ul>';
    if (fav.length) h += '<h2 class="sec">お気に入り<a href="#/fav">すべて</a></h2><ul class="scroller">' + fav.map(chip).join('') + '</ul>';
    h += '<a class="catlink" href="#/cats"><span><b>薬効から探す</b><small>' + CATS.length + 'の分類（降圧薬、抗菌薬、漢方 など）</small></span><em>›</em></a>';
    h += '<h2 class="sec">設定</h2><ul class="cfglist">' +
      '<li><a href="#/tabs"><b>下のタブを入れかえ</b><em>›</em></a></li>' +
      '<li><button type="button" id="rsP"><b>入力した数値をリセット</b><small>体重・年齢・腎機能・飲み合わせ（開くたびにも空になります）</small></button></li>' +
      '<li><button type="button" id="rsA" class="danger"><b>すべて初期化</b><small>お気に入り・メモ・セットも消えます</small></button></li></ul>' + NOTE +
      '<div class="foot"><a href="/">カシオレ工房トップ</a></div>';
    view.innerHTML = h; offState();
    $('rsP').addEventListener('click', function () { clearPatient(); toast('入力した数値を消しました'); });
    $('rsA').addEventListener('click', function () {
      if (!confirm('お気に入り・採用・最近見た薬・メモ・小児量のセット・タブの並びも消えます。初期化しますか？')) return;
      if (!confirm('元には戻せません。本当に初期化しますか？')) return;
      try { localStorage.removeItem(KEY); } catch (e) {}
      S = load(); save(); toast('初期化しました'); home();
    });
  }
  function toast(t) { var el = document.createElement('div'); el.className = 'toast'; el.textContent = t; document.body.appendChild(el); setTimeout(function () { el.remove(); }, 1800); }
  function catGrid() {
    return '<ul class="cats">' + CATS.map(function (c) {
      return '<li><a href="#/c/' + esc(c.id) + '" style="' + cvar(c.id) + '">' + ico(c.id) + '<span>' + esc(c.name) + (c.sub ? '<small>' + esc(c.sub) + '</small>' : '') + '</span><span class="num">' + count(c.id) + ' 剤</span></a></li>';
    }).join('') + '</ul>';
  }
  function cats() {
    setTab('cats');
    view.innerHTML = '<div class="pagehead"><h1>薬効</h1><a class="btn" href="#/aiu" style="margin-left:auto">五十音順</a></div>' + catGrid();
  }
  function cat(id, grp) {
    setTab('cats');
    var c = CATBY[id]; if (!c) return notFound();
    var ds = DB.drugs.filter(function (d) { return d.cat === id; });
    var groups = {}, order = [];
    ds.forEach(function (d) { if (!groups[d.c]) { groups[d.c] = []; order.push(d.c); } groups[d.c].push(d); });
    var h = '<div class="pagehead" style="' + cvar(id) + '">' + ico(id, 'lg') + '<div><h1>' + esc(c.name) + '</h1><p class="num">' + (c.sub ? esc(c.sub) + '　' : '') + ds.length + ' 剤</p></div></div>';
    if (id === 'abxiv' || id === 'abxpo') h += '<a class="tool tint wide" href="#/abx" style="--c:#2f6fd8;margin:4px 0 6px">' + ico('abxiv') + '<span>抗菌薬の効く菌<small>菌ごとに比べる表</small></span></a>';
    if (TK) TK.groups.forEach(function (g) { g[1].forEach(function (x) { if (x.c === id) h += '<a class="tool tint wide" href="#/tsukai/' + encodeURIComponent(x.n) + '" style="--c:#7c3aed;margin:4px 0 6px"><span class="ico" style="--c:#7c3aed">' + svg('list') + '</span><span>' + esc(x.n) + 'の使い分け<small>' + esc(x.p.slice(0, 40)) + (x.p.length > 40 ? '…' : '') + '</small></span></a>'; }); });
    if (id === 'kampo') h += '<a class="tool tint wide" href="#/kampo" style="--c:#65a30d;margin:4px 0 6px">' + ico('kampo') + '<span>漢方の使い分け<small>症状から選ぶ</small></span></a>';
    if (id === 'antiinf') h += '<a class="tool tint wide" href="#/afx" style="--c:#2f6fd8;margin:4px 0 6px">' + ico('antiinf') + '<span>抗真菌薬の効く菌<small>カンジダ・アスペルギルスなどで比べる表</small></span></a>';
    ROWCLS = false;
    if (order.length > 1) {
      h += jumpSel(order, 'g');
      order.forEach(function (k, i) { h += '<h2 class="grp" id="g' + i + '" style="' + cvar(id) + '">' + esc(k) + '</h2>' + list(groups[k].sort(byKana)); });
    } else h += list(ds.sort(byKana));
    ROWCLS = true;
    view.innerHTML = h;
    bindJumpSel();
    var gi = grp && order.length > 1 ? order.indexOf(grp) : -1, js = view.querySelector('.jsel');
    window.scrollTo(0, gi > 0 ? $('g' + gi).getBoundingClientRect().top + window.scrollY - js.getBoundingClientRect().height - 120 : 0);
  }
  function aiu() {
    setTab('cats');
    var groups = {};
    DB.drugs.slice().sort(byKana).forEach(function (d) { (groups[d._row] = groups[d._row] || []).push(d); });
    var keys = (ROWS + '他').split('').filter(function (k) { return groups[k]; });
    var h = '<div class="pagehead"><h1>五十音</h1></div>' + jumpSel(keys.map(function (k) { return k === '他' ? 'その他' : k + '行'; }), 'g');
    keys.forEach(function (k, i) { h += '<h2 class="grp" id="g' + i + '">' + k + '行</h2>' + list(groups[k]); });
    view.innerHTML = h;
    bindJumpSel();
  }
  function pickSel(id, label, opts, cur, extra) {
    return '<div class="spsel one"><label class="wide"><span>' + label + '</span><select id="' + id + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(cur) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>' + (extra || '') + '</div>';
  }
  function jumpSel(labels, pre) {
    return '<div class="jsel"><select data-pre="' + pre + '" aria-label="グループへ移動"><option value="">グループへ移動（' + labels.length + '）</option>' + labels.map(function (k, i) { return '<option value="' + i + '">' + esc(k) + '</option>'; }).join('') + '</select></div>';
  }
  function bindJumpSel() {
    view.querySelectorAll('.jsel select').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var t = $(sel.dataset.pre + sel.value); if (t) { var top = t.getBoundingClientRect().top + window.scrollY - sel.parentNode.getBoundingClientRect().height - 120; window.scrollTo({ top: top, behavior: 'smooth' }); }
        sel.blur();
      });
    });
    var sel = view.querySelector('.jsel select'); if (!sel || !('IntersectionObserver' in window)) return;
    var hs = view.querySelectorAll('h2[id^="' + sel.dataset.pre + '"]');
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) sel.value = e.target.id.slice(sel.dataset.pre.length); }); }, { rootMargin: '-180px 0px -60% 0px' });
    hs.forEach(function (x) { io.observe(x); });
  }
  function jumpLinks() {
    view.querySelectorAll('a[data-g]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); var t = $('g' + a.dataset.g); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    });
  }
  function sect(id, cls, title, body) { return body ? '<section class="sect ' + cls + '" id="' + id + '"><h2><i></i>' + title + '</h2>' + body + '</section>' : ''; }
  function para(s) { return s ? '<p>' + esc(s) + '</p>' : ''; }
  function doseItem(s) {
    var m = s.match(/^([^：]{1,40})：(.+)$/);
    return m ? '<li><b>' + esc(m[1]) + '</b>' + esc(m[2]) + '</li>' : '<li>' + esc(s) + '</li>';
  }
  function root(c) { return String(c).replace(/（.*?）/g, '').trim(); }
  function siblings(d) {
    if (d.cat === 'kampo' || d.cat === 'vaccine') return null;
    var r = root(d.c), lab = r;
    var a = DB.drugs.filter(function (o) { return o.id !== d.id && o.cat === d.cat && root(o.c) === r; });
    if (a.length > 14) { a = a.filter(function (o) { return o.c === d.c; }); lab = d.c; }
    return a.length ? { lab: lab, list: a.sort(byKana).slice(0, 14) } : null;
  }
  function sibRow(o, lab) {
    var cl = o.c === lab ? '' : (o.c.indexOf(lab) === 0 ? o.c.slice(lab.length).replace(/^（(.*)）$/, '$1') : o.c);
    var sub = cl + (o.b.length ? (cl ? '・' : '') + o.b.join('・') : '');
    return '<li><a class="row" href="#/d/' + esc(o.id) + '">' + ico(o.cat) + '<span class="t"><b>' + rb(o, esc(o.n)) + '</b><small>' + esc(sub) + '</small></span></a></li>';
  }
  /* 抗菌薬スペクトル */
  var MARK = { '◎': ['s2', 'よく効く'], '○': ['s1', '効く'], '△': ['s3', '株による・耐性あり'], '×': ['s0', '効かない'] };
  function spRow(d) { return SP ? (SPBY[d.n] || SPBY[d.n.replace('（注射）', '').replace('（内服）', '')]) : null; }
  function spName(c) { return c[3] ? c[1] + '（' + c[3] + '）' : c[1]; }
  function spChips(r) {
    var cols = r.f ? SP.fungi.cols : SP.cols;
    return '<ul class="spchips">' + cols.map(function (c, i) { var m = r[2][i]; return '<li class="' + MARK[m][0] + '"><b>' + m + '</b>' + esc(spName(c)) + '</li>'; }).join('') + '</ul>';
  }
  var spSel = '', spCG = 'all', spRG = 'all', spHi = '';
  var SPCG = [['all', 'すべて'], ['gp', '陽性菌', 'strep pneumo prsp mssa mrsa efs efm vre'], ['gn', '陰性菌', 'ecoli esbl ampc cre pae acine steno hflu blnar mcat'], ['res', '耐性菌', 'prsp mrsa vre esbl ampc cre acine steno blnar'], ['etc', '嫌気・その他', 'oral bfrag cdi atyp']];
  var SPRG = [['all', 'すべて'], ['pc', 'ペニシリン'], ['ceph', 'セフェム'], ['carb', 'カルバペネム'], ['mrsa', '抗MRSA'], ['fq', 'キノロン'], ['etc', 'その他']];
  function rowGroup(r) {
    var c = r[1];
    if (/カルバペネム/.test(c)) return 'carb';
    if (/セフェム|セファマイシン|モノバクタム/.test(c)) return 'ceph';
    if (/ペニシリン/.test(c) || (/βラクタマーゼ阻害薬配合/.test(c) && !/セフ/.test(r[0]))) return 'pc';
    if (/グリコペプチド|リポペプチド|オキサゾリジノン/.test(c) && !/内服/.test(r[0])) return 'mrsa';
    if (/キノロン/.test(c)) return 'fq';
    return 'etc';
  }
  function spectrum(fg) {
    var S = fg ? (SP && SP.fungi) : SP;
    setTab('cats');
    if (!S) { view.innerHTML = '<p class="empty">読みこみ中…</p>'; return; }
    var cg = fg ? null : SPCG.find(function (g) { return g[0] === spCG; });
    var vis = S.cols.map(function (c, i) { return i; }).filter(function (i) { return !cg || !cg[2] || cg[2].split(' ').indexOf(S.cols[i][0]) >= 0; });
    var idx = S.cols.findIndex(function (c) { return c[0] === spSel; });
    if (vis.indexOf(idx) < 0) idx = -1;
    var rows = S.rows.filter(function (r) { return fg || spRG === 'all' || rowGroup(r) === spRG; });
    var gk = function (r) { var m = r[1].match(/第(\d)世代/); return m ? +m[1] : /セファマイシン/.test(r[1]) ? 2.5 : 9; };
    if (spRG === 'ceph') rows.sort(function (a, b) { return gk(a) - gk(b); });
    if (idx >= 0) { var ord = '◎○△×'; rows.sort(function (a, b) { return ord.indexOf(a[2][idx]) - ord.indexOf(b[2][idx]); }); }
    var link = function (name) { var x = DB.drugs.find(function (o) { return o.n === name; }) || DB.drugs.find(function (o) { return o.n === name + '（注射）'; }); return x ? '#/d/' + x.id : null; };
    var seg = function (list, cur, key) { return '<div class="spf" data-k="' + key + '">' + list.map(function (g) { return '<button type="button" data-v="' + g[0] + '" aria-pressed="' + (g[0] === cur) + '">' + esc(g[1]) + '</button>'; }).join('') + '</div>'; };
    var h = '<div class="pagehead" style="--c:#2f6fd8">' + ico(fg ? 'antiinf' : 'abxiv', 'lg') + '<div><h1>' + (fg ? '抗真菌薬のスペクトル' : '抗菌薬のスペクトル') + '</h1><p>菌を選ぶと、効くものから並びます</p></div></div>' +
      segInf(fg ? 'afx' : 'abx') +
      '<div class="spsel">' +
      (fg ? '' : '<label><span>菌の種類</span><select id="spc">' + SPCG.map(function (g) { return '<option value="' + g[0] + '"' + (g[0] === spCG ? ' selected' : '') + '>' + esc(g[1]) + '</option>'; }).join('') + '</select></label>') +
      '<label class="wide"><span>この菌に効く順</span><select id="spo"><option value="">選ばない</option>' + vis.map(function (i) { var c = S.cols[i]; return '<option value="' + c[0] + '"' + (spSel === c[0] ? ' selected' : '') + '>' + esc(spName(c)) + '</option>'; }).join('') + '</select></label>' +
      (fg ? '' : '<label><span>薬</span><select id="spr">' + SPRG.map(function (g) { return '<option value="' + g[0] + '"' + (g[0] === spRG ? ' selected' : '') + '>' + esc(g[1]) + '</option>'; }).join('') + '</select></label>') +
      '</div>' +
      (idx >= 0 && S.cols[idx][2] ? '<p class="spinfo"><b>' + esc(spName(S.cols[idx])) + '</b>' + esc(S.cols[idx][2]) + '</p>' : '') +
      '<div class="splegend">' + Object.keys(MARK).map(function (k) { return '<span class="' + MARK[k][0] + '"><b>' + k + '</b>' + MARK[k][1] + '</span>'; }).join('') + '</div>' +
      '<div class="spwrap"><table class="sp"><thead><tr><th scope="col">薬</th>' + vis.map(function (i) { var c = S.cols[i]; return '<th scope="col" data-o="' + c[0] + '" class="' + (i === idx ? 'on' : '') + '" title="' + esc(c[2]) + '"><span' + (/^[\x20-\x7e]+$/.test(c[1]) ? ' class="lat"' : '') + '>' + esc(c[1]) + (c[3] ? ' <small class="lat">' + esc(c[3]) + '</small>' : '') + '</span></th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { var u = link(r[0]), dd = u ? BYID[u.slice(4)] : null, ab = dd && dd.ab ? dd.ab.filter(function (x) { return /^[A-Za-z0-9/\-]+$/.test(x); })[0] : '';
        var nm = (ab ? '<b class="spab">' + esc(ab) + '</b>' : '') + '<span class="spn' + (ab ? ' has' : '') + '">' + esc(r[0]) + '</span>';
        var gm = r[1].match(/第\d世代|セファマイシン|モノバクタム|内服/), gen = gm ? '<em class="spgen">' + esc(gm[0]) + '</em>' : '';
        return '<tr' + (r[0] === spHi ? ' class="hi" id="sphi"' : '') + '><th scope="row">' + (u ? '<a href="' + u + '">' + nm + '</a>' : nm) + gen + '<small>' + esc(r[1]) + '</small></th>' + vis.map(function (i) { var m = r[2][i]; return '<td class="' + MARK[m][0] + (i === idx ? ' on' : '') + '">' + m + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' +
      '<p class="note">' + esc(S.note) + '</p>';
    view.innerHTML = h;
    var hi = $('sphi'); if (hi) setTimeout(function () { var w = hi.closest('.spwrap'); w.scrollTop = hi.offsetTop - w.querySelector('thead').offsetHeight - 4; }, 0);
    $('spo').addEventListener('change', function () { spSel = this.value; spectrum(fg); });
    if ($('spc')) $('spc').addEventListener('change', function () { spCG = this.value; spectrum(fg); });
    if ($('spr')) $('spr').addEventListener('change', function () { spRG = this.value; spectrum(fg); });
    view.querySelectorAll('table.sp thead th[data-o]').forEach(function (th) {
      th.addEventListener('click', function () { spSel = spSel === th.dataset.o ? '' : th.dataset.o; spectrum(fg); });
    });
    view.querySelectorAll('.spf button').forEach(function (b) {
      b.addEventListener('click', function () { if (b.parentNode.dataset.k === 'c') spCG = b.dataset.v; else spRG = b.dataset.v; spectrum(fg); });
    });
  }

  /* 漢方の使い分け */
  var KP = null, KPBY = {};
  function kampoGuide() {
    setTab('cats');
    if (!KP) { view.innerHTML = '<p class="empty">読みこみ中…</p>'; return; }
    var byName = function (n) { return DB.drugs.find(function (o) { return o.n === n; }); };
    var h = '<div class="pagehead" style="--c:#65a30d">' + ico('kampo', 'lg') + '<div><h1>漢方の使い分け</h1><p>症状から選ぶ</p></div></div>' +
      jumpSel(KP.groups.map(function (g) { return g[0]; }), 'kg');
    KP.groups.forEach(function (g, gi) {
      h += '<h2 class="grp" id="kg' + gi + '">' + esc(g[0]) + '</h2><div class="kpgrid">';
      g[1].forEach(function (sy) {
        h += '<details class="kpcard"><summary><span><b>' + esc(sy[0]) + '</b><small>' + esc(sy[1].map(function (x) { return x[0]; }).join('・')) + '</small></span></summary><ul>' + sy[1].map(function (x) {
          var d = byName(x[0]);
          return '<li><a href="' + (d ? '#/d/' + esc(d.id) : '#/kampo') + '"><b>' + (d ? rb(d, esc(x[0])) : esc(x[0])) + '</b><span>' + esc(x[1]) + '</span></a></li>';
        }).join('') + '</ul></details>';
      });
      h += '</div>';
    });
    h += '<p class="note">' + esc(KP.note) + '</p>';
    view.innerHTML = h;
    bindJumpSel();
  }

  /* 持参薬の切り替え */
  var SW = null, SWBY = {}, CB = null, CBBY = {}, CBIN = {};
  function dlink(n, inner) { var x = DB.drugs.find(function (o) { return o.n === n; }); return x ? '<a href="#/d/' + esc(x.id) + '">' + inner + '</a>' : inner; }
  function mg(x) { return x[1] ? ' ' + fmt(x[1]) + 'mg' : ''; }
  function adopted(d) { return S.adopt.indexOf(d.id) >= 0; }
  function adoptTag(d) { return adopted(d) ? '<span class="pill adp">採用</span>' : ''; }
  function fmt(x) { return x >= 10 ? String(Math.round(x * 10) / 10) : String(Math.round(x * 100) / 100); }
  function swPage(id) {
    setTab('sw');
    if (!SW) { view.innerHTML = '<p class="empty">読みこみ中…</p>'; return; }
    var d = id ? BYID[id] : null;
    var h = '<div class="pagehead" style="--c:#7c3aed"><span class="ico lg" style="--c:#7c3aed">' + svg('swap') + '</span><div><h1>持参薬の切り替え</h1><p>同じ成分・同じ系統の薬を調べる</p></div></div>' +
      '<label class="q swq"><input id="swq" type="search" autocomplete="off" placeholder="持参薬の名前（商品名でも）" value="' + (d ? esc(d.n) : '') + '"></label><ul class="list" id="swres" hidden></ul><div id="swout"></div>';
    view.innerHTML = h;
    var inp = $('swq'), res = $('swres');
    inp.addEventListener('input', function () {
      var t = inp.value.trim(); if (!t) { res.hidden = true; return; }
      var r = search(t).slice(0, 8);
      res.innerHTML = r.map(function (x) { return '<li><a class="row" href="#/sw/' + esc(x.d.id) + '">' + ico(x.d.cat) + '<span class="t"><b>' + rb(x.d, esc(x.d.n)) + '</b><small>' + esc(x.d.b.join('・') || x.d.c) + '</small></span>' + adoptTag(x.d) + '</a></li>'; }).join('');
      res.hidden = !r.length;
    });
    if (!d) {
      var ad = S.adopt.map(function (x) { return BYID[x]; }).filter(Boolean).sort(byKana);
      $('swout').innerHTML = '<h2 class="sec">登録した採用薬 <span class="num">' + ad.length + '</span></h2>' + (ad.length ? list(ad) : '<p class="empty">薬の画面の「採用」で登録できます</p>');
      return;
    }
    var o = '<section class="sect swsec"><h2><i></i>同じ成分</h2><p class="swnm"><a href="#/d/' + esc(d.id) + '"><b>' + rb(d, esc(d.n)) + '</b></a>' + adoptTag(d) + '</p>' +
      (d.b.length ? '<p class="swbr">' + d.b.map(function (b) { return '<span>' + esc(b) + '</span>'; }).join('') + '</p>' : '') +
      '<p class="swsub">剤形や規格、徐放かどうかも確かめてください。</p></section>';
    var cb = CBBY[d.n];
    if (cb) o += '<section class="sect swsec"><h2><i></i>配合剤の成分量</h2><ul class="cbl">' + cb.v.map(function (v) {
      return '<li><span class="cbv">' + esc(v[0]) + '</span>' + v[1].map(function (x) { return '<span class="cbc">' + dlink(x[0], esc(x[0])) + '<b class="num">' + mg(x) + '</b></span>'; }).join('<span class="cbp">＋</span>') + '</li>';
    }).join('') + '</ul><p class="swsub">単剤の錠数は規格によって変わります。</p></section>';
    var gs = SWBY[d.n] || [], opi = false;
    gs.forEach(function (gi) {
      var g = gi[0], me = g.items[gi[1]];
      if (g.id === 'opioid') {
        if (opi) return; opi = true;
        o += '<section class="sect swsec"><h2>オピオイドの切り替え</h2><p>計算での換算はしません。製剤ごとの添付文書の換算表を見てください。貼付剤は、含量と吸収される量が違います。</p></section>';
        return;
      }
      if (!g.src) return; /* 出典を確かめていない換算は出さない */
      o += '<section class="sect swsec"><h2><i></i>' + esc(g.name) + 'の換算例</h2>' +
        '<p class="swlv lv-' + esc(g.lv) + '"><b>量は目安です。</b>適応・腎機能・剤形・相互作用は見ていません。</p>' +
        '<div class="swin"><span>' + esc(me[0]) + '</span><input type="number" autocomplete="off" inputmode="decimal" step="any" min="0" class="swdose" data-g="' + esc(g.id) + '" data-i="' + gi[1] + '" value="' + me[2] + '"><span>mg/日</span></div>' +
        '<ul class="swlist" id="sw-' + esc(g.id) + '"></ul><p class="swsub">' + esc(g.basis) + '。出典：' + esc(g.src) + '</p></section>';
    });
    var sib = gs.some(function (x) { return x[0].src || x[0].id === 'opioid'; }) ? null : siblings(d);
    if (sib) o += '<section class="sect swsec"><h2><i></i>同じ系統（' + esc(sib.lab) + '）</h2><ul class="list">' + sib.list.slice().sort(function (a, b) { return adopted(b) - adopted(a); }).map(function (x) { return row(x); }).join('') + '</ul></section>';
    var inc = CBIN[d.n] || [];
    var incH = '';
    if (inc.length) incH = '<section class="sect swsec"><h2><i></i>関連する配合剤</h2><ul class="cbl">' + inc.map(function (c) {
      var cd = DB.drugs.find(function (x) { return x.n === c.n; });
      var partner = c.v[0][1].filter(function (x) { return x[0] !== d.n; }).map(function (x) { return x[0]; }).join('＋');
      return '<li class="cbm"><div class="cbhd">＋ <b>' + esc(partner) + '</b> なら</div><a class="cbto" href="' + (cd ? '#/sw/' + esc(cd.id) : '#/sw') + '">' + esc(cd ? cd.b.join('・') : c.n) + '</a>' +
        '<div class="cbvs">' + c.v.map(function (v) { return '<span><em>' + esc(v[0]) + '</em>' + v[1].map(function (x) { return esc(x[0]) + mg(x); }).join('＋') + '</span>'; }).join('') + '</div></li>';
    }).join('') + '</ul><p class="swsub">' + esc(CB.note) + '</p></section>';
    o += incH;
    $('swout').innerHTML = o;
    function drawG(inpEl) {
      var g = SW.groups.find(function (x) { return x.id === inpEl.dataset.g; }), me = g.items[+inpEl.dataset.i];
      var v = parseFloat(inpEl.value), ratio = Number.isFinite(v) && v > 0 && (!me[3] || v <= me[3]) ? v / me[2] : 0;
      inpEl.setCustomValidity(ratio ? '' : '正の数と薬剤の上限を確認してください');
      $('sw-' + g.id).setAttribute('aria-live', 'polite');
      if (!ratio) { $('sw-' + g.id).innerHTML = '<li>入力値と上限を確認してください。</li>'; return; };
      $('sw-' + g.id).innerHTML = g.items.map(function (it, i) {
        if (i === +inpEl.dataset.i) return '';
        var dd = DB.drugs.find(function (x) { return x.n === it[1]; });
        var val = ratio ? it[2] * ratio : 0, over = it[3] && val > it[3] + 1e-9;
        return '<li class="' + (dd && adopted(dd) ? 'on' : '') + '"><a href="' + (dd ? '#/d/' + esc(dd.id) : '#/sw') + '"><span class="n">' + esc(it[0]) + (dd && adopted(dd) ? '<span class="pill adp">採用</span>' : '') + '<small>' + esc(dd ? dd.b.slice(0, 2).join('・') : '') + '</small></span><span class="v num">' + (Number.isFinite(val) && !over && val > 0 ? fmt(val) + '<small> mg/日</small>' : '—') + '</span></a>' + (over ? '<p class="swover">登録された上限 ' + fmt(it[3]) + 'mg/日 を超える</p>' : '') + '</li>';
      }).join('');
    }
    view.querySelectorAll('.swdose').forEach(function (el) { drawG(el); el.addEventListener('input', function () { drawG(el); }); });
  }

  /* 感染症ごとの処方 */
  var INF = null, TK = null;
  function infOK() { return !!INF && INF.groups.some(function (g) { return g[1].some(function (x) { return x.s; }); }); }
  function segInf(cur) { return '<div class="spseg">' + (infOK() ? '<a href="#/inf" aria-current="' + (cur === 'inf') + '">処方</a>' : '') + '<a href="#/abx" aria-current="' + (cur === 'abx') + '">細菌</a><a href="#/afx" aria-current="' + (cur === 'afx') + '">真菌</a></div>'; }
  function infPage() {
    setTab('cats');
    if (!INF) { view.innerHTML = '<p class="empty">読みこみ中…</p>'; return; }
    var link = function (n) { var x = DB.drugs.find(function (o) { return o.n === n; }) || DB.drugs.find(function (o) { return o.n === n + '（注射）'; }) || DB.drugs.find(function (o) { return o.n === n + '（内服）'; }); return x ? '#/d/' + x.id : null; };
    var groups = INF.groups.map(function (g) { return [g[0], g[1].filter(function (x) { return x.s; })]; }).filter(function (g) { return g[1].length; });
    var h = '<div class="pagehead" style="--c:#2f6fd8">' + ico('abxiv', 'lg') + '<div><h1>感染症ごとの処方</h1><p>病名から、薬・量・日数を</p></div></div>' + segInf('inf');
    if (!groups.length) { view.innerHTML = h + '<p class="empty">出典を確かめ直しています。しばらくお待ちください。</p>'; return; }
    h += jumpSel(groups.map(function (g) { return g[0]; }), 'ig');
    groups.forEach(function (g, gi) {
      h += '<h2 class="grp" id="ig' + gi + '" style="--c:#2f6fd8">' + esc(g[0]) + '</h2><div class="kpgrid">';
      g[1].forEach(function (x) {
        var pv = x.r.filter(function (r) { return r[1] !== '—'; }).map(function (r) { return r[5] || r[1]; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).slice(0, 3).join('・');
        h += '<details class="infcard"><summary><span><b>' + esc(x.n) + '</b><small>' + esc(pv) + '</small></span></summary>' + (x.p ? '<p class="infp">' + esc(x.p) + '</p>' : '') + x.r.map(function (r) {
          var nm = r[1].split('＋').map(function (n) { var u = link(n); return u ? rkName(n, u) : esc(n); }).join('<i class="plus">＋</i>');
          return '<div class="infr"><span class="lab">' + esc(r[0]) + '</span><b>' + nm + (r[5] ? '<em class="nick">' + esc(r[5]) + '</em>' : '') + '</b>' +
            '<dl><dt>成人</dt><dd>' + esc(r[2]) + '</dd>' + (r[3] && r[3] !== '—' ? '<dt>小児</dt><dd>' + esc(r[3]) + '</dd>' : '') + '<dt>期間</dt><dd>' + esc(r[4]) + '</dd></dl></div>';
        }).join('') + '<p class="infsrc">出典：' + esc(x.s) + (x.sd ? '（' + esc(x.sd) + '確認）' : '') + '</p></details>';
      });
      h += '</div>';
    });
    h += '<p class="note">' + esc(INF.note) + '' + '</p>';
    view.innerHTML = h;
    bindJumpSel();
  }

  /* 使い分け */
  function tsukaiPage(only) {
    setTab('cats');
    if (!TK) { view.innerHTML = '<p class="empty">読みこみ中…</p>'; return; }
    var link = function (n) { var x = DB.drugs.find(function (o) { return o.n === n; }) || DB.drugs.find(function (o) { return o.n === n + '（内服）'; }) || DB.drugs.find(function (o) { return o.n === n + '（注射）'; }); return x ? '#/d/' + x.id : null; };
    var nm = function (s) { return s.split('＋').map(function (part) { return part.split('／').map(function (n) { var u = link(n); return u ? rkName(n, u) : esc(n); }).join('<i class="or">／</i>'); }).join('<i class="plus">＋</i>'); };
    var h = '<div class="pagehead" style="--c:#7c3aed"><span class="ico lg" style="--c:#7c3aed">' + svg('list') + '</span><div><h1>薬の使い分け</h1><p>種類が多い薬の選び方</p></div></div>';
    h += jumpSel(TK.groups.map(function (g) { return g[0]; }), 'tg');
    TK.groups.forEach(function (g, gi) {
      h += '<h2 class="grp" id="tg' + gi + '" style="--c:#7c3aed">' + esc(g[0]) + '</h2><div class="kpgrid">';
      g[1].forEach(function (x, xi) {
        var open = only && only === x.n;
        h += '<details class="infcard tkcard" id="tk-' + gi + '-' + xi + '"' + (open ? ' open' : '') + '><summary><span><b>' + esc(x.n) + '</b><small>' + esc(x.p) + '</small></span></summary>' +
          x.r.map(function (r) { return '<div class="infr"><span class="lab">' + esc(r[0]) + '</span><b>' + nm(r[1]) + '</b><p class="tkpt">' + esc(r[2]) + '</p></div>'; }).join('') +
          (x.c ? '<p class="tkcat"><a href="#/c/' + x.c + '">この分類の薬を一覧で見る ›</a></p>' : '') +
          '<p class="infsrc">出典：' + esc(x.s) + '</p></details>';
      });
      h += '</div>';
    });
    h += '<p class="note">' + esc(TK.note) + '</p>';
    view.innerHTML = h;
    bindJumpSel();
    var o = view.querySelector('details[open]'); if (o) setTimeout(function () { o.scrollIntoView({ block: 'start' }); window.scrollBy(0, -130); }, 0);
  }

  /* 小児のセット */
  var PRESET = [
    ['かぜ（咳・痰）', [['carbocisteine', 0], ['ambroxol', 0], ['tipepidine', 0], ['acetaminophen', 0]]],
    ['発熱', [['acetaminophen', 0]]],
    ['胃腸炎（嘔吐）', [['domperidone', 0], ['bifidobacterium', 0], ['acetaminophen', 0]]],
    ['中耳炎', [['amoxicillin', 1], ['acetaminophen', 0], ['carbocisteine', 0]]],
    ['溶連菌', [['amoxicillin', 0], ['acetaminophen', 0]]],
    ['マイコプラズマ', [['azithromycin-2', 0], ['clarithromycin', 0], ['tosufloxacin', 0]]],
    ['インフルエンザ', [['oseltamivir', 0], ['acetaminophen', 0]]],
    ['喘息・ゼーゼー', [['procaterol', 0], ['tulobuterol', 0], ['carbocisteine', 0], ['ambroxol', 0]]],
    ['アレルギー性鼻炎', [['ketotifen', 0], ['levocetirizine', 0], ['montelukast', 0]]]
  ];
  function getSets() {
    if (!S.sets) S.sets = PRESET.map(function (x) { return { n: x[0], items: x[1].filter(function (it) { return BYID[it[0]]; }) }; });
    return S.sets;
  }
  var setSel = 0, setEdit = false;
  function setItemHTML(it, w, days, si, ii) {
    var d = BYID[it[0]]; if (!d) return '';
    var pc = d.pc && d.pc[it[1]] ? d.pc[it[1]] : null;
    var h = '<li class="setit"><div class="sethd"><a href="#/d/' + esc(d.id) + '">' + ico(d.cat) + '<span><b>' + esc(d.n) + '</b><small>' + esc(d.b.slice(0, 2).join('・')) + '</small></span></a>' +
      (setEdit ? '<button type="button" class="setdel" data-i="' + ii + '" aria-label="外す">×</button>' : '') + '</div>';
    if (d.pc && d.pc.length > 1) h += '<div class="setvar"><select data-i="' + ii + '" aria-label="用量の種類">' + d.pc.map(function (p, k) { return '<option value="' + k + '"' + (k === it[1] ? ' selected' : '') + '>' + esc(p.l) + '</option>'; }).join('') + '</select></div>';
    if (pc && w) {
      var r = calc(pc, w);
      if (r.error) return h + '<div class="setres"><div class="sub cap">' + esc(pc.l + '：' + r.error) + '</div></div></li>';
      var t = r.times;
      if (d.pc.length === 1) h += '<div class="sub">' + esc(pc.l) + '</div>';
      h += '<div class="setres"><div class="res">' + esc(r.main) + '</div>' + (r.capped ? '<div class="sub cap">上限で止めています</div>' : '') + '<div class="sub">' + esc(r.sub.concat([pc.n || '']).filter(Boolean).join('／')) + '</div>';
      if (pc.c && days > 0 && (!t || pc.noTotal || days > pc.maxDays)) {
        h += '<div class="sub">この回数・日数では総量を出せません。</div>';
      } else if (pc.c && t && days > 0) {
        var lo = r.lo, hi = r.hi;
        var perDay = pc.per === '日' ? 1 : t;
        h += '<div class="settot">' + days + '日分：' + esc((pc.cn ? pc.cn + ' ' : '') + rng(lo * perDay / pc.c * days, hi * perDay / pc.c * days, pc.cu)) + '</div>';
      }
      h += '</div>';
    } else if (pc) h += '<div class="setres"><div class="sub">' + esc(pc.lo === pc.hi ? pc.lo : pc.lo + '〜' + pc.hi) + esc(pc.u) + '/kg/' + esc(pc.per) + '（体重を入れると量が出ます）</div></div>';
    else h += '<div class="setres"><div class="sub">' + esc(d.p || '小児量の記載なし') + '</div></div>';
    return h + '</li>';
  }
  function kidSets() {
    setTab('kids');
    var sets = getSets(); if (setSel >= sets.length) setSel = 0;
    var cur = sets[setSel];
    var h = '<div class="pagehead" style="--c:var(--kid)"><span class="ico lg" style="--c:var(--kid)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="7" r="3.2"/><path d="M6 20c0-4 2.7-7 6-7s6 3 6 7"/></svg></span><div><h1>小児量</h1><p>セットで、まとめて量を出す</p></div></div>' +
      '<div class="spseg"><a href="#/kids" aria-current="true">セット</a><a href="#/kids/all" aria-current="false">一覧</a></div>' +
      '<div class="kidtop">' + wtInput('w3') + '<div class="wt"><label for="days">日数</label><span class="in"><input id="days" type="number" autocomplete="off" inputmode="numeric" min="1" max="30" value="' + esc(S.days) + '"><span>日</span></span></div>' +
      pickSel('ssel', 'セット', sets.map(function (x, i) { return [i, x.n]; }), setSel, '<button type="button" id="setnew" class="selbtn">＋ 新しく</button>') + '</div><p class="note">年齢・適応・腎機能は見ていません。日数は30日まで。総量は毎日同じ量を使った場合です。</p>';
    if (cur) {
      h += '<div class="sethead"><h2>' + esc(cur.n) + '</h2><button type="button" class="btn" id="setedit">' + (setEdit ? '終わる' : '編集') + '</button></div>';
      if (setEdit) h += '<div class="setedit"><input id="setname" value="' + esc(cur.n) + '" aria-label="セットの名前"><label class="q"><input id="setadd" type="search" autocomplete="off" placeholder="薬を足す（名前で検索）"></label><ul class="list" id="setaddres" hidden></ul><button type="button" class="btn danger" id="setrm">このセットを消す</button></div>';
      h += '<ul class="setlist" id="setlist"></ul>';
    }
    h += '<p class="note">セットはこの端末に保存されます。</p>' + '<p class="setreset"><button type="button" id="setreset">セットを最初の状態に戻す</button></p>';
    view.innerHTML = h;
    function draw() {
      var w = getW(), days = Number(S.days);
      if (!Number.isInteger(days) || days < 1 || days > 30) days = 0;
      var el = $('setlist'); if (!el || !cur) return;
      el.innerHTML = cur.items.length ? cur.items.map(function (it, ii) { return setItemHTML(it, w, days, setSel, ii); }).join('') : '<li class="empty">「編集」から薬を足してください</li>';
      el.querySelectorAll('.setdel').forEach(function (b) { b.addEventListener('click', function () { cur.items.splice(+b.dataset.i, 1); save(); draw(); }); });
      el.querySelectorAll('.setvar select').forEach(function (b) { b.addEventListener('change', function () { cur.items[+b.dataset.i][1] = +b.value; save(); draw(); }); });
    }
    draw();
    bindW('w3', draw);
    $('days').addEventListener('input', function () { S.days = $('days').value; save(); draw(); });
    if ($('ssel')) $('ssel').addEventListener('change', function () { setSel = +this.value; setEdit = false; kidSets(); });
    $('setnew').addEventListener('click', function () { sets.push({ n: '新しいセット', items: [] }); setSel = sets.length - 1; setEdit = true; save(); kidSets(); });
    $('setreset').addEventListener('click', function () { if (confirm('自分で作ったセットも消えます。戻しますか？')) { S.sets = null; setSel = 0; save(); kidSets(); } });
    if (!cur) return;
    $('setedit').addEventListener('click', function () { setEdit = !setEdit; kidSets(); });
    if (setEdit) {
      $('setname').addEventListener('input', function () { cur.n = $('setname').value || '無題'; save(); });
      $('setname').addEventListener('change', function () { kidSets(); });
      $('setrm').addEventListener('click', function () { if (confirm('「' + cur.n + '」を消しますか？')) { sets.splice(setSel, 1); setSel = 0; setEdit = false; save(); kidSets(); } });
      var inp = $('setadd'), res = $('setaddres');
      inp.addEventListener('input', function () {
        var t = inp.value.trim(); if (!t) { res.hidden = true; return; }
        var r = search(t).slice(0, 8);
        res.innerHTML = r.map(function (x) { return '<li><a class="row" href="#" data-id="' + esc(x.d.id) + '">' + ico(x.d.cat) + '<span class="t"><b>' + esc(x.d.n) + '</b><small>' + esc(x.d.b.join('・') || x.d.c) + '</small></span>' + (x.d.pc ? '<span class="tag"><span class="pill kid">小児量</span></span>' : '') + '</a></li>'; }).join('');
        res.hidden = !r.length;
        res.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); cur.items.push([a.dataset.id, 0]); save(); inp.value = ''; res.hidden = true; draw(); }); });
      });
    }
  }

  /* ===== ツール ===== */
  function numIn(id, label, val, unit, step) {
    return '<label class="tin"><span>' + label + '</span><span class="in"><input id="' + id + '" type="number" autocomplete="off" inputmode="decimal" step="' + (step || 'any') + '" value="' + esc(val == null ? '' : val) + '"><em>' + unit + '</em></span></label>';
  }
  function nv(id) { var el = $(id); var v = el ? parseFloat(el.value) : NaN; return isFinite(v) ? v : 0; }
  function r2(x) { return x >= 100 ? String(Math.round(x)) : x >= 10 ? String(Math.round(x * 10) / 10) : String(Math.round(x * 100) / 100); }
  function toolHead(t, sub, c, icon) { return '<div class="pagehead" style="--c:' + c + '"><span class="ico lg" style="--c:' + c + '">' + svg(icon) + '</span><div><h1>' + t + '</h1><p>' + sub + '</p></div></div>'; }

  /* γ計算 */
  var GAM = [
    ['ノルアドレナリン', 'mg', 3, 50, 'μg/kg/分', 0.03, [0.03, 0.05, 0.1, 0.2, 0.3]],
    ['アドレナリン', 'mg', 3, 50, 'μg/kg/分', 0.02, [0.01, 0.02, 0.05, 0.1, 0.2]],
    ['ドパミン', 'mg', 150, 50, 'μg/kg/分', 3, [1, 3, 5, 10, 15]],
    ['ドブタミン', 'mg', 150, 50, 'μg/kg/分', 3, [1, 3, 5, 10, 15]],
    ['ニカルジピン', 'mg', 50, 50, 'μg/kg/分', 0.5, [0.5, 1, 2, 4, 6]],
    ['ニトログリセリン', 'mg', 25, 50, 'μg/kg/分', 0.5, [0.1, 0.5, 1, 2, 5]],
    ['ランジオロール', 'mg', 150, 50, 'μg/kg/分', 1, [1, 2, 5, 10]],
    ['ミルリノン', 'mg', 10, 50, 'μg/kg/分', 0.25, [0.125, 0.25, 0.5, 0.75]],
    ['ジルチアゼム', 'mg', 50, 50, 'μg/kg/分', 1, [1, 3, 5, 10]],
    ['ミダゾラム', 'mg', 50, 50, 'mg/kg/時', 0.05, [0.03, 0.05, 0.1, 0.2]],
    ['プロポフォール（1%原液）', 'mg', 500, 50, 'mg/kg/時', 1, [0.5, 1, 2, 3]],
    ['デクスメデトミジン', 'μg', 200, 50, 'μg/kg/時', 0.4, [0.2, 0.4, 0.7]],
    ['フェンタニル', 'μg', 500, 50, 'μg/kg/時', 1, [0.5, 1, 2]],
    ['ヘパリン', '単位', 10000, 50, '単位/時', 500, [400, 600, 800, 1000, 1200]],
    ['インスリン（速効型）', '単位', 50, 50, '単位/時', 1, [0.5, 1, 2, 3, 5]],
    ['バソプレシン', '単位', 20, 20, '単位/時', 1.8, [1.2, 1.8, 2.4]]
  ];
  var gSel = 0;
  function gamma() {
    setTab('home');
    var g = GAM[gSel];
    view.innerHTML = toolHead('γ計算', '持続静注の量と流量（mL/時）', '#dc2626', 'drop') +
      pickSel('gsel', '薬', GAM.map(function (x, i) { return [i, x[0]]; }), gSel) +
      '<section class="tcard"><h2>' + esc(g[0]) + '</h2><div class="tgrid">' +
      (/kg/.test(g[4]) ? numIn('gw', '体重', '', 'kg') : '') +
      numIn('ga', '薬の量', g[2], g[1]) + numIn('gv', '全量', g[3], 'mL') + '</div>' +
      '<p class="tconc" id="gc"></p><p class="tconc">流量（mL/時）＝' + esc(g[4]) + '×' + (/kg/.test(g[4]) ? '体重×' : '') + (/分/.test(g[4]) ? '60÷' : '÷') + '濃度' + (/μg/.test(g[4]) && g[1] === 'mg' ? '（μgに直して）' : '') + '</p>' +
      '<div class="tgrid two">' + numIn('gd', '量', g[5], g[4]) + '<span class="tarr">⇄</span>' + numIn('gr', '流量', '', 'mL/時') + '</div>' +
      '<table class="ttab"><thead><tr><th>' + esc(g[4]) + '</th><th>mL/時</th></tr></thead><tbody id="gt"></tbody></table></section>' +
      '<p class="note">薬の量と全量は、施設の組成に合わせて書き換えてください。</p>';
    var perKg = /kg/.test(g[4]), perMin = /分/.test(g[4]);
    function conc() { return nv('gv') > 0 && nv('ga') > 0 ? nv('ga') / nv('gv') : 0; } // 単位/mL（薬の単位）
    function f(dose) { // dose → mL/h
      var c = conc(); if (!c) return 0;
      var w = perKg ? nv('gw') : 1; if (perKg && w <= 0) return 0;
      var u = g[1] === 'mg' && /μg/.test(g[4]) ? 1000 : g[1] === 'μg' && /mg/.test(g[4]) ? 0.001 : 1;
      return dose * w * (perMin ? 60 : 1) / (c * u);
    }
    function draw(src) {
      var c = conc();
      $('gc').textContent = c ? '濃度：' + r2(c) + ' ' + g[1] + '/mL' + (g[1] === 'mg' && /μg/.test(g[4]) ? '（' + r2(c * 1000) + ' μg/mL）' : '') : '';
      var one = f(1);
      if (src !== 'r') $('gr').value = one && nv('gd') > 0 ? r2(nv('gd') * one) : '';
      else $('gd').value = one && nv('gr') > 0 ? r2(nv('gr') / one) : '';
      $('gt').innerHTML = one ? g[6].map(function (x) { return '<tr><td>' + x + '</td><td class="num">' + r2(x * one) + '</td></tr>'; }).join('') : '<tr><td colspan="2">' + (perKg ? '体重を入れてください' : '') + '</td></tr>';
    }
    ['gw', 'ga', 'gv', 'gd'].forEach(function (id) { var el = $(id); if (el) el.addEventListener('input', function () { draw('d'); }); });
    $('gr').addEventListener('input', function () { draw('r'); });
    $('gsel').addEventListener('change', function () { gSel = +this.value; gamma(); });
    draw('d');
  }

  /* 小児救急（PALS） */
  function palsPage() {
    setTab('kids');
    view.innerHTML = toolHead('小児救急', '体重から蘇生・救急の量をまとめて', '#e11d48', 'heart') +
      '<section class="tcard"><div class="tgrid">' + numIn('pw', '体重', '', 'kg') + numIn('pa', '年齢', '', '歳') + '</div><p class="tconc" id="pest" aria-live="polite"></p><button type="button" id="estimate" hidden style="background:#863412;color:white;padding:12px;border-radius:12px"></button></section><div id="pout"></div>' +
      '<p class="note">心停止・徐脈はAHA PALS 2025から。出生時の蘇生は対象外です。製剤の濃度は必ず確かめてください。</p>';
    var accept = $('estimate');
    function draw(confirmed) {
      accept.hidden = true;
      $('pout').replaceChildren();
      var w = nv('pw'), a = $('pa').value === '' ? -1 : nv('pa');
      if ($('pw').validity.badInput || $('pa').validity.badInput || ($('pw').value !== '' && (w < 0.3 || w > 150)) || ($('pa').value !== '' && (a < 0 || a >= 18))) {
        $('pest').textContent = '';
        $('pout').innerHTML = '<p class="empty">小児の体重（0.3〜150kg）・年齢（0歳以上18歳未満）を確認してください</p>';
        return;
      }
      var est = a >= 1 && a <= 10 ? a * 2 + 8 : a >= 0 && a < 1 ? Math.round((a * 12 + 9) / 2 * 10) / 10 : 0;
      $('pest').textContent = w ? '入力体重 ' + w + ' kg で計算中' : '';
      if (!w && est) {
        if (confirmed !== true) {
          $('pest').textContent = '測れるなら実測の体重を入れてください。';
          accept.textContent = '推定体重 ' + est + ' kg で試算する';
          $('pest').textContent += '（APLSの式：1〜10歳は年齢×2＋8、1歳未満は(月齢＋9)÷2）';
          accept.hidden = false;
          return;
        }
        w = est;
        $('pest').textContent = '推定体重 ' + w + ' kg で計算中（年齢からの推定）';
      }
      if (!w) { $('pout').textContent = '体重を入力してください。年齢だけで推定できるのは0〜10歳です。'; return; }
      var L = function (n, v, s) { return '<li><b>' + n + '</b><span class="v">' + v + '</span>' + (s ? '<small>' + s + '</small>' : '') + '</li>'; };
      var cap = function (x, m) { return Math.min(x, m); };
      var h = '<section class="tcard"><h2>心停止</h2><ul class="plist">' +
        L('アドレナリン', rnd(cap(0.01 * w, 1)) + ' mg（' + rnd(cap(0.1 * w, 10)) + ' mL）', '0.01mg/kg 静注・骨髄内（1回1mgまで）。ボスミン注1mg（1mL）＋生食9mL＝0.1mg/mL を0.1mL/kg。3〜5分ごと') +
        L('除細動', r2(2 * w) + ' J → ' + r2(4 * w) + ' J', '初回2J/kg、2回目4J/kg、以後4〜10J/kg（使用機器の成人量を超えない。表示は体重換算値）') +
        L('アミオダロン', '初回 ' + r2(cap(5 * w, 300)) + ' mg、追加時は1回 ' + r2(cap(5 * w, 150)) + ' mg', '除細動抵抗性のVF・無脈性VT。5mg/kg、初回最大300mg、追加は1回最大150mg。計3回まで') +
        L('リドカイン', r2(cap(1 * w, 100)) + ' mg', '1mg/kg（アミオダロンの代わり）') + '</ul></section>';
      h += '<section class="tcard"><h2>不整脈・徐脈</h2><ul class="plist">' +
        L('アデノシン', r2(cap(0.1 * w, 6)) + ' mg → ' + r2(cap(0.2 * w, 12)) + ' mg', '初回0.1mg/kg（6mgまで）、2回目0.2mg/kg（12mgまで）。急速静注＋生食で後押し') +
        L('同期カルディオバージョン', r2(0.5 * w) + '〜' + r2(1 * w) + ' J → ' + r2(2 * w) + ' J', '0.5〜1J/kg、効かなければ2J/kg') +
        L('アトロピン', rnd(Math.max(0.1, cap(0.02 * w, 0.5))) + ' mg', '0.02mg/kg（最小0.1mg、最大0.5mg）。迷走神経緊張・原発性房室ブロックによる徐脈で静注・骨髄内。必要時は1回再投与可') + '</ul></section>';
      h += '<section class="tcard"><h2>ショック・代謝</h2><ul class="plist">' +
        L('輸液ボーラス', r2(10 * w) + '〜' + r2(20 * w) + ' mL', '10〜20mL/kg を5〜20分で。毎回評価') +
        L('ブドウ糖', r2(0.5 * w) + '〜' + r2(1 * w) + ' g（10%液 ' + r2(5 * w) + '〜' + r2(10 * w) + ' mL）', '0.5〜1g/kg') +
        L('グルコン酸カルシウム（8.5%）', r2(cap(0.7 * w, 23)) + ' mL', '60mg/kg（2gまで）。高K・低Ca・Ca拮抗薬中毒') +
        L('炭酸水素ナトリウム（8.4%）', r2(1 * w) + ' mL（' + r2(w) + ' mEq）', '1mEq/kg。ルーチンには使わない') + '</ul></section>';
      h += '<section class="tcard"><h2>けいれん・その他</h2><ul class="plist">' +
        L('ミダゾラム 静注', rnd(cap(0.15 * w, 10)) + ' mg', '修正在胎45週以上の初回0.15mg/kg（この演習では10mgで表示を制限）。追加分を含め計0.6mg/kgまで。ミダフレッサの電子添文を確認') +
        L('ジアゼパム 静注', rnd(cap(0.3 * w, 10)) + '〜' + rnd(cap(0.5 * w, 10)) + ' mg', '0.3〜0.5mg/kg（1回10mgまで）') +
        L('ナロキソン', r2(cap(0.1 * w, 2)) + ' mg', '0.1mg/kg（2mgまで）。呼吸抑制が軽ければ少量から') +
        L('アドレナリン 筋注（アナフィラキシー）', rnd(cap(0.01 * w, 0.5)) + ' mg', '1mg/mL製剤で0.01mg/kg（最大0.5mg）。大腿前外側に筋注。心停止の静注用とは濃度が異なります') + '</ul></section>';
      var ett = a >= 2 ? '<li><b>挿管チューブ</b><span class="v">カフあり ' + r2(a / 4 + 3.5) + ' / カフなし ' + r2(a / 4 + 4) + ' mm</span><small>深さ（口角）≒ 内径×3 ＝ ' + r2((a / 4 + 3.5) * 3) + ' cm</small></li>' :
        a >= 0 ? '<li><b>挿管チューブ</b><span class="v">' + (a < 1 ? 'カフあり 3.0〜3.5 mm' : 'カフあり 3.5〜4.0 mm') + '</span><small>深さ（口角）≒ 内径×3</small></li>' : '<li><b>挿管チューブ</b><span class="v">年齢を入れると出ます</span></li>';
      h += '<section class="tcard"><h2>気道</h2><ul class="plist">' + ett + '</ul></section>';
      $('pout').innerHTML = h;
      if (confirmed && !$('pw').value) {
        $('pout').querySelectorAll('h2').forEach(function (title) {
          title.textContent += '（推定 ' + w + ' kg）';
        });
      }
    }
    accept.addEventListener('click', function () { draw(true); });
    ['pw', 'pa'].forEach(function (id) {
      $(id).addEventListener('input', function () { draw(false); });
    });
    draw();
  }

  /* 腎機能 */
  function ccrCalc() {
    var R = S.renal || {}, age = parseFloat(R.age), w = parseFloat(R.w), cr = parseFloat(R.cr), f = R.sex === 'f';
    if (!(age >= 18 && age < 140 && w > 0 && cr > 0 && isFinite(w) && isFinite(cr))) return null;
    var ccr = (140 - age) * w / (72 * cr) * (f ? 0.85 : 1);
    var egfr = 194 * Math.pow(cr, -1.094) * Math.pow(age, -0.287) * (f ? 0.739 : 1);
    return Number.isFinite(ccr) && Number.isFinite(egfr) ? { ccr: ccr, egfr: egfr } : null;
  }
  function renalBox(compact) {
    var c = ccrCalc();
    if (!c) return compact ? '<p class="rbox empty2"><a href="#/renal">成人のCcr・eGFRの計算 →</a></p>' : '';
    return '<p class="rbox"><b>Ccr ' + c.ccr.toFixed(2) + '</b> mL/分<span>eGFR ' + c.egfr.toFixed(2) + '</span><a href="#/renal">変える</a></p>';
  }
  function rtBody(d) {
    var R = d.rt, c = ccrCalc(), eg = R.by === 'eGFR', pk = R.by === 'Ccrkg', v = c ? (eg ? c.egfr : pk ? c.ccr / parseFloat(S.renal.w) : c.ccr) : null, h = '';
    h += c ? '<p class="rnow"><span>' + (eg ? 'eGFR' : pk ? 'Ccr÷体重' : 'Ccr') + '</span><b>' + v.toFixed(pk ? 2 : 1) + '</b><em>' + (eg ? 'mL/分/1.73m²' : pk ? 'mL/分/kg' : 'mL/分') + '</em><small>' + (eg || pk ? 'Ccr ' + c.ccr.toFixed(1) : 'eGFR ' + c.egfr.toFixed(1)) + '</small></p>'
      : '';
    R.tables.forEach(function (t) {

      h += (t.title ? '<h3 class="rtt">' + esc(t.title) + '</h3>' : '') +
        '<table class="rtab"><thead><tr><th>' + (eg ? 'eGFR' : pk ? 'mL/分/kg' : 'Ccr') + '</th><th>量・間隔</th></tr></thead><tbody>' +
        t.rows.map(function (r) { return '<tr><td>' + esc(r.lab) + '</td><td>' + esc(r.t) + '</td></tr>'; }).join('') + '</tbody></table>';
    });
    if (R.hd) h += '<p class="rhd"><b>透析</b>' + esc(R.hd) + '</p>';
    if (R.note) h += '<p class="rhd">' + esc(R.note) + '</p>';
    h += '<p class="rsrc">出典：' + esc(R.src) + (R.src === '添付文書' ? '' : '（日本の添付文書に数値の記載なし）') + '</p>';
    return h;
  }
  function rtInputs() {
    var R = S.renal || (S.renal = {});
    return '<div class="rin">' + numIn('qa', '年齢', R.age || '', '歳') + numIn('qw', '体重', R.w || '', 'kg') + numIn('qc', 'Cr', R.cr || '', 'mg/dL') +
      '<label class="tin"><span>性別</span><span class="sexs"><button type="button" data-s="m" aria-pressed="' + (R.sex !== 'f') + '">男</button><button type="button" data-s="f" aria-pressed="' + (R.sex === 'f') + '">女</button></span></label></div>';
  }
  function bindRt(d) {
    if (!d.rt || !$('rtb')) return;
    var R = S.renal || (S.renal = {});
    function draw() { $('rtb').innerHTML = rtBody(d); }
    [['qa', 'age'], ['qw', 'w'], ['qc', 'cr']].forEach(function (x) { $(x[0]).addEventListener('input', function () { R[x[1]] = $(x[0]).value; save(); draw(); }); });
    $('s-r').querySelectorAll('.sexs button').forEach(function (b) { b.addEventListener('click', function () { R.sex = b.dataset.s; save(); $('s-r').querySelectorAll('.sexs button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); draw(); }); });
  }
  function renalPage() {
    setTab('home');
    var R = S.renal || (S.renal = {});
    view.innerHTML = toolHead('腎機能', '成人のCcrとeGFR（18歳以上）', '#0d9488', 'kidney') +
      '<section class="tcard"><div class="tgrid">' + numIn('ra', '年齢', R.age || '', '歳') + numIn('rw', '体重', R.w || '', 'kg') + numIn('rc', '血清Cr', R.cr || '', 'mg/dL') +
      '<label class="tin"><span>性別</span><span class="sexs"><button type="button" data-s="m" aria-pressed="' + (R.sex !== 'f') + '">男</button><button type="button" data-s="f" aria-pressed="' + (R.sex === 'f') + '">女</button></span></label></div>' +
      '<div id="rres"></div></section>' +
      '<section class="tcard"><h2 class="tt">薬名の横の印</h2><ul class="rklg"><li>' + rkPill({ q: [2, 0] }) + '禁忌になる場合あり</li><li>' + rkPill({ q: [1, 0] }) + '重い腎障害では避ける</li><li>' + rkPill({ q: [0, 1] }) + '量や間隔を調整</li><li>' + rkPill({ q: [0, 2] }) + '使えるか確認</li></ul><p class="rstage">印がなくても安全とは限りません。薬のページの腎機能の欄も見てください。</p></section>' +
      '<p class="note">筋肉が少ない人では高めに出ます。急性腎障害などでCrが動いている間は当てになりません。</p>';
    function draw() {
      var c = ccrCalc();
      $('rres').innerHTML = c ? '<div class="rbig"><div><small>Ccr（Cockcroft-Gault）</small><b>' + c.ccr.toFixed(2) + '</b><em>mL/分</em></div><div><small>eGFR</small><b>' + c.egfr.toFixed(2) + '</b><em>mL/分/1.73m²</em></div></div>' +
        '<p class="rstage">Ccr＝(140−年齢)×体重÷(72×Cr)、女性は×0.85。eGFR＝194×Cr<sup>−1.094</sup>×年齢<sup>−0.287</sup>、女性は×0.739（日本腎臓学会の推算式）。</p><p class="rstage">CcrとeGFRのどちらを使うかは、薬ごとに違います。</p>' : '<p class="empty">年齢（18歳以上）・体重・血清Crを入れてください</p>';
    }
    [['ra', 'age'], ['rw', 'w'], ['rc', 'cr']].forEach(function (x) { $(x[0]).addEventListener('input', function () { R[x[1]] = $(x[0]).value; save(); draw(); }); });
    view.querySelectorAll('.sexs button').forEach(function (b) { b.addEventListener('click', function () { R.sex = b.dataset.s; save(); view.querySelectorAll('.sexs button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); draw(); }); });
    draw();
  }

  /* 飲み合わせ */
  function ixNames(d) {
    var n = [d.n.replace(/（.*?）/g, '')].concat(d.b).filter(function (x) { return x && x.length >= 3; });
    if (d.n.indexOf('・') > 0) n = n.concat(d.n.replace(/（.*?）/g, '').split('・').filter(function (x) { return x.length >= 3; }));
    return n;
  }
  function ixHits(a, b) {
    var out = [], names = ixNames(b);
    [['x', '禁忌'], ['i', '相互作用']].forEach(function (k) {
      var t = a[k[0]] || ''; if (!t) return;
      t.split(/[。；\n]/).forEach(function (seg) {
        var hit = names.find(function (n) { return seg.indexOf(n) >= 0; });
        if (hit && /併用|一緒|同時|投与中|服用中|と併|との/.test(seg + (k[0] === 'i' ? '併用' : ''))) out.push([k[1], seg.trim()]);
      });
    });
    return out;
  }
  // 電子添文 2・10.1。薬効群名だけの記載も、収載製剤のIDで照合する。
  function ixContra(a, b) {
    var donors = ['nitroglycerin', 'nitroglycerin-patch', 'isosorbide-dinitrate',
      'isosorbide-dinitrate-inj', 'isosorbide-mononitrate', 'nicorandil', 'nitroprusside', 'amyl-nitrite'];
    var pde5 = ['sildenafil', 'sildenafil-2', 'vardenafil', 'tadalafil', 'tadalafil-2',
      'tadalafil-3', 'macitentan-tadalafil'];
    function group(id) {
      if (donors.includes(id)) return '硝酸薬・NO供与薬';
      if (pde5.includes(id)) return 'PDE5阻害薬';
      if (id === 'riociguat') return 'リオシグアト';
      return '';
    }
    var x = group(a), y = group(b);
    if (x && y && x !== y) {
      var scope = [a, b].includes('amyl-nitrite') ? '亜硝酸アミルを狭心症に用いる場合は' : '';
      return scope + '併用禁忌。' + x + 'と' + y + 'の併用で血圧が過度に低下するおそれがあります。';
    }
    if ((a === 'riociguat' && b === 'vericiguat') || (b === 'riociguat' && a === 'vericiguat'))
      return '併用禁忌。ともにsGC刺激薬で、血圧が過度に低下するおそれがあります。';
    return '';
  }
  function ixPairs(L) {
    var found = [];
    function scan(a, b) {
      ixHits(a, b).forEach(function (x) { found.push([a, b, x[0], x[1]]); });
    }
    for (var i = 0; i < L.length; i++) for (var j = i + 1; j < L.length; j++) {
      var a = L[i], b = L[j], warning = ixContra(a.id, b.id);
      if (warning) found.push([a, b, '禁忌', warning]);
      else { scan(a, b); scan(b, a); }
    }
    return found.sort(function (a, b) { return Number(b[2] === '禁忌') - Number(a[2] === '禁忌'); });
  }
  var ixMode = 'ix';
  var IXRE = { preg: /妊婦|妊娠|妊娠する可能性/, kid: /小児|新生児|乳児|幼児|低出生体重|歳未満|歳以下|か月未満/ };
  function ixClause(t, re) { return (t || '').split(/[、。；\n]/).filter(function (x) { return re.test(x); }).map(function (x) { return x.trim(); }); }
  var GLAB = { preg: ['記載なし', '有益性が上回るときだけ', '禁忌'], lact: ['記載なし', '続けるか中止か検討', '授乳は避ける'] };
  function gInfo(d, mode) {
    if (!d.g) return null;
    var lv = mode === 'preg' ? d.g[0] : d.g[2];
    return { lv: lv, lab: mode === 'preg' && lv === 2 && d.g[1] ? '一部で禁忌' : GLAB[mode][lv], q: mode === 'preg' ? d.g[1] : '' };
  }
  function ixSpecial(L, mode) {
    var rows = L.map(function (d) {
      if (mode === 'kid') {
        var hit = ixClause(d.x, IXRE.kid), sub = d.p || '';
        var warn = !hit.length && /禁忌|使わない|避け|確立していない|のみ/.test(sub);
        return { d: d, lv: hit.length ? 2 : warn ? 1 : 0, lab: hit.length ? '禁忌' : warn ? '注意' : '禁忌の記載なし', hit: hit.join('、'), sub: sub };
      }
      var g = gInfo(d, mode);
      if (!g) return { d: d, lv: -1, lab: 'データなし', hit: '', sub: '' };
      return { d: d, lv: g.lv, lab: g.lab, hit: g.q, sub: '' };
    }).sort(function (a, b) { return b.lv - a.lv; });
    return '<section class="tcard"><ul class="ixlist">' + rows.map(function (r) {
      return '<li class="' + (r.lv === 2 ? 'bad' : '') + '"><div class="ixp"><a href="#/d/' + esc(r.d.id) + '">' + esc(r.d.n) + '</a><em class="lv' + Math.max(r.lv, 0) + '">' + esc(r.lab) + '</em></div>' +
        (r.hit ? '<p class="ixhit">' + esc(r.hit) + '</p>' : '') + (r.sub ? '<p>' + esc(r.sub) + '</p>' : '') + '</li>';
    }).join('') + '</ul></section>';
  }
  function ixPage(mode) {
    setTab('sw');
    if (mode) ixMode = mode;
    var L = (S.ix || (S.ix = [])).map(function (id) { return BYID[id]; }).filter(Boolean);
    var T = { ix: ['飲み合わせ', '薬を入れると、禁忌と相互作用を探します'], preg: ['妊婦と薬', '禁忌と、なるべく避けたい薬を分けて出します'], lact: ['授乳と薬', '授乳を避ける薬を探します'], kid: ['小児の禁忌', '薬を入れると、小児に禁忌のものを探します'] }[ixMode];
    var h = toolHead(T[0], T[1], '#ea580c', 'link') +
      '<div class="spseg"><a href="#/ix" aria-current="' + (ixMode === 'ix') + '">飲み合わせ</a><a href="#/ix/preg" aria-current="' + (ixMode === 'preg') + '">妊婦</a><a href="#/ix/lact" aria-current="' + (ixMode === 'lact') + '">授乳</a><a href="#/ix/kid" aria-current="' + (ixMode === 'kid') + '">小児</a></div>' +
      '<label class="q swq"><input id="ixq" type="search" autocomplete="off" placeholder="薬を足す（商品名でも）"></label><ul class="list" id="ixres" hidden></ul>' +
      (L.length ? '<div class="ixchips">' + L.map(function (d) { return '<span>' + esc(d.n) + '<button type="button" data-id="' + esc(d.id) + '" aria-label="外す">×</button></span>'; }).join('') + '<button type="button" id="ixclr" class="ixclr">全部消す</button></div>' : '');
    var found = ixMode === 'ix' ? ixPairs(L) : [];
    if (ixMode !== 'ix') { if (L.length) h += ixSpecial(L, ixMode); }
    else if (L.length >= 2) h += found.length ? '<section class="tcard"><h2>見つかったもの ' + found.length + '件</h2><ul class="ixlist">' + found.map(function (f) {
      return '<li class="' + (f[2] === '禁忌' ? 'bad' : '') + '"><div class="ixp"><a href="#/d/' + esc(f[0].id) + '">' + esc(f[0].n) + '</a><span>×</span><a href="#/d/' + esc(f[1].id) + '">' + esc(f[1].n) + '</a><em>' + f[2] + '</em></div><p>' + esc(f[3]) + '</p></li>';
    }).join('') + '</ul></section>' : '<p class="empty">見つかりませんでした。安全に併用できるという意味ではありません。</p>';
    h += ixMode === 'ix' ? '<p class="note">すべての組み合わせは調べられません。添付文書も見てください。</p>' : '<p class="note">' + (ixMode === 'kid' ? '添付文書の禁忌と小児の欄を見ています。' : '添付文書の「妊婦」「授乳婦」の欄から分けています。') + '「記載なし」は、必ずしも安全という意味ではありません。</p>';
    view.innerHTML = h;
    var inp = $('ixq'), res = $('ixres');
    inp.addEventListener('input', function () {
      var t = inp.value.trim(); if (!t) { res.hidden = true; return; }
      var r = search(t).slice(0, 8);
      res.innerHTML = r.map(function (x) { return '<li><a class="row" href="#" data-id="' + esc(x.d.id) + '">' + ico(x.d.cat) + '<span class="t"><b>' + esc(x.d.n) + '</b><small>' + esc(x.d.b.join('・') || x.d.c) + '</small></span></a></li>'; }).join('');
      res.hidden = !r.length;
      res.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); if (S.ix.indexOf(a.dataset.id) < 0) S.ix.push(a.dataset.id); save(); ixPage(); var q = $('ixq'); if (q) q.focus(); }); });
    });
    view.querySelectorAll('.ixchips [data-id]').forEach(function (b) { b.addEventListener('click', function () { S.ix = S.ix.filter(function (x) { return x !== b.dataset.id; }); save(); ixPage(); }); });
    var c = $('ixclr'); if (c) c.addEventListener('click', function () { S.ix = []; save(); ixPage(); });
  }
  var STAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>';
  var spy = null;
  function detail(id) {
    var d = BYID[id]; if (!d) return notFound();
    setTab('');
    S.recent = [id].concat(S.recent.filter(function (x) { return x !== id; })).slice(0, 30); save();
    var faved = S.fav.indexOf(id) >= 0;
    var kw = d.n.replace(/（.*?）/g, '').split('・')[0];
    var spr = spRow(d);
    var toc = (d.u ? [['s-u', '効能', '']] : []).concat([['s-d', '用量', '']]).concat(spr ? [['s-s', '効く菌', '']] : []).concat([['s-r', '腎機能', ''], ['s-p', '小児', 'k'], ['s-x', '禁忌', 'x'], ['s-a', '副作用', ''], ['s-i', '相互作用', ''], ['s-f', '剤形', '']])
      .filter(function (t) { return t[0] !== 's-i' || d.i; });
    var h = '<div class="dpage" style="' + cvar(d.cat) + '"><div class="dhead">' + ico(d.cat, 'lg') + '<a class="cls" href="#/c/' + esc(d.cat) + '/' + encodeURIComponent(d.c) + '">' + esc(d.c) + '</a>' +
      '<div class="dacts"><button class="btn ic" id="fav" type="button" aria-pressed="' + faved + '" aria-label="お気に入り">' + STAR + '</button>' +
      '<button class="btn adp" id="adp" type="button" aria-pressed="' + (S.adopt.indexOf(id) >= 0) + '">採用</button>' +
      '<a class="btn ic" href="https://www.kegg.jp/medicus-bin/search_drug?display=med&search_keyword=' + encodeURIComponent(kw) + '" target="_blank" rel="noopener" aria-label="添付文書をさがす"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>添付文書</a></div>' +
      '<h1>' + rb(d, esc(d.n)) + '</h1><div class="en">' + esc(d.e) + (d.ab ? '<span class="ab">' + d.ab.map(esc).join('・') + '</span>' : '') + '</div></div>' +
      (d.b.length ? '<ul class="brands">' + d.b.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' : '') +
      sourceNote(d) + (d.m ? '<p class="lead tint">' + esc(d.m) + '</p>' : '') +
      rkLine(d) +
      '<a class="swlink" href="#/sw/' + esc(d.id) + '">' + (SWBY[d.n] ? '持参薬なら：換算の目安を比較 →' : '持参薬なら：同じ成分・系統を調べる →') + '</a>' +
      (d.hi ? '<p class="hiwarn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/></svg>ハイリスク薬。投与前にダブルチェックを</p>' : '') +
      '<nav class="toc" aria-label="目次">' + toc.map(function (t) { return '<a href="#' + t[0] + '" data-s="' + t[0] + '" class="' + t[2] + '">' + t[1] + '</a>'; }).join('') + '</nav>';
    if (d.u) {
      var lastH = null, ul = '<ul class="ulist">' + d.u.split('／').map(function (x) {
        var k = x.indexOf('：'), hd = k > 0 && k < 30 ? x.slice(0, k) : '', body = hd ? x.slice(k + 1) : x, o = '';
        if (hd && hd !== lastH) o += '<li class="uh">' + esc(hd) + '</li>';
        lastH = hd || null;
        return o + '<li' + (hd ? ' class="ui"' : '') + '>' + esc(body) + '</li>';
      }).join('') + '</ul>';
      var its = d.u.split('／'), long = its.length > 4 || d.u.length > 180;
      h += sect('s-u', 'use', '効能・効果', long ? '<div class="ufold shut">' + ul + '<button type="button" class="ubtn"><span class="o">すべて見る' + (its.length > 3 ? '（' + its.length + '）' : '') + '</span><span class="c">たたむ</span></button></div>' : ul);
    }
    h += sect('s-d', 'dose', '用量（成人）', '<ul>' + d.d.map(doseItem).join('') + '</ul>' + (d.o ? '<div class="ovs"><h3>海外の標準量</h3><ul>' + d.o.map(doseItem).join('') + '</ul>' + (d.os ? '<p class="osrc">' + d.os.map(function (x) { return x[1] ? '<a href="' + esc(x[1]) + '" target="_blank" rel="noopener">' + esc(x[0]) + '</a>' : esc(x[0]); }).join('・') + '</p>' : '') + '</div>' : ''));
    if (KPBY[d.n]) h += sect('s-k', '', 'こんな症状に', '<ul class="kpuse">' + KPBY[d.n].map(function (x) { return '<li><b>' + esc(x[0]) + '</b>' + esc(x[1]) + '</li>'; }).join('') + '</ul><p class="spmore"><a href="#/kampo">漢方の使い分け →</a></p>');
    if (spr) h += sect('s-s', '', '効く菌（目安）', spChips(spr) + '<p class="spmore"><a href="' + (spr.f ? '#/afx/' : '#/abx/') + esc(d.id) + '">' + (spr.f ? '抗真菌薬' : '抗菌薬') + 'どうしで比べる →</a></p>');
    h += d.rt ? sect('s-r', 'ren', '腎機能に合わせた量', rtInputs() + '<div id="rtb">' + rtBody(d) + '</div>' + '<div class="rmemo">' + para(d.r) + '</div>') : sect('s-r', '', '腎機能', renalBox(true) + para(d.r));
    h += sect('s-p', 'kid', '小児', para(d.p) + (d.pc ? wtInput('w1') + '<p class="note">年齢・適応・腎機能は見ていません。</p>' + '<div id="calc1">' + calcHTML(d, getW()) + '</div>' : ''));
    h += sect('s-x', 'x', '禁忌', para(d.x));
    h += '<div class="pair">' + sect('s-a', '', '主な副作用', para(d.a)) + sect('s-i', '', '相互作用', para(d.i)) + '</div>';
    if (d.g) h += sect('s-g', '', '妊婦・授乳', '<p class="gline"><span class="gl gl' + d.g[0] + '"><b>妊婦</b>' + esc(gInfo(d, 'preg').lab) + '</span><span class="gl gl' + d.g[2] + '"><b>授乳</b>' + esc(GLAB.lact[d.g[2]]) + '</span></p>' + (d.g[1] ? '<p class="gq">' + esc(d.g[1]) + '</p>' : ''));
    h += sect('s-f', '', '剤形・規格', para(d.f));
    h += '<section class="sect memo" id="s-m"><h2><i></i>自分用メモ</h2><textarea id="memo" rows="3" placeholder="採用規格や院内の決まりなど">' + esc(S.notes[id] || '') + '</textarea></section>';
    var sib = siblings(d);
    if (sib) h += '<h2 class="sec">同じ系統の薬</h2><p class="sibnote">どれも<b>' + esc(sib.lab) + '</b></p><ul class="list">' + sib.list.map(function (o) { return sibRow(o, sib.lab); }).join('') + '</ul>';
    h += '</div>';
    view.innerHTML = h;
    $('fav').addEventListener('click', function () {
      var i = S.fav.indexOf(id);
      if (i >= 0) S.fav.splice(i, 1); else S.fav.unshift(id);
      save();
      var on = S.fav.indexOf(id) >= 0, b = $('fav');
      b.setAttribute('aria-pressed', String(on));
    });
    $('adp').addEventListener('click', function () {
      var i = S.adopt.indexOf(id);
      if (i >= 0) S.adopt.splice(i, 1); else S.adopt.push(id);
      save(); $('adp').setAttribute('aria-pressed', String(S.adopt.indexOf(id) >= 0));
    });
    $('memo').addEventListener('input', function () { var v = $('memo').value; if (v.trim()) S.notes[id] = v; else delete S.notes[id]; save(); });
    bindW('w1', function () { $('calc1').innerHTML = calcHTML(d, getW()); });
    bindRt(d);
    view.querySelectorAll('.ufold').forEach(function (f) {
      var tg = function () { var shut = f.classList.toggle('shut'); if (shut && f.getBoundingClientRect().top < 120) f.scrollIntoView({ block: 'center' }); };
      f.addEventListener('click', function (e) { if (getSelection && String(getSelection()).length) return; tg(); });
    });
    var rk = view.querySelector('.rkline'); if (rk) rk.addEventListener('click', function (e) { e.preventDefault(); var t = $('s-r'); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 170, behavior: 'smooth' }); });
    var links = view.querySelectorAll('.toc a');
    links.forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); var t = $(a.dataset.s); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    });
    if (spy) spy.disconnect();
    if ('IntersectionObserver' in window) {
      spy = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          links.forEach(function (a) {
            var on = a.dataset.s === e.target.id; a.classList.toggle('on', on);
            if (on && a.scrollIntoView) a.parentNode.scrollTo({ left: a.offsetLeft - 40, behavior: 'smooth' });
          });
        });
      }, { rootMargin: '-180px 0px -55% 0px' });
      toc.forEach(function (t) { var el = $(t[0]); if (el) spy.observe(el); });
    }
  }
  var kidCat = '';
  function kids() {
    setTab('kids');
    var all = DB.drugs.filter(function (d) { return d.pc; });
    var cs = CATS.filter(function (c) { return all.some(function (d) { return d.cat === c.id; }); });
    view.innerHTML = '<div class="pagehead" style="--c:var(--kid)"><span class="ico lg" style="--c:var(--kid)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="7" r="3.2"/><path d="M6 20c0-4 2.7-7 6-7s6 3 6 7"/></svg></span><div><h1>小児量</h1><p class="num">' + all.length + ' 剤。体重を入れると量を出します</p></div></div>' +
      '<div class="spseg"><a href="#/kids" aria-current="false">セット</a><a href="#/kids/all" aria-current="true">一覧</a></div>' +
      '<div class="kidtop">' + wtInput('w2') + pickSel('kcat', '薬効', [['', 'すべて']].concat(cs.map(function (c) { return [c.id, c.name]; })), kidCat || '') + '</div><p class="note">年齢・適応・腎機能は見ていません。</p><ul class="kidlist" id="klist"></ul>';
    function draw() {
      var w = getW();
      var ds = all.filter(function (d) { return !kidCat || d.cat === kidCat; }).sort(byKana);
      $('klist').innerHTML = ds.map(function (d) {
        return '<li><a class="hd" href="#/d/' + esc(d.id) + '">' + ico(d.cat) + '<span><b>' + esc(d.n) + '</b>' + (d.b.length ? '<small>' + esc(d.b.slice(0, 3).join('・')) + '</small>' : '') + '</span></a>' + calcHTML(d, w) + '</li>';
      }).join('');
    }
    draw();
    bindW('w2', draw);
    $('kcat').addEventListener('change', function () { kidCat = this.value; draw(); });
  }
  function fav() {
    setTab('fav');
    var f = S.fav.map(function (id) { return BYID[id]; }).filter(Boolean);
    var r = S.recent.map(function (id) { return BYID[id]; }).filter(Boolean);
    view.innerHTML = '<div class="pagehead"><h1>お気に入り</h1></div>' +
      (f.length ? list(f) : '<p class="empty">薬の画面の ☆ で、ここに並びます</p>') +
      (Object.keys(S.notes).length ? '<h2 class="sec">メモした薬</h2><ul class="list memolist">' + Object.keys(S.notes).map(function (k) { var d = BYID[k]; return d ? '<li><a class="row" href="#/d/' + esc(d.id) + '">' + ico(d.cat) + '<span class="t"><b>' + esc(d.n) + '</b><small>' + esc(S.notes[k].slice(0, 60)) + '</small></span></a></li>' : ''; }).join('') + '</ul>' : '') +
      (r.length ? '<h2 class="sec">最近見た<button id="clr" type="button">消す</button></h2>' + list(r) : '');
    var c = $('clr'); if (c) c.addEventListener('click', function () { S.recent = []; save(); fav(); });
  }
  function results(str) {
    setTab('');
    var t = norm(str), r = search(str), shown = 40;
    function draw() {
      view.innerHTML = '<h2 class="sec num">' + r.length + ' 件</h2>' + (r.length ? '<ul class="list">' + r.slice(0, shown).map(function (x) { return row(x.d, t, x.b); }).join('') + '</ul>' : '<p class="empty">見つかりませんでした</p>') + (r.length > shown ? '<button class="more" id="more" type="button">もっと見る</button>' : '');
      var m = $('more'); if (m) m.addEventListener('click', function () { shown += 40; draw(); });
    }
    draw();
  }
  function notFound() { view.innerHTML = '<p class="empty">見つかりませんでした。<a href="#/">ホームへ</a></p>'; }

  function route() {
    if (!DB) return;
    var h = location.hash.replace(/^#/, '') || '/';
    var m;
    if ((m = h.match(/^\/s\/(.+)$/))) {
      var w = decodeURIComponent(m[1]);
      if (document.activeElement !== q && q.value.trim() !== w) { q.value = w; qx.hidden = false; }
      return results(q.value.trim() || w);
    }
    if (h === '/') home();
    else if (h === '/cats') cats();
    else if (h === '/aiu') aiu();
    else if (h === '/abx') { spSel = ''; spHi = ''; spectrum(); }
    else if (h.indexOf('/abx/') === 0 || h.indexOf('/afx/') === 0) { var dd = BYID[h.slice(5)], rr = dd && spRow(dd); spSel = ''; spCG = 'all'; spHi = rr ? rr[0] : ''; spRG = rr && !rr.f ? rowGroup(rr) : 'all'; spectrum(h[2] === 'f'); }
    else if (h === '/kampo') kampoGuide();
    else if (h === '/gamma') gamma();
    else if (h === '/pals') palsPage();
    else if (h === '/renal') renalPage();
    else if (h === '/ix') ixPage('ix');
    else if (h === '/ix/preg') ixPage('preg');
    else if (h === '/ix/kid') ixPage('kid');
    else if (h === '/ix/lact') ixPage('lact');
    else if (h === '/inf') infPage();
    else if (h === '/tsukai') tsukaiPage();
    else if ((m = h.match(/^\/tsukai\/(.+)$/))) tsukaiPage(decodeURIComponent(m[1]));
    else if (h === '/afx') { spSel = ''; spHi = ''; spectrum(true); }
    else if ((m = h.match(/^\/c\/([^/]+)(?:\/(.+))?$/))) return cat(decodeURIComponent(m[1]), m[2] && decodeURIComponent(m[2]));
    else if ((m = h.match(/^\/d\/(.+)$/))) detail(decodeURIComponent(m[1]));
    else if (h === '/kids') kidSets();
    else if (h === '/kids/all') kids();
    else if (h === '/fav') fav();
    else if (h === '/tabs') tabsPage();
    else if (h === '/sw') swPage('');
    else if ((m = h.match(/^\/sw\/(.+)$/))) swPage(decodeURIComponent(m[1]));
    else if (h.charAt(0) !== '/') return;
    else home();
    window.scrollTo(0, 0);
  }

  /* 検索欄 */
  var timer = 0;
  /* 検索中は #/s/語 に置く。ほかのリンクはふつうに開き、「戻る」で検索結果に戻れる */
  var isS = function () { return location.hash.indexOf('#/s/') === 0; };
  function goSearch() {
    var t = q.value.trim();
    if (t) {
      var u = '#/s/' + encodeURIComponent(t);
      if (isS()) history.replaceState(history.state, '', u); else history.pushState({ from: location.hash || '#/' }, '', u);
      if (DB) results(t);
    } else if (isS()) { history.replaceState(null, '', (history.state && history.state.from) || '#/'); route(); }
  }
  q.addEventListener('input', function () {
    qx.hidden = !q.value;
    clearTimeout(timer);
    timer = setTimeout(goSearch, 120);
  });
  q.addEventListener('keydown', function (e) { if (e.key === 'Enter') q.blur(); });
  qx.addEventListener('click', function () { clearTimeout(timer); q.value = ''; qx.hidden = true; goSearch(); q.focus(); });
  window.addEventListener('hashchange', function () {
    clearTimeout(timer);
    if (/^(#\/|$)/.test(location.hash) && !isS() && location.hash.indexOf('#/d/') !== 0) { q.value = ''; qx.hidden = true; }
    S.wt = ''; S.renal = {}; route();
  });
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) { clearPatient(); route(); }
  });
  document.querySelectorAll('.tabs a, .brand').forEach(function (a) {
    a.addEventListener('click', function () {
      if (!q.value) return;
      q.value = ''; qx.hidden = true;
      if (a.getAttribute('href') === location.hash || (a.getAttribute('href') === '#/' && !location.hash)) route();
    });
  });

  fetch('data/switch.json').then(function (r) { return r.json(); }).then(function (j) { SW = j; j.groups.forEach(function (g) { g.items.forEach(function (it, i) { (SWBY[it[1]] = SWBY[it[1]] || []).push([g, i]); }); }); if (DB) route(); }).catch(function () {});
  fetch('data/combo.json').then(function (r) { return r.json(); }).then(function (j) { CB = j; j.list.forEach(function (c) { CBBY[c.n] = c; c.v.forEach(function (v) { v[1].forEach(function (x) { (CBIN[x[0]] = CBIN[x[0]] || []).indexOf(c) < 0 && CBIN[x[0]].push(c); }); }); }); if (DB) route(); }).catch(function () {});
  fetch('data/infect.json').then(function (r) { return r.json(); }).then(function (j) { INF = j; if (DB) route(); }).catch(function () {});
  fetch('data/tsukai.json').then(function (r) { return r.json(); }).then(function (j) { TK = j; if (DB) route(); }).catch(function () {});
  fetch('data/kampo.json').then(function (r) { return r.json(); }).then(function (j) { KP = j; j.groups.forEach(function (g) { g[1].forEach(function (sy) { sy[1].forEach(function (x) { (KPBY[x[0]] = KPBY[x[0]] || []).push([sy[0], x[1]]); }); }); }); if (DB) route(); }).catch(function () {});
  var SP = null, SPBY = {};
  fetch('data/spectrum.json').then(function (r) { return r.json(); }).then(function (j) { SP = j; j.rows.forEach(function (r) { SPBY[r[0]] = r; }); if (j.fungi) j.fungi.rows.forEach(function (r) { r.f = 1; SPBY[r[0]] = r; }); if (DB) route(); }).catch(function () {});
  fetch('data/drugs.json').then(function (r) { return r.json(); }).then(function (j) {
    DB = j; CATS = j.cats; CATS.forEach(function (c) { CATBY[c.id] = c; });
    j.drugs.forEach(function (d) { BYID[d.id] = d; prep(d); });
    var cn = $('cnt'); if (cn) cn.textContent = j.drugs.length.toLocaleString() + '剤';
    route();
  }).catch(function () { view.innerHTML = '<p class="empty">読みこめませんでした。通信を確かめて、もう一度開いてください。</p>'; });

  try { if (window.Koubou) window.Koubou.track('kusuri'); } catch (e) {}
  function netMark() { var el = document.querySelector('.offline'); if (navigator.onLine) { if (el) el.remove(); } else if (!el) { el = document.createElement('div'); el.className = 'offline'; el.textContent = 'オフラインで表示中'; document.body.appendChild(el); } }
  window.addEventListener('online', netMark); window.addEventListener('offline', netMark); netMark();
  var INSTALL = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); INSTALL = e; offState(); });
  function offState() {
    var el = $('offst'); if (!el) return;
    if (!('serviceWorker' in navigator) || !window.caches) { el.textContent = ''; return; }
    caches.keys().then(function (ks) {
      var k = ks.filter(function (x) { return /^kusuri-v/.test(x); })[0];
      return k ? caches.open(k).then(function (c) { return c.match('data/drugs.json'); }) : null;
    }).then(function (hit) {
      el = $('offst'); if (!el) return;
      el.innerHTML = (hit ? '<span class="ok">✓ オフラインでも使えます</span>' : '<span>オフラインの準備中…</span>') + '<a class="dl" href="offline/kusuri-offline.html" download>ファイル版を保存</a>' +
        (INSTALL ? '<button type="button" id="inst">ホーム画面に追加</button>' : '');
      var b = $('inst'); if (b) b.addEventListener('click', function () { INSTALL.prompt(); INSTALL.userChoice.then(function () { INSTALL = null; offState(); }); });
      if (!hit) setTimeout(offState, 2500);
    });
  }
  /* 入力のクリア */
  function fire(el) { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }
  function addClears() {
    view.querySelectorAll('.in input[type="number"]:not([data-x])').forEach(function (el) {
      el.setAttribute('data-x', '1');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'xclr'; b.setAttribute('aria-label', '消す'); b.textContent = '×';
      var sync = function () { b.hidden = el.value === ''; };
      b.addEventListener('click', function (e) { e.preventDefault(); el.value = ''; fire(el); sync(); el.focus(); });
      el.addEventListener('input', sync); sync();
      el.parentNode.appendChild(b);
    });
    view.querySelectorAll('.tcard, .rin, .kidtop, .swbox').forEach(function (box) {
      if (box.querySelector(':scope > .xall') || box.querySelectorAll('.in input[type="number"]').length < 2) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'xall'; b.textContent = 'すべてクリア';
      b.addEventListener('click', function () { box.querySelectorAll('.in input[type="number"]').forEach(function (el) { if (el.value !== '') { el.value = ''; fire(el); } }); box.querySelectorAll('.xclr').forEach(function (x) { x.hidden = true; }); });
      box.insertBefore(b, box.firstChild);
    });
  }
  new MutationObserver(function () { addClears(); }).observe(view, { childList: true, subtree: true });
  if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').then(function () { return navigator.serviceWorker.ready; }).then(offState).catch(function () {}); });

  document.addEventListener('wheel', function (e) {
    var el = e.target.closest && e.target.closest('.scroller,.kana');
    if (!el || el.scrollWidth <= el.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    var max = el.scrollWidth - el.clientWidth;
    if ((e.deltaY < 0 && el.scrollLeft <= 0) || (e.deltaY > 0 && el.scrollLeft >= max - 1)) return;
    el.scrollLeft += e.deltaY; e.preventDefault();
  }, { passive: false });
})();
