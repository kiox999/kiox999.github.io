/* 事典：過去問で問われたところを太字にする。
   ・その項目が主題の過去問 ＝ 項目名（略称・別名）が、正解の選択肢か、暗記ポイント・解説の書き出しにある問題
     （疾患は事典に付いている e.q から、薬剤などは全問題から探す）
   ・本文を「、」「・」「。」などで語句に分け、その語句がその問題の暗記ポイント・解説・正解の選択肢に出ていれば太字
   ・どの問題にもよく出てくる語（発熱・腹痛など、全問題の3%以上に出る語。2文字の語は0.8%以上）は太字にしない */
var KAKO_CACHE = {}, QBYID = null, KAKO_DF = {};
var KAKO_STOP = ('確認 評価 注意 機能 上昇 低下 増加 減少 場合 様子 回復 開始 概要 ポイント 治療 診断 検査 所見 症状 原因 予防 増悪 悪化 改善 '
  + '高い 低い 多い 少ない 必要 投与 使用 管理 血中 尿中 腫瘍 増量 減量 摘出 手術 小児 成人 母体 胎児 阻害 免疫 経過 発症 合併 頻度 '
  + '急性 慢性 重症 軽症 全身 局所 早期 晩期 初期 治療法 第一選択 適応 禁忌 鑑別 特徴 典型 両側 片側 左右 上部 下部 発作 感染 炎症 '
  + '持続 出現 消失 陽性 陰性 正常 異常 有効 無効 継続 中止 入院 外来 観察 経過観察 手術療法 薬物療法 国試 特に 主に '
  + '身体所見 重症度 薬物治療 同時 長期間 診断後 組織型 臨床診断 標準治療 治療方針 合併症 予後 原因検索 鑑別診断 確定診断').split(' ');
function kakoNames(ent){
  var ns = [ent.n].concat(ent.abl || [], ent.ab || [], ent.al || []);
  var m = /^(.+?)[（(]/.exec(ent.n); if(m) ns.push(m[1]);
  return ns.filter(function(x){ return x && String(x).length >= 2; });
}
function kakoNeg(q){ return /(誤っている|適切でない|正しくない|でないのは|ないのはどれか|誤りはどれか|禁忌はどれか)/.test(q.stem || ''); }
function kakoAns(q){
  var ls = (q.correct || []).slice();
  (q.alt || []).forEach(function(a){ ls = ls.concat(a); });
  return ls.map(function(L){ return (q.choices || [])['abcdefgh'.indexOf(L)]; }).filter(Boolean);
}
/* 問われた内容＝その問題の暗記ポイントと解説（と、否定形でなければ正解の選択肢） */
function kakoText(q){
  if(q._kt == null) q._kt = (q.explanation || '') + '\n' + (q.exl || '') + '\n' + (kakoNeg(q) ? '' : kakoAns(q).join('\n'));
  return q._kt;
}
function kakoQs(ent){
  if(!QBYID){ QBYID = {}; QUESTIONS.forEach(function(q){ QBYID[q.id] = q; }); }
  var names = kakoNames(ent);
  if(!names.length) return [];
  var pool = (ent.q && ent.q.length) ? ent.q.map(function(id){ return QBYID[id]; }).filter(Boolean) : QUESTIONS;
  /* その項目が主題の問題だけ：項目名が正解の選択肢にあるか、暗記ポイント・解説の書き出しにある */
  return pool.filter(function(q){
    var t = (q.explanation || '').slice(0, 30) + ' ' + (q.exl || '').slice(0, 40) + ' ' + kakoAns(q).join(' ');
    return names.some(function(n){ return t.indexOf(n) >= 0; });
  });
}
function kakoDf(w){
  if(KAKO_DF[w] == null){ var n = 0; for(var i = 0; i < QUESTIONS.length; i++) if(kakoText(QUESTIONS[i]).indexOf(w) >= 0) n++; KAKO_DF[w] = n / Math.max(1, QUESTIONS.length); }
  return KAKO_DF[w];
}
function kakoTerms(ent){
  var key = (ent.kind || '') + '|' + ent.n;
  if(key in KAKO_CACHE) return KAKO_CACHE[key];
  /* アプリでは、前もって計算した語句（data/kokushi.js の raw.kako）を使う */
  if(typeof RAW !== 'undefined' && RAW.kako){
    var pre = RAW.kako[ent.n] || [];
    return (KAKO_CACHE[key] = pre.length ? new RegExp(pre.map(function(t){ return esc(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|'), 'g') : null);
  }
  var qs = kakoQs(ent), set = {};
  if(qs.length){
    var all = qs.map(kakoText).join('\n');
    var body = String(ent.b || '').replace(/\[\/?(LIST|TABLE)\]/g, '\n').replace(/\{\{|\}\}/g, '');
    var names = kakoNames(ent);
    body.split(/[、。・，,：:；;\n（）()「」｢｣／\/＝=→⇒〜~]|(?:や|と|および|または|による|による|で|を|が|は|に|の)(?=[一-龥ァ-ヶA-Z])/).forEach(function(w){
      w = w.trim().replace(/^(など|主に|特に)/, '').replace(/(など|が多い|を認める|をきたす|となる|である|する|した)$/, '').trim();
      if(w.length < 2 || w.length > 20 || !/[一-龥ァ-ヶ]/.test(w)) return;
      /* 語句として切れているものだけ（ひらがなで始まる・終わる切れ端や、小文字の英字で始まるものは除く） */
      if(/^[ぁ-ゖa-z]|[ぁ-ゖ]$/.test(w)) return;
      if(names.indexOf(w) >= 0 || KAKO_STOP.indexOf(w) >= 0 || /^\d/.test(w)) return;
      if(all.indexOf(w) < 0) return;
      var df = kakoDf(w);
      if(w.length >= 3 ? df < 0.03 : df < 0.008) set[w] = 1;
    });
  }
  var terms = Object.keys(set).sort(function(a, b){ return b.length - a.length; });
  return (KAKO_CACHE[key] = terms.length ? new RegExp(terms.map(function(t){ return esc(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|'), 'g') : null);
}
function kakoBold(html, ent){
  var re = ent && kakoTerms(ent);
  if(!re) return html;
  return html.replace(/(^|>)([^<]*)/g, function(_, a, t){ return a + t.replace(re, function(m){ return '<b class="kako">' + m + '</b>'; }); });
}
