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
    today: today
  };

  /* 別のタブで増減したときも表示を合わせる */
  window.addEventListener('storage', function (e) {
    if (e.key === KEY) { var w = load(); emit(w, 0); }
  });

  window.Koubou = Koubou;
})();
