/* カシオレ工房 共通の財布「カシス」
   どのアプリからでも <script src="/common/koubou.js"></script> で読み込み、
   Koubou.balance() / Koubou.add(量, 理由, アプリ名) / Koubou.spend(量, 理由, アプリ名) を呼ぶ。
   カシスはお金では買えず、換金もできない遊びの通貨。 */
(function () {
  'use strict';
  var KEY = 'koubou-wallet-v1';
  var WELCOME = 100;      // はじめて来た人に配る量
  var DAILY = 30;         // 1日1回のログインボーナス
  var LOG_MAX = 200;
  var PLAY_SEC = 300;     // 遊んでいる時間 5分ごとに
  var PLAY_AMT = 5;       // 5カシス
  var PLAY_CAP = 60;      // 1日60カシスまで（= 1時間ぶん）
  var IDLE = 90000;       // 90秒さわっていなければ、遊んでいない扱い
  var tracking = null, lastInput = 0;
  var listeners = [];

  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function fresh() {
    return { v: 1, bal: WELCOME, created: Date.now(), daily: '', log: [{ t: Date.now(), a: WELCOME, r: 'はじめてのカシス', app: 'koubou' }] };
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) { var w = fresh(); save(w); return w; }
      var o = JSON.parse(raw);
      if (!o || typeof o.bal !== 'number' || !isFinite(o.bal)) return fresh();
      if (!Array.isArray(o.log)) o.log = [];
      return o;
    } catch (e) { return fresh(); }
  }
  function save(w) {
    try { localStorage.setItem(KEY, JSON.stringify(w)); } catch (e) {}
  }
  function emit(w, change) {
    listeners.forEach(function (fn) { try { fn(w.bal, change); } catch (e) {} });
  }
  function record(w, a, r, app) {
    w.log.unshift({ t: Date.now(), a: a, r: String(r || ''), app: String(app || '') });
    if (w.log.length > LOG_MAX) w.log.length = LOG_MAX;
  }

  function toast(text) {
    try {
      var d = document.createElement('div');
      d.textContent = text;
      d.setAttribute('role', 'status');
      d.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2147483000;background:#2a1430;color:#fff;'
        + 'font:700 15px/1.4 "Zen Kaku Gothic New",system-ui,sans-serif;padding:10px 20px;border-radius:999px;box-shadow:0 12px 30px -12px rgba(0,0,0,.55);'
        + 'pointer-events:none;transition:opacity .4s;white-space:nowrap';
      document.body.appendChild(d);
      setTimeout(function () { d.style.opacity = '0'; }, 2600);
      setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 3200);
    } catch (e) {}
  }
  function playTick() {
    if (document.hidden || Date.now() - lastInput > IDLE) return;
    var w = load(), d = today();
    if (!w.play || w.play.d !== d) w.play = { d: d, s: 0, g: 0 };
    w.play.s += 10;
    var due = Math.min(PLAY_CAP, Math.floor(w.play.s / PLAY_SEC) * PLAY_AMT);
    if (due > w.play.g) {
      var add = due - w.play.g;
      w.play.g = due; w.bal += add; record(w, add, 'プレイ時間', tracking); save(w); emit(w, add);
      /* 遊んだ時間のごほうびは、だまって足す（画面に通知は出さない） */
    } else save(w);
  }

  var Koubou = {
    unit: 'カシス',
    balance: function () { return load().bal; },
    add: function (amount, reason, app) {
      amount = Math.floor(Number(amount) || 0);
      if (amount <= 0) return load().bal;
      var w = load(); w.bal += amount; record(w, amount, reason, app); save(w); emit(w, amount);
      return w.bal;
    },
    spend: function (amount, reason, app) {
      amount = Math.floor(Number(amount) || 0);
      if (amount <= 0) return true;
      var w = load();
      if (w.bal < amount) return false;
      w.bal -= amount; record(w, -amount, reason, app); save(w); emit(w, -amount);
      return true;
    },
    /* 1日1回のボーナス。もらえたら量を、もうもらっていれば 0 を返す */
    claimDaily: function () {
      var w = load(), d = today();
      if (w.daily === d) return 0;
      w.daily = d; w.bal += DAILY; record(w, DAILY, '今日のカシス', 'koubou'); save(w); emit(w, DAILY);
      return DAILY;
    },
    history: function (n) { return load().log.slice(0, n || 20); },
    onChange: function (fn) { listeners.push(fn); },
    /* 遊んでいる時間を数える。アプリの最初に1回だけ Koubou.track('アプリ名') を呼ぶ */
    track: function (app) {
      if (tracking) return;
      tracking = String(app || '');
      lastInput = Date.now();
      ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(function (ev) {
        window.addEventListener(ev, function () { lastInput = Date.now(); }, { passive: true, capture: true });
      });
      setInterval(playTick, 10000);
    },
    /* 今日の遊んだ時間：{ min: 分, got: もらった量, cap: 上限 } */
    playToday: function () {
      var w = load(), p = w.play && w.play.d === today() ? w.play : { s: 0, g: 0 };
      return { min: Math.floor(p.s / 60), got: p.g, cap: PLAY_CAP };
    },
    toast: toast,
    today: today
  };

  /* 別のタブで増減したときも表示を合わせる */
  window.addEventListener('storage', function (e) {
    if (e.key === KEY) { var w = load(); emit(w, 0); }
  });

  window.Koubou = Koubou;

  /* ---------- 全アプリの引き継ぎ（中身は ksync.js） ----------
     ログイン済みの端末では、見えない小さなページ /common/sync.html が裏で記録を合わせる。
     さわっている最中のアプリの記録は書き換えない。まだ触っていなければ、届いた記録で開き直す。 */
  var FAM = (location.pathname.match(/^\/(kusuri|news|fnah|kogi|fuda|kanatsunagi|iryou-kiki-dojo-)\//) || [])[1] || '';
  function has(k) { try { return !!localStorage.getItem(k); } catch (e) { return false; } }
  /* 開いているあいだの目印。工房トップが、開いているアプリの記録を裏で入れないようにする */
  var OPEN = (location.pathname.match(/^\/(senmoni|kokushi|eigo)\//) || [])[1] || '';
  if (OPEN && navigator.locks) navigator.locks.request('koubou-open-' + OPEN, { mode: 'shared' }, function () { return new Promise(function () {}); }).catch(function () {});
  if (FAM) {
    var used = function () {
      if (Koubou.usedFam) return; Koubou.usedFam = FAM;
      if (navigator.locks) navigator.locks.request('koubou-used-' + FAM, { mode: 'shared' }, function () { return new Promise(function () {}); }).catch(function () {});
    };
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, used, { passive: true, capture: true }); });
    window.addEventListener('storage', function (e) {
      if (e.key !== 'koubou-sync-at' || !e.newValue || Koubou.usedFam) return;
      if (e.newValue.split('|')[1].split(',').indexOf(FAM) < 0) return;
      try { if (Date.now() - (+sessionStorage.getItem('koubou-reload') || 0) < 10000) return; sessionStorage.setItem('koubou-reload', Date.now()); } catch (x) { return; }
      location.reload();
    });
  }
  window.addEventListener('load', function () {
    if (window.parent !== window || window.KSync || !(has('ksync-uid') || has('bsync-uid'))) return;
    var f = document.createElement('iframe'); f.src = '/common/sync.html'; f.hidden = true; f.style.display = 'none'; f.tabIndex = -1; f.title = '引き継ぎ'; f.setAttribute('aria-hidden', 'true');
    document.body.appendChild(f);
  });
})();
