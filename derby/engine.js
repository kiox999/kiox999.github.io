/* 昼休みダービー：レースの中身（出走表・レース・オッズ・払戻）
   ブラウザでは window.DerbyEngine、node では module.exports */
(function (root) {
  'use strict';

  /* ---------- 乱数（同じ日・同じレースなら必ず同じ結果） ---------- */
  function hash(str) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function pick(r, arr) { return arr[Math.floor(r() * arr.length)]; }
  function shuffle(r, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* ---------- 出走する人たち ----------
     base: 速さ / stam: どこまでバテないか（0〜1、ゴールまでの割合）
     ev: その人に起きやすい事件（1レース1回まで）。脚質・好物・格は下の EXTRA */
  var ROSTER = [
    { id: 'ken', name: '研修医', sub: '1年目', base: 4.90, stam: 0.60, stairs: true,
      ev: { p: 0.10, k: 'back', d: 1.4, txt: 'PHSが鳴って病棟へUターン' },
      notes: ['若さだけで走る', 'PHS 2台持ち', '昼は何でもいい派'] },
    { id: 'ns', name: '病棟ナース', sub: '日勤', base: 4.97, stam: 0.85,
      ev: { p: 0.09, k: 'stop', d: 1.6, txt: 'ナースコールで足止め' },
      notes: ['回診が早く終わった', '廊下の走り方を知り尽くす', '唐揚げは譲れない'] },
    { id: 'geka', name: '外科医', sub: '', base: 4.68, stam: 0.80, lateStart: 0.30, immuneRound: true,
      notes: ['午前のオペ次第', '回診の列に慣れている', '出だしさえ決まれば'] },
    { id: 'yaku', name: '薬剤師', sub: '', base: 4.81, stam: 0.88,
      ev: { p: 0.06, k: 'stop', d: 1.2, txt: '疑義照会の電話がかかる' },
      notes: ['手堅く走る', '最短経路を計算ずみ', '安定感はピカイチ'] },
    { id: 'kensa', name: '検査技師', sub: '', base: 4.80, stam: 0.90,
      ev: { p: 0.06, k: 'stop', d: 1.2, txt: '至急の検体が届く' },
      notes: ['淡々と走る', '数字には強い', '持久力あり'] },
    { id: 'jimu', name: '医事課', sub: '', base: 4.60, stam: 0.92,
      notes: ['昼のチャイムで本気を出す', '定時の鬼', '最後に伸びる'] },
    { id: 'rad', name: '放射線技師', sub: '', base: 4.86, stam: 0.84,
      ev: { p: 0.07, k: 'stop', d: 1.5, txt: 'ポータブル撮影を頼まれる' },
      notes: ['鉛エプロンを脱いで身軽', '撮影がなければ速い', '病棟の地図に詳しい'] },
    { id: 'pt', name: '理学療法士', sub: '', base: 4.64, stam: 0.97, stairs: true,
      notes: ['階段を使う健脚', 'スロースターター', '最後まで脚が残る'] },
    { id: 'shicho', name: '看護師長', sub: '', base: 4.62, stam: 0.90, shicho: true,
      notes: ['すれ違う人を呼び止める', '貫禄の走り', '食堂のおばちゃんと仲良し'] },
    { id: 'naika', name: '内科医', sub: '', base: 5.23, stam: 0.55, fixedCond: { t: '当直明け', m: 0.98 },
      ev: { p: 0.12, k: 'stop', d: 2.2, txt: '歩きながら一瞬寝落ち' },
      notes: ['寝ていなければ最速', '目がうつろ', 'カフェインで駆動'] },
    { id: 'me', name: '臨床工学技士', sub: '', base: 4.81, stam: 0.86,
      ev: { p: 0.07, k: 'stop', d: 1.4, txt: 'ポンプのアラーム対応' },
      notes: ['機械のようにぶれない', 'アラームが鳴らなければ', '持ち物は多め'] },
    { id: 'eiyo', name: '栄養士', sub: '', base: 4.53, stam: 0.90,
      ev: { p: 0.45, k: 'boost', d: 2.0, txt: '厨房の裏口から近道', after: 0.70 },
      notes: ['今日の献立を知っている', '食堂までの近道あり', '終盤に化ける'] }
  ];
  var SPECIAL = [
    { id: 'incho', name: '院長', sub: '', base: 4.39, stam: 0.92,
      ev: { p: 0.35, k: 'boost', d: 3.0, txt: '全員が道を譲った', after: 0.30 },
      notes: ['重賞にだけ現れる', '道を譲られがち', '特上を狙う'] },
    { id: 'kyoju', name: '教授', sub: '', base: 4.40, stam: 0.86, immuneRound: true, kyoju: true,
      notes: ['回診の列ごと移動する', '重賞にだけ現れる', '取り巻きが多い'] }
  ];
  var ALL = ROSTER.concat(SPECIAL);

  /* 脚質：レースのどこで速いか（ゴールまでの割合 → 速さの倍率） */
  var STYLES = {
    nige:   { name: '逃げ', pts: [[0, 1.10], [0.4, 1.04], [0.7, 0.97], [1, 0.90]] },
    senko:  { name: '先行', pts: [[0, 1.05], [0.5, 1.01], [0.8, 0.99], [1, 0.96]] },
    sashi:  { name: '差し', pts: [[0, 0.96], [0.5, 0.99], [0.75, 1.05], [1, 1.07]] },
    oikomi: { name: '追込', pts: [[0, 0.92], [0.6, 0.97], [0.8, 1.10], [1, 1.14]] }
  };
  function styleMult(st, x) {
    var p = STYLES[st].pts;
    for (var k = 1; k < p.length; k++) {
      if (x <= p[k][0]) { var a = p[k - 1], b = p[k]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }
    }
    return p[p.length - 1][1];
  }
  /* 脚質・好物・格（強い／ふつう／穴） */
  var EXTRA = {
    ken:    { style: 'nige',   fav: ['味噌ラーメン', 'カツカレー'], tier: 'weak' },
    ns:     { style: 'senko',  fav: ['唐揚げ定食', 'オムライス'], tier: 'strong' },
    geka:   { style: 'senko',  fav: ['カツカレー', 'ステーキ丼'], tier: 'strong' },
    yaku:   { style: 'senko',  fav: ['天ぷらうどん', '親子丼'], tier: 'mid' },
    kensa:  { style: 'sashi',  fav: ['ハンバーグ定食', '日替わり丼'], tier: 'mid' },
    jimu:   { style: 'oikomi', fav: ['日替わり丼', '生姜焼き定食'], tier: 'weak' },
    rad:    { style: 'senko',  fav: ['チキン南蛮定食', '味噌ラーメン'], tier: 'mid' },
    pt:     { style: 'oikomi', fav: ['生姜焼き定食', '親子丼'], tier: 'mid' },
    shicho: { style: 'sashi',  fav: ['唐揚げ定食', '天ぷらうどん', '限定プリン'], tier: 'strong' },
    naika:  { style: 'nige',   fav: ['カツカレー', 'ハンバーグ定食'], tier: 'weak' },
    me:     { style: 'sashi',  fav: ['オムライス', 'チキン南蛮定食'], tier: 'mid' },
    eiyo:   { style: 'oikomi', fav: ['日替わり丼', '親子丼', 'うなぎ弁当'], tier: 'mid' },
    incho:  { style: 'senko',  fav: ['特上寿司', '特製カシスオレンジ'], tier: 'mid' },
    kyoju:  { style: 'sashi',  fav: ['うなぎ弁当', '牛タン定食'], tier: 'mid' }
  };
  ALL.forEach(function (c) { var e = EXTRA[c.id]; c.style = e.style; c.fav = e.fav; c.tier = e.tier; });
  var CONDS = [
    { t: '絶好調', m: 1.045, w: 1 }, { t: '好調', m: 1.02, w: 2 }, { t: '普通', m: 1, w: 3 },
    { t: 'お疲れ', m: 0.98, w: 2 }, { t: '夜勤明け', m: 0.955, w: 1 }
  ];
  var MENUS = ['唐揚げ定食', 'カツカレー', '日替わり丼', '味噌ラーメン', 'オムライス', '生姜焼き定食', '天ぷらうどん', 'ハンバーグ定食', '親子丼', 'チキン南蛮定食'];
  var SUFFIX = ['賞', '特別', 'ステークス', 'カップ', 'ハンデ'];
  var GRADED = [['G1', 'うなぎ弁当記念', 'うなぎ弁当'], ['G1', '特上寿司ステークス', '特上寿司'], ['G2', '牛タン定食杯', '牛タン定食'],
    ['G3', '限定プリン賞', '限定プリン'], ['G2', 'ステーキ丼カップ', 'ステーキ丼'], ['G1', 'カシオレ記念', '特製カシスオレンジ']];
  var GATE_COLORS = ['#ffffff', '#1d1d1f', '#e33b2e', '#2f6fdd', '#f2c400', '#22a05a', '#f28a1e', '#f07fb0'];
  var GATE_INK = ['#1d1d1f', '#ffffff', '#ffffff', '#ffffff', '#1d1d1f', '#ffffff', '#1d1d1f', '#1d1d1f'];

  var L = 100, DT = 0.1, MAXT = 90;
  var ZONES = { station: 0.25, elevator: 0.5, bridge: 0.75 };

  /* ---------- その日のレースを組む ---------- */
  function makeRace(date, no) {
    var seed = hash(date + '#' + no);
    var r = rng(seed);
    var graded = no === 3 && hash(date + '#G') % 3 === 0;
    var size = graded ? 8 : 6;
    var pool = shuffle(r, ROSTER);
    var ids = pool.slice(0, size).map(function (c) { return c.id; });
    if (graded && r() < 0.75) ids[size - 1] = pick(r, SPECIAL).id;
    ids = shuffle(r, ids);
    var runners = ids.map(function (id, gate) {
      var c = ALL.filter(function (x) { return x.id === id; })[0];
      var cond;
      if (c.fixedCond) cond = c.fixedCond;
      else {
        var tot = 0, k, x = r() * 9;
        for (k = 0; k < CONDS.length; k++) { tot += CONDS[k].w; if (x < tot) break; }
        cond = CONDS[Math.min(k, CONDS.length - 1)];
      }
      return { id: c.id, name: c.name, sub: c.sub, gate: gate + 1, cond: cond.t, m: cond.m,
        style: STYLES[c.style].name, tier: c.tier, favs: c.fav,
        note: pick(r, c.notes), color: GATE_COLORS[gate], ink: GATE_INK[gate] };
    });
    var title, menu, grade = '';
    if (graded) { var g = pick(r, GRADED); grade = g[0]; title = g[1]; menu = g[2]; }
    else { menu = shuffle(rng(hash(date + '#M')), MENUS)[no - 1]; title = menu + pick(r, SUFFIX); }
    runners.forEach(function (x) { x.fav = x.favs.indexOf(menu) >= 0; if (x.fav) x.m *= 1.04; });
    return { date: date, no: no, seed: seed, graded: graded, grade: grade, title: title, menu: menu,
      runners: runners, cap: graded ? 200 : 100 };
  }

  /* ---------- レース1回ぶん ---------- */
  function simulate(race, seed, record) {
    var r = rng(seed);
    var n = race.runners.length;
    var C = race.runners.map(function (x) { return ALL.filter(function (c) { return c.id === x.id; })[0]; });
    var pos = new Float64Array(n), fin = new Float64Array(n), noise = new Float64Array(n);
    var surgeT = new Float64Array(n), stopT = new Float64Array(n), slowT = new Float64Array(n), slowM = new Float64Array(n), boostT = new Float64Array(n), backT = new Float64Array(n);
    var used = new Uint8Array(n), passedE = new Uint8Array(n), passedS = new Uint8Array(n);
    var hasShicho = -1, hasKyoju = -1;
    for (var i = 0; i < n; i++) {
      fin[i] = -1; slowM[i] = 1;
      if (C[i].shicho) hasShicho = i;
      if (C[i].kyoju) hasKyoju = i;
    }
    var events = [], frames = record ? [] : null;
    function ev(t, i, txt, q) { if (record) events.push({ t: t, i: i, txt: txt, q: q ? 1 : 0 }); }
    /* 出遅れ */
    for (i = 0; i < n; i++) {
      if (C[i].lateStart && r() < C[i].lateStart) { stopT[i] = 1.6 + r(); ev(0.2, i, 'オペが長引いて出遅れ'); }
    }
    /* 教授回診はレース中に1回起きるかどうか */
    var roundAt = r() < (hasKyoju >= 0 ? 0.65 : 0.28) ? 6 + r() * 9 : -1, roundDone = false;
    var t = 0, done = 0;
    while (done < n && t < MAXT) {
      t += DT;
      if (!roundDone && roundAt > 0 && t >= roundAt) {
        roundDone = true;
        var hit = false;
        for (i = 0; i < n; i++) {
          if (fin[i] < 0 && !C[i].immuneRound && pos[i] > L * 0.2 && pos[i] < L * 0.8) { slowT[i] = 2.2; slowM[i] = 0.35; hit = true; }
        }
        if (hit) ev(t, hasKyoju >= 0 ? hasKyoju : -1, '教授回診の列が廊下をふさぐ');
      }
      for (i = 0; i < n; i++) {
        if (fin[i] >= 0) continue;
        var c = C[i], x = pos[i] / L;
        noise[i] = noise[i] * 0.985 + (r() - 0.5) * 0.05;
        if (noise[i] > 0.11) noise[i] = 0.11; else if (noise[i] < -0.11) noise[i] = -0.11;
        /* 急に伸びる（脚を溜めていた人ほど終盤に起きやすい） */
        if (surgeT[i] <= 0 && stopT[i] <= 0 && x > 0.15 && x < 0.95 && r() < (x > 0.6 && (c.style === 'sashi' || c.style === 'oikomi') ? 0.09 : 0.04) * DT) {
          surgeT[i] = 1.2 + r() * 0.9; ev(t, i, x > 0.7 ? '外から一気に伸びてきた' : 'ぐっと加速', true);
        }
        /* 本人の事件（1レース1回まで） */
        if (c.ev && !used[i] && x > (c.ev.after || 0.08) && x < 0.93 && r() < c.ev.p * DT) {
          used[i] = 1;
          if (c.ev.k === 'stop') stopT[i] = Math.max(stopT[i], c.ev.d);
          else if (c.ev.k === 'back') backT[i] = c.ev.d;
          else if (c.ev.k === 'boost') boostT[i] = c.ev.d;
          ev(t, i, c.ev.txt);
        }
        /* エレベーター */
        if (!passedE[i] && x >= ZONES.elevator) {
          passedE[i] = 1;
          if (!c.stairs && r() < 0.33) { var w = 0.6 + r() * 1.6; stopT[i] = Math.max(stopT[i], w); ev(t, i, w > 1.6 ? 'エレベーターが全階に止まる' : 'エレベーター待ち'); }
        }
        /* 看護師長に呼び止められる */
        if (hasShicho >= 0 && hasShicho !== i && !passedS[i] && x >= ZONES.station) {
          passedS[i] = 1;
          if (r() < 0.16) { stopT[i] = Math.max(stopT[i], 1.2); ev(t, i, '看護師長に呼び止められる'); }
        }
        var v;
        if (stopT[i] > 0) { stopT[i] -= DT; v = 0; }
        else if (backT[i] > 0) { backT[i] -= DT; v = -2.2; }
        else {
          v = c.base * race.runners[i].m * styleMult(c.style, x) * (1 + noise[i]);
          if (x > c.stam) v *= 1 - (x - c.stam) * 0.25;
          if (surgeT[i] > 0) { surgeT[i] -= DT; v *= 1.17; }
          if (slowT[i] > 0) { slowT[i] -= DT; v *= slowM[i]; }
          if (boostT[i] > 0) { boostT[i] -= DT; v *= 1.4; }
        }
        var np = pos[i] + v * DT;
        if (np < 0) np = 0;
        if (np >= L) { fin[i] = t - (np - L) / Math.max(v, 0.01); np = L; done++; }
        pos[i] = np;
      }
      if (record) frames.push(Array.prototype.slice.call(pos));
    }
    for (i = 0; i < n; i++) if (fin[i] < 0) fin[i] = MAXT + (L - pos[i]);
    var order = [];
    for (i = 0; i < n; i++) order.push(i);
    order.sort(function (a, b) { return fin[a] - fin[b]; });
    return { order: order, times: Array.prototype.slice.call(fin), frames: frames, events: events, dt: DT };
  }

  /* ---------- 賭け方 ---------- */
  var TYPES = [
    { id: 'tan', name: '単勝', n: 1, ordered: true, help: '1着を当てる' },
    { id: 'umatan', name: '2連単', n: 2, ordered: true, help: '1着・2着を順番どおりに' },
    { id: 'umaren', name: '2連複', n: 2, ordered: false, help: '1着・2着の2人を順不同で' },
    { id: 'wide', name: 'ワイド', n: 2, ordered: false, help: '2人とも3着以内に入る' },
    { id: 'trio', name: '3連複', n: 3, ordered: false, help: '1〜3着の3人を順不同で' },
    { id: 'trif', name: '3連単', n: 3, ordered: true, help: '1〜3着を順番どおりに' }
  ];
  function key(type, sel) {
    var t = TYPES.filter(function (x) { return x.id === type; })[0];
    var s = sel.slice(0, t.n);
    if (!t.ordered) s = s.slice().sort(function (a, b) { return a - b; });
    return type + ':' + s.join('-');
  }
  /* その着順で当たりになる買い目のキー一覧 */
  function winningKeys(order) {
    var o = order, ks = [];
    ks.push(key('tan', [o[0]]));
    ks.push(key('umatan', [o[0], o[1]]));
    ks.push(key('umaren', [o[0], o[1]]));
    ks.push(key('wide', [o[0], o[1]]), key('wide', [o[0], o[2]]), key('wide', [o[1], o[2]]));
    ks.push(key('trio', [o[0], o[1], o[2]]));
    ks.push(key('trif', [o[0], o[1], o[2]]));
    return ks;
  }

  /* ---------- オッズ（たくさんレースを走らせて確率を出す） ---------- */
  var TAKE = 0.80; // 払い戻し率
  function computeOdds(race, sims) {
    sims = sims || 5000;
    var counts = Object.create(null);
    for (var k = 0; k < sims; k++) {
      var res = simulate(race, hash(race.seed + ':' + k), false);
      var ks = winningKeys(res.order);
      for (var j = 0; j < ks.length; j++) counts[ks[j]] = (counts[ks[j]] || 0) + 1;
    }
    return { counts: counts, sims: sims };
  }
  function oddsOf(oddsData, k) {
    var cap = k.indexOf('tan:') === 0 ? 999.9 : 9999.9;
    var c = oddsData.counts[k] || 0;
    var p = (c + 0.3) / oddsData.sims;
    var o = Math.floor(TAKE / p * 10) / 10;
    if (o < 1.1) o = 1.1;
    if (o > cap) o = cap;
    return o;
  }

  /* 買い目を展開（多く選べばボックス） */
  function expand(type, sel) {
    var t = TYPES.filter(function (x) { return x.id === type; })[0];
    if (sel.length < t.n) return [];
    if (sel.length === t.n) return [sel.slice()];
    var out = [];
    function rec(cur, rest) {
      if (cur.length === t.n) { out.push(cur.slice()); return; }
      for (var i = 0; i < rest.length; i++) {
        var next = t.ordered ? rest.slice(0, i).concat(rest.slice(i + 1)) : rest.slice(i + 1);
        rec(cur.concat([rest[i]]), next);
      }
    }
    rec([], sel.slice().sort(function (a, b) { return a - b; }));
    return out;
  }

  var api = { STYLES: STYLES, ROSTER: ROSTER, SPECIAL: SPECIAL, TYPES: TYPES, ZONES: ZONES, L: L,
    hash: hash, rng: rng, makeRace: makeRace, simulate: simulate, computeOdds: computeOdds,
    oddsOf: oddsOf, key: key, winningKeys: winningKeys, expand: expand };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.DerbyEngine = api;
})(this);
