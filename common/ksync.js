/* カシオレ工房 Googleログインでの引き継ぎ（クラウド同期）
   保存先は Firebase（専門医への演習・国試過去問 演習と同じ senmoni-board プロジェクト）の
   users/<本人のID>/state/<doc>。本人しか読み書きできない（firestore.rules で保護）。

   使い方：
     KSync.setup({ docs: [{ id:'eigo', read:fn, write:fn, merge:fn }], onApplied: fn });
     KSync.dirty()   … 端末のデータが変わったら呼ぶ（しばらくして自動で同期）
     KSync.login() / KSync.logout() / KSync.syncNow() / KSync.status()
   merge(base, local, cloud) は「前回同期したときのデータ(base)」からの差分どうしを足し合わせる3者マージ。
   2台で別々に使っても、同期を繰り返しても二重に増えないようにするため。 */
(function () {
  'use strict';
  var CFG = {
    apiKey: 'AIzaSyBhEPdm0_FqmIuZ1QV1En_-uYxWVybhjjs',
    authDomain: 'senmoni-board.firebaseapp.com',
    projectId: 'senmoni-board',
    appId: '1:940899832203:web:8e88cf5436d2986d0adf8e',
    messagingSenderId: '940899832203'
  };
  var SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
  var UIDKEY = 'ksync-uid', LASTKEY = 'ksync-last', REDIR = 'ksync-redirect', WANT = 'koubou-want';
  var opt = { docs: [], onApplied: function () {}, onStatus: function () {} };
  var fb = null, user = null, busy = false, timer = null, loading = null, lastErr = '';

  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = src; s.async = true;
      s.onload = res; s.onerror = function () { rej(new Error('load ' + src)); };
      document.head.appendChild(s);
    });
  }
  function loadSdk() {
    if (loading) return loading;
    loading = loadScript(SDK + 'firebase-app-compat.js')
      .then(function () { return Promise.all([loadScript(SDK + 'firebase-auth-compat.js'), loadScript(SDK + 'firebase-firestore-compat.js')]); })
      .then(function () {
        var app = window.firebase.apps.length ? window.firebase.app() : window.firebase.initializeApp(CFG);
        fb = { app: app, auth: app.auth(), db: app.firestore() };
        /* 画面を移る方式でログインして戻ってきたとき、その結果を受け取る */
        if (ls(REDIR)) { ls(REDIR, null); fb.auth.getRedirectResult().catch(function (e) { lastErr = (e && (e.code || e.message)) || 'error'; tell(); }); }
        fb.auth.onAuthStateChanged(function (u) {
          /* この端末で前に使っていた人と違うアカウントなら、記録を混ぜてよいか確かめる */
          var own = ls(OWNER);
          if (u && own && own !== u.uid) {
            if (window.parent !== window) return;
            if (!confirm('前と違うGoogleアカウントです。この端末の記録を、このアカウントの記録と合わせますか？')) { user = null; ls(UIDKEY, null); fb.auth.signOut(); return; }
          }
          user = u || null;
          if (user) { ls(OWNER, user.uid); ls(UIDKEY, user.uid); if (ls(WANT)) { ls(WANT, null); ls(SHARE, '1'); } syncNow(); }
          else { ls(UIDKEY, null); ls('bsync-uid', null); }
          tell();
        });
        return fb;
      });
    return loading;
  }
  function tell() { try { opt.onStatus(status()); } catch (e) {} }
  function status() {
    return {
      share: !!ls(SHARE), ready: !!fb, user: user ? { email: user.email || '', name: user.displayName || '' } : null,
      busy: busy, last: +(ls(LASTKEY) || 0), error: lastErr, remembered: !!ls(UIDKEY)
    };
  }
  function ref(id) { return fb.db.collection('users').doc(user.uid).collection('state').doc(id); }

  function syncNow() {
    if (!fb || !user || busy) return Promise.resolve(false);
    busy = true; lastErr = ''; tell();
    var changed = false;
    var uid = user.uid;
    return heldFams().then(function (held) { return Promise.all(opt.docs.map(function (d) {
      var r = ref(d.id), bk = 'ksync-base-' + uid + '-' + d.id, local, merged;
      /* 2台が同時に書いても片方が消えないよう、読む・合わせる・書くをひとまとまりにする */
      return fb.db.runTransaction(function (tx) {
        return tx.get(r).then(function (snap) {
          var cloud = null;
          if (snap.exists) { try { cloud = JSON.parse(snap.data().json); } catch (e) { cloud = null; } }
          if (d.seen) d.seen(cloud);
          local = d.read();
          var base = null; try { base = JSON.parse(ls(bk) || 'null'); } catch (e) {}
          merged = cloud ? d.merge(base, local, cloud) : local;
          if (cloud && JSON.stringify(merged) === JSON.stringify(cloud)) return;
          tx.set(r, { json: JSON.stringify(merged), updatedAt: window.firebase.firestore.FieldValue.serverTimestamp(), v: 1 });
        });
      }).then(function () {
        /* 通信のあいだに手もとが進んでいたら、その分も足して書く */
        var now = d.read(), target = JSON.stringify(now) === JSON.stringify(local) ? merged : d.merge(local, now, merged);
        if (JSON.stringify(target) !== JSON.stringify(now) && d.write(target, held) !== false) changed = true;
        ls(bk, JSON.stringify(d.base ? d.base(merged, held) : merged));
      });
    })); }).then(seedOwn).then(function (seeded) {
      if (seeded) changed = true;
      busy = false; ls(LASTKEY, String(Date.now())); tell();
      if (changed) { try { opt.onApplied(); } catch (e) {} }
      return true;
    }).catch(function (e) {
      busy = false; lastErr = (e && (e.code || e.message)) || 'error'; tell();
      return false;
    });
  }
  /* ---------- 自分の保存場所を持つアプリ（専門医・国試・医療英語） ----------
     まだ一度も使っていない端末では、工房トップでログインした時点で記録を入れておく。
     少しでも記録があるアプリには触らず、アプリを開いたときの同期に任せる。
     docs：クラウドの名前 → 端末のキー。base：前回同期した分の控え（それぞれのアプリと同じ形で書く） */
  var OWN = [
    { id: 'senmoni', pre: 'bsync-', docs: { global: 'board-global-v1', naika: 'board-naika-v1', shouni: 'board-shouni-v1', kyukyu: 'board-kyukyu-v1' }, g: 'global' },
    { id: 'kokushi', pre: 'ksync-', docs: { kokushi_global: 'kokushi-global-v1', kokushi: 'kokushi-kokushi-v1' }, g: 'kokushi_global' },
    { id: 'eigo', docs: { eigo: 'iryoeigo-v2' } }
  ];
  var none = {};
  function unused(a) {
    return Object.keys(a.docs).every(function (d) { return ls(a.docs[d]) === null; }) && (a.id !== 'eigo' || ls('iryoeigo-global-v1') === null);
  }
  function putOwn(a, got, uid) {
    if (a.id === 'eigo') {
      if (!isObj(got.eigo.s)) return false;
      ls('ksync-base-' + uid + '-eigo', JSON.stringify(got.eigo));
      ls('iryoeigo-global-v1', JSON.stringify(got.eigo.g || {}));
      ls('iryoeigo-v2', JSON.stringify(got.eigo.s));
      return true;
    }
    var g = got[a.g] || {};
    Object.keys(got).forEach(function (d) {
      ls(a.pre + 'base-' + uid + '-' + d, JSON.stringify(got[d]));
      var o = {}, k; for (k in got[d]) o[k] = got[d][k];
      if (d !== a.g) ['xp', 'xpTotal'].forEach(function (x) { if (g[x] !== undefined) o[x] = g[x]; });
      ls(a.docs[d], JSON.stringify(o));
    });
    ls(a.pre + 'owner', uid); ls(a.pre + 'uid', uid); ls(a.pre + 'last', String(Date.now()));
    return true;
  }
  /* アプリを開いているあいだは入れない（開いている画面の空の記録で上書きされないため） */
  function seedOwn() {
    if (!opt.seed || !ls(SHARE) || !(navigator.locks && navigator.locks.request)) return Promise.resolve(false);
    var uid = user.uid;
    return Promise.all(OWN.map(function (a) {
      if (none[uid + a.id] || !unused(a)) return false;
      return Promise.all(Object.keys(a.docs).map(function (d) {
        return ref(d).get().then(function (s) { var v = s.exists ? parse(s.data().json) : null; return [d, isObj(v) ? v : null]; });
      })).then(function (r) {
        var got = {}; r.forEach(function (x) { if (x[1]) got[x[0]] = x[1]; });
        if (!Object.keys(got).length) { none[uid + a.id] = 1; return false; }
        return navigator.locks.request('koubou-open-' + a.id, { ifAvailable: true }, function (lock) {
          return !!lock && !!user && user.uid === uid && unused(a) && putOwn(a, got, uid);
        });
      }).catch(function () { return false; });
    })).then(function (r) { return r.some(Boolean); });
  }
  function dirty() {
    if (!user) return;
    clearTimeout(timer);
    timer = setTimeout(syncNow, 15000);
  }
  /* ポップアップはボタンを押したその場で開かないとブラウザに止められるので、ログインの部品は先に読み込んでおく */
  function prepare() { return loadSdk().then(function () { tell(); }).catch(function () {}); }
  function login() {
    ls(WANT, '1');
    function go() {
      var p = new window.firebase.auth.GoogleAuthProvider();
      p.setCustomParameters({ prompt: 'select_account' });
      return fb.auth.signInWithPopup(p).catch(function (e) {
        if (e && /popup-blocked|operation-not-supported/.test(e.code || '')) { ls(REDIR, '1'); return fb.auth.signInWithRedirect(p); }
        if (e && /popup-closed|cancelled-popup/.test(e.code || '')) { ls(WANT, null); return; }
        throw e;
      }).catch(function (e) { lastErr = (e && (e.code || e.message)) || 'error'; tell(); });
    }
    if (fb) return go();
    return loadSdk().then(go).catch(function (e) { lastErr = (e && (e.code || e.message)) || 'error'; tell(); });
  }
  function logout() {
    if (!fb) return Promise.resolve();
    return fb.auth.signOut().then(function () { ls(UIDKEY, null); tell(); });
  }
  function setup(o) {
    for (var k in o) opt[k] = o[k];
    /* 前にログインしていた端末だけ、開いたときにSDKを読み込んで同期する */
    if (ls(UIDKEY) || ls('bsync-uid') || ls(REDIR)) loadSdk().catch(function () {});
    document.addEventListener('visibilitychange', function () { if (document.hidden && user) { clearTimeout(timer); syncNow(); } });
    window.addEventListener('online', function () { if (user) syncNow(); });
    tell();
  }

  /* ---------- 全アプリの記録（工房の全部のアプリを1回のログインで引き継ぐ） ----------
     カシスと同じ users/<uid>/state/koubou の中の apps に { localStorageのキー: 文字列 } で入れる。
     専門医・国試・医療英語は自分の保存場所を持っているので、ここには入れない（上の OWN）。
     FAMS：nodel＝消えた記録を「消した」とみなさない（かなつなぎ・道場は自分の同期でも書き換わるため） */
  var SHARE = 'koubou-share', OWNER = 'koubou-owner', SYNCAT = 'koubou-sync-at';
  var FAMS = [
    { id: 'home', re: /^koubou-order$/ },
    { id: 'kusuri', re: /^kusuri-v1$/, local: ['wt', 'age', 'renal', 'ix'], sets: ['fav', 'recent', 'adopt'], cap: { recent: 30 } },
    { id: 'news', re: /^koubou-news-v1$/, local: ['tab', 'banner'], sets: ['saved'] },
    { id: 'fnah', re: /^tc_v3$/ },
    { id: 'fuda', re: /^fuda-v1$/ },
    { id: 'kogi', re: /^(kogi-fav|kogi-fav-groups|shorei-done|shorei:.+)$/, nodel: /^shorei/ },
    { id: 'kanatsunagi', re: /^kt_(bank|cpu|daily|hist|quest|seen|settings|nick)$/, nodel: /./, allSets: /^kt_hist$/ },
    { id: 'iryou-kiki-dojo-', re: /^(kikidojo:(?!instCode$|sound$|vol$|dev$|__)|vdojo-(?!snd$|hh$|ch$)|rmdScen$|rmdStats$)/, nodel: /./ }
  ];
  function famOf(k) { for (var i = 0; i < FAMS.length; i++) if (FAMS[i].re.test(k)) return FAMS[i]; return null; }
  function parse(v) { if (v === undefined) return undefined; try { return JSON.parse(v); } catch (e) { return v; } }
  function isObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  function canon(v) {
    if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
    if (isObj(v)) return '{' + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ':' + canon(v[k]); }).join(',') + '}';
    return JSON.stringify(v) || 'null';
  }
  function same(a, b) { return a === b || (a !== undefined && b !== undefined && canon(a) === canon(b)); }
  function empty(v) { return v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length) || (isObj(v) && !Object.keys(v).length); }
  /* 並びに意味のない一覧：片方で足した分は足し、片方で消した分は消す */
  function setMerge(b, l, c) {
    var B = {}, C = {}, L = {}; (b || []).forEach(function (x) { B[canon(x)] = 1; }); c.forEach(function (x) { C[canon(x)] = 1; });
    var out = l.filter(function (x) { var k = canon(x); L[k] = 1; return !(B[k] && !C[k]); });
    c.forEach(function (x) { var k = canon(x); if (!L[k] && !B[k]) { L[k] = 1; out.push(x); } });
    return out;
  }
  function m3(b, l, c, path, fam, key) {
    if (same(l, c)) return c;
    if (b !== undefined) { if (same(l, b)) return c; if (same(c, b)) return l; }
    if (l === undefined) return c; if (c === undefined) return l;
    if (isObj(l) && isObj(c)) {
      var o = {}, ks = {}, bb = isObj(b) ? b : {}; Object.keys(c).concat(Object.keys(l)).forEach(function (k) { ks[k] = 1; });
      Object.keys(ks).forEach(function (k) { var v = m3(bb[k], l[k], c[k], path.concat(k), fam, key); if (v !== undefined) o[k] = v; });
      return o;
    }
    if (Array.isArray(l) && Array.isArray(c)) {
      var name = path[path.length - 1];
      if (key === 'kogi-fav' || (fam.sets && path.length === 1 && fam.sets.indexOf(name) >= 0) || (fam.allSets && fam.allSets.test(key))) {
        var a = setMerge(Array.isArray(b) ? b : [], l, c);
        if (key === 'kogi-fav') a.sort(function (x, y) { return num(y && y.at) - num(x && x.at); });
        return fam.cap && fam.cap[name] ? a.slice(0, fam.cap[name]) : a;
      }
    }
    if (empty(l)) return b === undefined ? c : l;
    if (empty(c)) return l;
    if (key === 'tc_v3' && path[0] === 'best') return 'SABC'.indexOf(l) <= 'SABC'.indexOf(c) ? l : c;
    if (typeof l === 'number' && typeof c === 'number') return Math.max(l, c);
    if (typeof l === 'boolean' && typeof c === 'boolean' && fam.nodel) return l || c;
    /* 両方で変わったときは手もとを優先。はじめて合わせるときはクラウドを優先 */
    return b === undefined ? c : l;
  }
  function mergeKey(k, bs, ls_, cs) {
    var fam = famOf(k); if (!fam) return cs === undefined ? ls_ : cs;
    var nodel = fam.nodel && fam.nodel.test(k);
    if (ls_ === cs) return cs;
    if (cs === undefined) return bs === undefined || nodel || !same(parse(ls_), parse(bs)) ? ls_ : undefined;
    if (ls_ === undefined) return bs === undefined || nodel || !same(parse(cs), parse(bs)) ? cs : undefined;
    var b = parse(bs), l = parse(ls_), c = parse(cs), m;
    if (/^shorei:/.test(k)) m = bs !== undefined && same(l, b) ? c : bs !== undefined && same(c, b) ? l : (c && c.fin && !(l && l.fin)) || (bs === undefined && !(l && l.fin) && c && c.a && l && l.a && c.a.length > l.a.length) ? c : l;
    else if (k === 'kt_daily' && isObj(l) && isObj(c)) { m = {}; Object.keys(c).concat(Object.keys(l)).forEach(function (d) { m[d] = !l[d] ? c[d] : !c[d] ? l[d] : num(l[d].score) > num(c[d].score) ? l[d] : c[d]; }); }
    else if (/^kikidojo:best:|^vdojo-(?!guide$|tutorial$)/.test(k)) m = (parseFloat(l) || 0) > (parseFloat(c) || 0) ? l : c;
    else if (/^kikidojo:dan:/.test(k) && isObj(l) && isObj(c)) { m = JSON.parse(JSON.stringify(num(l.score) > num(c.score) ? l : c)); m.pass = !!(l.pass || c.pass); }
    else m = m3(b, l, c, [], fam, k);
    if (same(m, c)) return cs;
    if (same(m, l)) return ls_;
    return typeof m === 'string' && typeof l === 'string' && l === ls_ ? m : JSON.stringify(m);
  }
  function mergeApps(b, l, c) {
    b = b || {}; l = l || {}; if (!c) c = b;
    var ks = {}, o = {}; [b, l, c].forEach(function (m) { Object.keys(m).forEach(function (k) { ks[k] = 1; }); });
    Object.keys(ks).sort().forEach(function (k) { var v = mergeKey(k, b[k], l[k], c[k]); if (v !== undefined) o[k] = v; });
    return o;
  }
  /* 患者さんの数値など、端末の外に出さない項目は抜いて読む */
  function readKey(k, fam) {
    var v = ls(k); if (v === null || !fam.local) return v;
    var o = parse(v); if (!isObj(o)) return v;
    fam.local.forEach(function (f) { delete o[f]; });
    return JSON.stringify(o);
  }
  function readApps() {
    var o = {}, ks = [];
    try { for (var i = 0; i < localStorage.length; i++) ks.push(localStorage.key(i)); } catch (e) {}
    ks.sort().forEach(function (k) { var f = famOf(k); if (!f) return; var v = readKey(k, f); if (v !== null) o[k] = v; });
    return o;
  }
  /* 使っている最中のアプリ（held）には書かない。書いた分類を返す */
  function writeApps(apps, held) {
    var now = readApps(), ks = {}, done = {}, stamp = Date.now();
    Object.keys(now).concat(Object.keys(apps)).forEach(function (k) { ks[k] = 1; });
    Object.keys(ks).forEach(function (k) {
      var f = famOf(k); if (!f || held[f.id] || same(parse(now[k]), parse(apps[k]))) return;
      if (apps[k] === undefined) ls(k, null);
      else {
        var v = apps[k];
        if (f.local) { var cur = parse(ls(k) === null ? undefined : ls(k)), n = parse(v); if (isObj(cur) && isObj(n)) { f.local.forEach(function (x) { if (cur[x] !== undefined) n[x] = cur[x]; }); v = JSON.stringify(n); } }
        ls(k, v);
      }
      /* それぞれの同期が、これを新しい記録として扱えるように時刻を付ける */
      var meta = f.id === 'kanatsunagi' ? 'kt_sync_meta' : f.id === 'iryou-kiki-dojo-' ? 'kikidojo:__ts' : '';
      if (meta) { var m = parse(ls(meta) || '{}'); if (!isObj(m)) m = {}; m[k] = stamp; ls(meta, JSON.stringify(m)); }
      done[f.id] = 1;
    });
    var ids = Object.keys(done); if (ids.length) ls(SYNCAT, stamp + '|' + ids.join(','));
    return ids;
  }
  function heldFams() {
    var o = {};
    [window, window.parent].forEach(function (w) { try { if (w.Koubou && w.Koubou.usedFam) o[w.Koubou.usedFam] = 1; } catch (e) {} });
    if (!(navigator.locks && navigator.locks.query)) return Promise.resolve(o);
    return navigator.locks.query().then(function (q) {
      q.held.forEach(function (h) { if (h.name.indexOf('koubou-used-') === 0) o[h.name.slice(12)] = 1; }); return o;
    }).catch(function () { return o; });
  }

  /* ---------- マージの道具 ---------- */
  function num(v) { return typeof v === 'number' && isFinite(v) ? v : 0; }
  /* 数値：base からの増減を両方足す（XP・カシスの残高など） */
  function add3(b, l, c) { return Math.max(0, Math.round(num(l) + num(c) - num(b))); }
  /* 値：端末側が base から変わっていれば端末側、そうでなければクラウド側 */
  function pick3(b, l, c) { return JSON.stringify(l) !== JSON.stringify(b) ? l : c; }

  /* 工房のカシス（koubou-wallet-v1） */
  function mergeWallet(b, l, c) {
    b = b || {}; l = l || {}; c = c || {};
    var seen = {}, log = [];
    (l.log || []).concat(c.log || []).forEach(function (e) {
      var k = e.t + '|' + e.a + '|' + e.r; if (seen[k]) return; seen[k] = 1; log.push(e);
    });
    log.sort(function (x, y) { return y.t - x.t; });
    var bal = add3(b.bal, l.bal, c.bal);
    /* はじめてログインしたとき、両方にある「はじめてのカシス」は1回分だけにする */
    if (!b.log) {
      var wl = (l.log || []).some(function (e) { return e.r === 'はじめてのカシス'; }), wc = (c.log || []).some(function (e) { return e.r === 'はじめてのカシス'; });
      if (wl && wc) {
        bal = Math.max(0, bal - 100);
        var first = true; log = log.filter(function (e) { if (e.r !== 'はじめてのカシス') return true; if (first) { first = false; return true; } return false; });
      }
    }
    var play = l.play && c.play && l.play.d === c.play.d ? { d: l.play.d, s: Math.max(num(l.play.s), num(c.play.s)), g: Math.max(num(l.play.g), num(c.play.g)) }
      : ((l.play && c.play) ? (l.play.d > c.play.d ? l.play : c.play) : (l.play || c.play));
    var out = {}; for (var k in c) out[k] = c[k]; for (k in l) out[k] = l[k];
    delete out.apps; if (b.apps || l.apps || c.apps) out.apps = mergeApps(b.apps, l.apps, c.apps);
    out.v = 1; out.bal = bal; out.log = log.slice(0, 200);
    out.daily = (l.daily || '') > (c.daily || '') ? l.daily : c.daily;
    out.created = Math.min(num(l.created) || Infinity, num(c.created) || Infinity);
    if (!isFinite(out.created)) out.created = Date.now();
    if (play) out.play = play;
    return out;
  }
  function walletDoc() {
    return {
      id: 'koubou',
      read: function () { var w; try { w = JSON.parse(localStorage.getItem('koubou-wallet-v1') || 'null') || {}; } catch (e) { w = {}; } delete w.apps; if (ls(SHARE)) w.apps = readApps(); return w; },
      write: function (w, held) {
        var o = {}, k; for (k in w) if (k !== 'apps') o[k] = w[k];
        var j = JSON.stringify(o), ch = canon(parse(ls('koubou-wallet-v1') || '{}')) !== canon(o);
        if (ch) try { localStorage.setItem('koubou-wallet-v1', j); window.dispatchEvent(new StorageEvent('storage', { key: 'koubou-wallet-v1' })); } catch (e) {}
        return (w.apps && writeApps(w.apps, held || {}).length > 0) || ch;
      },
      /* 使用中で書かなかった分は、手もとの値を「前回の分」として覚える（次に合わせるとき消えたと誤らないため） */
      base: function (m, held) {
        if (!m.apps) return m;
        var now = readApps(), o = {}, k; for (k in m) o[k] = m[k]; o.apps = {};
        for (k in m.apps) if (!held[famOf(k) ? famOf(k).id : '']) o.apps[k] = m.apps[k];
        for (k in now) if (held[famOf(k).id]) o.apps[k] = now[k];
        return o;
      },
      /* クラウドに全アプリ分があれば、もう承知のうえなので、この端末でも全アプリ分を合わせる */
      seen: function (cloud) { if (cloud && cloud.apps) ls(SHARE, '1'); },
      merge: mergeWallet
    };
  }

  window.KSync = { shareAll: function () { ls(SHARE, '1'); return syncNow(); }, famOf: famOf, mergeApps: mergeApps, setup: setup, prepare: prepare, dirty: dirty, login: login, logout: logout, syncNow: syncNow, status: status,
    util: { add3: add3, pick3: pick3, num: num }, walletDoc: walletDoc, mergeWallet: mergeWallet };
})();
