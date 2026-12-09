/* カシオレ工房 Googleログインでの引き継ぎ（クラウド同期）
   保存先は Firebase（専門医試験 演習・国試過去問 演習と同じ senmoni-board プロジェクト）の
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
  var UIDKEY = 'ksync-uid', LASTKEY = 'ksync-last', REDIR = 'ksync-redirect';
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
          user = u || null;
          if (user) { ls(UIDKEY, user.uid); syncNow(); }
          else ls(UIDKEY, null);
          tell();
        });
        return fb;
      });
    return loading;
  }
  function tell() { try { opt.onStatus(status()); } catch (e) {} }
  function status() {
    return {
      ready: !!fb, user: user ? { email: user.email || '', name: user.displayName || '' } : null,
      busy: busy, last: +(ls(LASTKEY) || 0), error: lastErr, remembered: !!ls(UIDKEY)
    };
  }
  function ref(id) { return fb.db.collection('users').doc(user.uid).collection('state').doc(id); }

  function syncNow() {
    if (!fb || !user || busy) return Promise.resolve(false);
    busy = true; lastErr = ''; tell();
    var changed = false;
    return Promise.all(opt.docs.map(function (d) {
      return ref(d.id).get().then(function (snap) {
        var local = d.read();
        var cloud = null;
        if (snap.exists) { try { cloud = JSON.parse(snap.data().json); } catch (e) { cloud = null; } }
        var base = null; try { base = JSON.parse(ls('ksync-base-' + user.uid + '-' + d.id) || 'null'); } catch (e) {}
        var merged = cloud ? d.merge(base, local, cloud) : local;
        var mj = JSON.stringify(merged);
        if (mj !== JSON.stringify(local)) { d.write(merged); changed = true; }
        var put = (!cloud || mj !== JSON.stringify(cloud))
          ? ref(d.id).set({ json: mj, updatedAt: window.firebase.firestore.FieldValue.serverTimestamp(), v: 1 })
          : Promise.resolve();
        return put.then(function () { ls('ksync-base-' + user.uid + '-' + d.id, mj); });
      });
    })).then(function () {
      busy = false; ls(LASTKEY, String(Date.now())); tell();
      if (changed) { try { opt.onApplied(); } catch (e) {} }
      return true;
    }).catch(function (e) {
      busy = false; lastErr = (e && (e.code || e.message)) || 'error'; tell();
      return false;
    });
  }
  function dirty() {
    if (!user) return;
    clearTimeout(timer);
    timer = setTimeout(syncNow, 15000);
  }
  /* ポップアップはボタンを押したその場で開かないとブラウザに止められるので、ログインの部品は先に読み込んでおく */
  function prepare() { return loadSdk().then(function () { tell(); }).catch(function () {}); }
  function login() {
    function go() {
      var p = new window.firebase.auth.GoogleAuthProvider();
      p.setCustomParameters({ prompt: 'select_account' });
      return fb.auth.signInWithPopup(p).catch(function (e) {
        if (e && /popup-blocked|operation-not-supported/.test(e.code || '')) { ls(REDIR, '1'); return fb.auth.signInWithRedirect(p); }
        if (e && /popup-closed|cancelled-popup/.test(e.code || '')) return;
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
    if (ls(UIDKEY) || ls(REDIR)) loadSdk().catch(function () {});
    document.addEventListener('visibilitychange', function () { if (document.hidden && user) { clearTimeout(timer); syncNow(); } });
    window.addEventListener('online', function () { if (user) syncNow(); });
    tell();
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
      read: function () { try { return JSON.parse(localStorage.getItem('koubou-wallet-v1') || 'null') || {}; } catch (e) { return {}; } },
      write: function (w) { try { localStorage.setItem('koubou-wallet-v1', JSON.stringify(w)); window.dispatchEvent(new StorageEvent('storage', { key: 'koubou-wallet-v1' })); } catch (e) {} },
      merge: mergeWallet
    };
  }

  window.KSync = { setup: setup, prepare: prepare, dirty: dirty, login: login, logout: logout, syncNow: syncNow, status: status,
    util: { add3: add3, pick3: pick3, num: num }, walletDoc: walletDoc, mergeWallet: mergeWallet };
})();
