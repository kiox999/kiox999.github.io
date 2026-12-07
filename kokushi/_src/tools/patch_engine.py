# -*- coding: utf-8 -*-
"""専門医試験 演習（kiox999/senmoni）の index.html を、国試過去問 演習 用に書き換える。
使い方: python3 -I patch_engine.py <senmoniのindex.html> <出力index.html>
エンジンを更新したら、これを流し直せば国試版にも反映できる。
"""
import sys, re
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf8').read()

def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, n, a[:80])
    s = s.replace(a, b)

def rsub(pat, b, n=None, flags=0):
    global s
    s2, c = re.subn(pat, b, s, flags=flags)
    assert c and (n is None or c == n), (pat, c, n)
    s = s2

# ---- 見出し・メタ情報 ----
rsub(r'<meta name="description" content="[^"]*">',
     '<meta name="description" content="医師国家試験の過去問を、厚生労働省が公開した問題・正答・別冊画像そのままで演習。全問に解説と選択肢ごとの理由、過去問から作った一問一答つき。第119回・第120回を収録。">', 1)
rsub(r'<meta property="og:site_name" content="[^"]*">', '<meta property="og:site_name" content="国試過去問 演習">', 1)
rsub(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="国試過去問 演習 ─ 医師国家試験">', 1)
rsub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="医師国家試験の過去問を解説・一問一答つきで演習。登録不要・無料。">', 1)
rep('https://kiox999.github.io/senmoni/', 'https://kiox999.github.io/kokushi/', s.count('https://kiox999.github.io/senmoni/'))
rep('<meta name="apple-mobile-web-app-title" content="専門医演習">', '<meta name="apple-mobile-web-app-title" content="国試演習">')
rep('<title>専門医試験 演習</title>', '<title>国試過去問 演習</title>')

# ---- 端末内の保存キー・キャッシュ名を専門医試験と分ける（同じ kiox999.github.io の上で動くため） ----
s, n = re.subn(r"(['\"])board-", r"\1kokushi-", s)
assert n > 10, n

# ---- クラウド同期は使わない（お問い合わせのメール送信だけ残す） ----
rep('<script src="firebase-config.js"></script>',
    '<script>window.BOARD_FIREBASE = {}; window.BOARD_WEB3FORMS_KEY = "0b9db279-0a29-4510-97c4-a4caccfccf5a";</script>')
rsub(r"<script>\n/\* クラウド同期\(任意\)。.*?\n</script>",
     "<script>\nwindow.BoardSyncLoaded = Promise.resolve(null);\nwindow.BoardSyncGate = function(){ return Promise.resolve(null); };\n</script>", 1, re.S)

# ---- ハブ（回を選ぶ画面） ----
rep('<div class="hubk">BOARD PREP</div>\n  <h1>専門医試験 演習</h1>\n  <div class="hubsub">科目を選んでください。学習の記録と段位は科目ごと、XPは全科目共通です。</div>',
    '<div class="hubk">NATIONAL MEDICAL LICENSING EXAM</div>\n  <h1>国試過去問 演習</h1>\n  <div class="hubsub">問題・正答・画像は厚生労働省の公開資料そのまま、解説と一問一答はカシオレ侍の作成です。回はひとつにまとめてあり、解く回は演習の画面で選べます（第118回も追加予定）。</div>')
rep('<span>全科目の事典を検索<small>内科・小児科・救急科の疾患と、薬剤・略語・検査値をまとめて調べられます</small></span>',
    '<span>薬剤・略語・検査値を調べる<small>解説に出てくる薬や略語、検査値の読み方をまとめて調べられます</small></span>')
rep('<div class="hubnote">科目は、画面右上の「科目切替」からいつでも変えられます。</div>',
    '<div class="hubnote">画面右上の「トップ」で、いつでもこの画面に戻れます。<br>出典：厚生労働省ホームページ「医師国家試験問題および正答について」（別冊の画像は、厚生労働省の掲載にあたり一部非公表・加工されています）。</div>')
rep('title="科目を切り替える">科目切替</button>', 'title="トップの画面に戻る">トップ</button>')

# ---- お問い合わせ ----
rep("var SUBJ_NAME = {naika:'内科', shouni:'小児科', kyukyu:'救急科'};",
    "var SUBJ_NAME = {kokushi:'国試', k120:'第120回'};")
rep("subject: '[専門医演習] '", "subject: '[国試演習] '")
rep("from_name: '専門医試験 演習アプリ'", "from_name: '国試過去問 演習アプリ'")
rep("var where = d.qid ? ((SUBJ_NAME[d.subj]||d.subj)+' #'+d.qid)", "var where = d.qid ? ((SUBJ_NAME[d.subj]||d.subj)+' '+(window.BOARD_QLAB ? window.BOARD_QLAB(d.qid) : '#'+d.qid))")
rep("(qid ? (h(SUBJ_NAME[subj]||'')+' 問題 #'+qid+' について') : 'お問い合わせ')",
    "(qid ? ('問題 '+h(window.BOARD_QLAB ? window.BOARD_QLAB(qid) : '#'+qid)+' について') : 'お問い合わせ')")

# ---- 問題集はひとつ（第118〜120回をまとめ、演習の絞り込みで回を選ぶ）。分野の記号はQB準拠 ----
rsub(r"var SUBJECTS = \[\n.*?\n\];",
     """var CAT_KOKUSHI = {"消化管":"A","肝・胆・膵":"B","循環器":"C","代謝・内分泌":"D","腎":"E","免疫・膠原病":"F","血液":"G","感染症":"H","呼吸器":"I","神経":"J","中毒":"K","救急":"L","麻酔科":"M","医学総論":"N","小児科":"O","婦人科・乳腺外科":"P","産科":"Q","眼科":"R","耳鼻咽喉科":"S","整形外科":"T","精神科":"U","皮膚科":"V","泌尿器科":"W","放射線科":"X","公衆衛生":"公"};
var SUBJECTS = [
  {id:'kokushi', legacy:'kokushi-k120-v1', short:'国試', name:'医師国家試験 過去問', kicker:'119TH – 120TH', title:'国試過去問',
   exam:'医師国家試験', multi:'2つ選べ・3つ選べ', phStudy:'アスピリン、BNP', phSearch:'心房細動', sound:'a',
   desc:'第119回・第120回（2025〜2026年）。第118回も追加予定。回・ブロック・必修・問題の形・画像で絞り込めます。', total:800, catLetter:CAT_KOKUSHI}
];""", 1, re.S)
rep("try{ var r = JSON.parse(localStorage.getItem(K)); if(r) for(var k in r) d[k]=r[k]; }catch(e){}",
    "try{ var r = JSON.parse(localStorage.getItem(K) || (SUBJ.legacy ? localStorage.getItem(SUBJ.legacy) : null)); if(r) for(var k in r) d[k]=r[k]; }catch(e){}   /* 回ごとに分けていた頃の第120回の記録を引き継ぐ */")
rep("  d.cats = d.cats.filter(function(c){ return CATS.indexOf(c) >= 0; });   /* 旧バージョンの分野名など無効値を除去 */",
    "  var nc0 = d.cats.length;\n  d.cats = d.cats.filter(function(c){ return CATS.indexOf(c) >= 0; });   /* 旧バージョンの分野名など無効値を除去 */\n  if(d.cats.length < nc0) d.cats = CATS.slice();   /* 分野の分け方が変わったときは全選択に戻す */")
rep("var id = (last && byId(last)) ? last : 'naika';", "var id = (last && byId(last)) ? last : SUBJECTS[0].id;")
rep("科目ごとに、1日に解く問題数の目標を決められます", "1日に解く問題数の目標を決められます")
# 正解が複数認められた問題（alt）も正解にする
rep("function letterOf(c){ return CAT_LETTER[c] || '–'; }",
    "function letterOf(c){ return CAT_LETTER[c] || '–'; }\n"
    "function isRight(q, picked){ var m = (picked||[]).slice().sort().join(','); if(m === '') return false; if(m === q.correct.slice().sort().join(',')) return true;\n"
    "  return (q.alt||[]).some(function(a){ return a.slice().sort().join(',') === m; }); }")
rep("var okT = q.correct.slice().sort().join(',') === s.picked.slice().sort().join(',');", "var okT = isRight(q, s.picked);")
rep("  var cor = q.correct.slice().sort().join(',');\n  var mine = s.picked.slice().sort().join(',');\n  var ok = cor===mine;",
    "  var ok = isRight(q, s.picked);")
rep("var okq = mine !== '' && mine === q.correct.slice().sort().join(',');", "var okq = isRight(q, (s.ans && s.ans[idx]) || []);")
rep("function letters(n){ return 'abcdefgh'.slice(0,n).split(''); }", "function letters(n){ return 'abcdefghij'.slice(0,n).split(''); }")
# 回の切替の案内文など
for a, b in [
    ("t:'科目を切り替える',\n    b:'「科目切替」を押すと、科目を選ぶ最初の画面に戻ります。'",
     "t:'トップに戻る',\n    b:'「トップ」を押すと、最初の画面に戻ります。解く回は、演習の画面の絞り込みで選べます。'"),
    ("t:'科目を選ぶ画面',\n    b:'アプリを開くと最初に出る画面です。科目のカードを押すと、その科目の演習に入ります。'\n     +'学習の記録と段位は科目ごと、XPは全科目共通です。'",
     "t:'トップの画面',\n    b:'アプリを開くと最初に出る画面です。カードを押すと演習に入ります。'\n     +'回はひとつにまとめてあり、回・ブロック・必修・問題の形・画像で絞り込めます。'"),
    ("t:'全科目の事典を検索',\n    b:'内科・小児科・救急科の疾患と、薬剤・略語・検査値を科目をまたいでまとめて調べられます。'",
     "t:'薬剤・略語・検査値を調べる',\n    b:'解説に出てくる薬剤・略語・検査値をまとめて調べられます。'"),
    ("t:'1日の目標とリマインド通知',\n    b:'見出しを押すと開きます。科目ごとの1日の目標と、1日の切り替え時刻を決められます。'\n     +'リマインド通知は、その日まだ1問も解いていないときに、決めた時刻にお知らせします。'",
     "t:'1日の目標',\n    b:'見出しを押すと開きます。1日の目標と、1日の切り替え時刻を決められます。'"),
    ("t:'端末をまたいで引き継ぐ',\n    b:'Googleでログインすると、学習の記録を別の端末に引き継げます。'\n     +'その下の「お問い合わせ」からは、不具合や問題の誤りを報告できます。'",
     "t:'お問い合わせ',\n    b:'学習の記録はこの端末の中に保存されます。'\n     +'下の「お問い合わせ」からは、不具合や解説の誤りを報告できます。'"),
    ("b:'問題の関連知識を疾患ごとにまとめた事典です。'\n    +'関連する項目は親の項目の中にまとめてあります。各項目から、その疾患の問題だけを解くこともできます。'",
     "b:'薬剤と、略語・検査値をまとめた事典です。解説で分からない言葉が出てきたら、ここで調べられます。'"),
]:
    rep(a, b)

# ---- エンジン本体 ----
# 問題番号の表示は「120A16」の形に
rep("function letterOf(c){ return CAT_LETTER[c] || '–'; }",
    "function letterOf(c){ return CAT_LETTER[c] || '–'; }\n"
    "function qLab(q){ return (q && q.lab) || ('#'+(q?q.id:'')); }\n"
    "window.BOARD_QLAB = function(id){ for(var i=0;i<QUESTIONS.length;i++) if(QUESTIONS[i].id===id) return QUESTIONS[i].lab||('#'+id); return '#'+id; };\n"
    "/* 問題文：症例の共通部分・本文・表の画像。上付き・下付きは <sup><sub> だけを通す */\n"
    "function richText(t){ return esc(t).replace(/&lt;(\\/?)(sup|sub)&gt;/g, '<$1$2>'); }\n"
    "function stemHtml(q, plain){\n"
    "  var h = '';\n"
    "  if(q.case) h += '<div class=\"kcase\"><div class=\"kcasehd\">次の文を読み、'+q.caseRange[0]+'～'+q.caseRange[1]+'の問いに答えよ。</div>'+richText(q.case)+'</div>';\n"
    "  if(q.tbl) h += '<div class=\"kstem\">'+richText(q.stemTop||'')+'</div><img class=\"ktbl\" src=\"'+DATA_DIR+q.tbl+'\" alt=\"問題文（表を含むため原本の画像）\" data-act=\"zoom\" data-rv=\"zoom\" loading=\"lazy\">';\n"
    "  else h += '<div class=\"kstem\">'+richText(plain ? stripCount(q.stem) : q.stem)+'</div>';\n"
    "  return h;\n"
    "}\n"
    "function figsHtml(q){\n"
    "  if(!q.figs || !q.figs.length) return '';\n"
    "  return '<div class=\"kfigs\">'+q.figs.map(function(f){ return '<figure><figcaption>別冊 '+esc(f.label.replace(/^No\\.\\s*/,'No.'))+'</figcaption><img class=\"qimg\" src=\"'+DATA_DIR+f.src+'\" alt=\"別冊 '+esc(f.label)+'\" data-act=\"zoom\" data-rv=\"zoom\" loading=\"lazy\"></figure>'; }).join('')+'</div>';\n"
    "}\n"
    "/* 計算問題：①②③…の枠に数字を1つずつ入れる */\n"
    "function calcHtml(q, s){\n"
    "  var v = (s.picked && s.picked[0]) || '', k = 0, n = (q.calc.match(/[①-⑨]/g)||[]).length;\n"
    "  var body = richText(q.calc).replace(/[①-⑨]/g, function(){ var i = k++, ch = v.charAt(i) || '';\n"
    "    if(s.revealed){ var ok = q.correct[0].charAt(i); return '<span class=\"kdig'+(ch===ok?' ok':' ng')+'\">'+esc(ch||'–')+'</span>'; }\n"
    "    return '<input class=\"kdig\" data-dig=\"'+i+'\" inputmode=\"numeric\" pattern=\"[0-9]\" maxlength=\"1\" value=\"'+esc(ch)+'\" aria-label=\"'+(i+1)+'桁目\">'; });\n"
    "  var h = '<div class=\"kcalc\"><div class=\"kcalclab\">解答（数字を1つずつ入力）</div><div class=\"kcalcrow\">'+body+'</div>';\n"
    "  if(s.revealed){ var j = 0; h += '<div class=\"kcalcans\">正解：'+richText(q.calc).replace(/[①-⑨]/g, function(){ return '<b>'+esc(q.correct[0].charAt(j++))+'</b>'; })+'</div>'; }\n"
    "  return h + '</div>';\n"
    "}")
rep("var CAT_LETTER = SUBJ.catLetter;", "var CAT_LETTER = SUBJ.catLetter;\nvar DATA_DIR = 'data/';")

# 選択肢は本番どおり a〜e の順で出す（並べ替えない）
rep("""function getOrder(q){
  var s = S.session;
  var base = q.choices.map(function(_,i){ return i; });
  if(!s) return base;""", """function getOrder(q){
  var s = S.session;
  var base = (q.choices||[]).map(function(_,i){ return i; });
  return base;""")

# 解答画面：問題文・画像・計算問題
rep("""    h += '<div style="font:700 16px/1.75 var(--sans);margin-bottom:14px">'+esc(sh && !s.revealed ? stripCount(q.stem) : q.stem)+'</div>';
  }
  var img = q.img || q.image;
  if(img && IMAGES[img] && !(ct && s.cur < ct.acts.length)) h += '<img class="qimg" src="data:image/png;base64,'+IMAGES[img]+'" alt="別冊画像" data-act="zoom">';""",
"""    h += stemHtml(q, sh && !s.revealed);
  }
  h += figsHtml(q);
  if(q.calc) h += calcHtml(q, s);""")
rep("var LS = letters(q.choices.length);\n  var order = getOrder(q);", "var LS = letters((q.choices||[]).length);\n  var order = getOrder(q);")
rep("var sh = !!(s.shadow) && (!s.shadowMulti || q.correct.length > 1);\n  var multi = sh || q.correct.length>1;   /* XX mode 中は全問チェックボックス動作 */",
    "var sh = !q.calc && !!(s.shadow) && (!s.shadowMulti || q.correct.length > 1);\n  var multi = !q.calc && (sh || q.correct.length>1);   /* XX mode 中は全問チェックボックス動作 */")
rep("if(multi && !s.revealed) h += '<div class=\"sub\" style=\"margin:-6px 0 10px\">'+(sh ? '※ 正しいものをすべて選べ（選ぶ数は非表示）' : '※ '+q.correct.length+'つ選べ')+'</div>';",
    "if(multi && !s.revealed && !q.tbl) h += '<div class=\"sub\" style=\"margin:-6px 0 10px\">'+(sh ? '※ 正しいものをすべて選べ（選ぶ数は非表示）' : '※ '+q.correct.length+'つ選べ')+'</div>';")
rep("var chick = !!(s.chicken && !s.exam && !s.revealed);", "var chick = !!(s.chicken && !s.exam && !s.revealed && !q.calc);")
# 数字の入力
rep("""  main.onclick = function(e){
    var a = e.target.closest('[data-act]');
    if(a){
      /* 体験中に受け付けるのは、説明で触れている操作だけに限る。""",
"""  main.oninput = function(e){
    var d = e.target.closest && e.target.closest('[data-dig]');
    if(!d || s.revealed) return;
    d.value = (d.value.replace(/[０-９]/g, function(c){ return String.fromCharCode(c.charCodeAt(0)-0xFEE0); }).replace(/[^0-9]/g,'')).slice(-1);
    var ins = main.querySelectorAll('[data-dig]'), v = '', full = true;
    for(var i=0;i<ins.length;i++){ v += ins[i].value || ' '; if(!ins[i].value) full = false; }
    s.picked = full ? [v] : []; s.calcDraft = v; save();
    if(d.value && ins[+d.dataset.dig+1]) ins[+d.dataset.dig+1].focus();
    var bw = main.querySelector('.betwrap'); if(bw){ bw.classList.toggle('off', !full); bw.querySelectorAll('.bet').forEach(function(b){ if(!b.classList.contains('curlock')) b.disabled = !full; }); var bl = bw.querySelector('.betlead2'); if(bl) bl.textContent = full ? '押すと解答が確定します' : '先に答えを入力してください'; }
  };
  main.onclick = function(e){
    var a = e.target.closest('[data-act]');
    if(a){
      /* 体験中に受け付けるのは、説明で触れている操作だけに限る。""")

# 段位試験の見直し画面
rep("""    h += '<div style="font:700 16px/1.75 var(--sans);margin-bottom:14px">'+esc(q.stem)+'</div>';
    var img = q.img || q.image;
    if(img && IMAGES[img]) h += '<img class="qimg" src="data:image/png;base64,'+IMAGES[img]+'" alt="別冊画像" data-rv="zoom">';""",
"""    h += stemHtml(q) + figsHtml(q);
    if(q.calc) h += calcHtml(q, { picked: mine, revealed: true });""")
rep("var LS = letters(q.choices.length);\n    var order = (rec.order", "var LS = letters((q.choices||[]).length);\n    var order = (rec.order")
rep("q.choices.map(function(_,i){ return i; });\n    var ol2dl", "(q.choices||[]).map(function(_,i){ return i; });\n    var ol2dl")

# 問題番号
s, n = re.subn(r"#'\+q\.id", "'+qLab(q)", s)
assert n >= 5, n
rep("'問題 #'+id)", "'問題 '+(window.BOARD_QLAB ? window.BOARD_QLAB(id) : '#'+id))")

# 検索：「A16」「120A16」でも探せる
rep("""  var idMatch = qraw.match(/^#?(\\d+)$/);
  var hits;
  if(idMatch){""", """  var idMatch = qraw.match(/^#?(\\d+)$/);
  var hits, labM = qraw.toUpperCase().replace(/[Ａ-Ｆ０-９]/g, function(c){ return String.fromCharCode(c.charCodeAt(0)-0xFEE0); }).match(/^(\\d{3})?\\s*([A-F])\\s*(\\d{1,2})$/);
  if(labM){
    hits = QUESTIONS.filter(function(q){ return q.blk === labM[2] && q.no === parseInt(labM[3],10) && (!labM[1] || q.kai === parseInt(labM[1],10)); });
  } else if(idMatch){""")
rep("placeholder=\"キーワードまたは問題番号（例：'+SUBJ.phSearch+'、#123）\"", "placeholder=\"キーワードまたは問題番号（例：'+SUBJ.phSearch+'、A16）\"")
rep("hits = QUESTIONS.filter(function(q){ return (q.stem+q.explanation", "hits = QUESTIONS.filter(function(q){ return ((q.case||'')+q.stem+(q.choices||[]).join(' ')+q.explanation")

# 問題の種類：必修・一般・臨床、ブロック
rep("""function matchesQtype(q){
  if(!S.qtype || S.qtype==='all') return true;
  var qt = q.qtype || 'general';
  return qt === S.qtype;
}""", """/* 絞り込み：回・ブロック・必修・問題の形・画像。同じ行の中は「どれか」、行どうしは「かつ」 */
function qForm(q){ return q.calc ? 'calc' : q.case ? 'long' : (q.qtype === 'clinical' ? 'short' : 'general'); }
function matchesQtype(q){
  if(S.kais && S.kais.length && S.kais.indexOf(q.kai) < 0) return false;
  if(S.blocks && S.blocks.length && S.blocks.indexOf(q.blk) < 0) return false;
  if(S.hs === 'only' && !q.hisshu) return false;
  if(S.hs === 'not' && q.hisshu) return false;
  if(S.forms && S.forms.length && S.forms.indexOf(qForm(q)) < 0) return false;
  var im = !!(q.figs && q.figs.length);
  if(S.img === 'yes' && !im) return false;
  if(S.img === 'no' && im) return false;
  return true;
}""")
rep("""  h += '<div class="setlab">問題の種類</div><div class="chiprow" style="margin-bottom:14px">';
  [['all','すべて'],['general','一般問題'],['clinical','臨床問題']].forEach(function(t){
    h += '<button class="chip'+(S.qtype===t[0]&&!S.curtain?' on':'')+'" data-qtype="'+t[0]+'"'+(S.curtain?' disabled style="opacity:.4"':'')+'>'+t[1]+'</button>';
  });""", """  var KAIS = []; QUESTIONS.forEach(function(q){ if(KAIS.indexOf(q.kai) < 0) KAIS.push(q.kai); }); KAIS.sort(function(a,b){ return b-a; });
  var BLKS = []; QUESTIONS.forEach(function(q){ if(BLKS.indexOf(q.blk) < 0) BLKS.push(q.blk); }); BLKS.sort();
  function multiRow(lab, key, opts){
    var cur = S[key] || [];
    var r = '<div class="setlab">'+lab+'</div><div class="chiprow" style="margin-bottom:14px">'
          + '<button class="chip'+(!cur.length?' on':'')+'" data-fk="'+key+'" data-fv="">すべて</button>';
    opts.forEach(function(o){ r += '<button class="chip'+(cur.indexOf(o[0])>=0?' on':'')+'" data-fk="'+key+'" data-fv="'+o[0]+'">'+o[1]+'</button>'; });
    return r + '</div>';
  }
  function oneRow(lab, key, opts){
    var cur = S[key] || '';
    var r = '<div class="setlab">'+lab+'</div><div class="chiprow" style="margin-bottom:14px">';
    opts.forEach(function(o){ r += '<button class="chip'+(cur===o[0]?' on':'')+'" data-fs="'+key+'" data-fv="'+o[0]+'">'+o[1]+'</button>'; });
    return r + '</div>';
  }
  h += multiRow('回', 'kais', KAIS.map(function(k){ return [k, '第'+k+'回']; }));
  h += multiRow('ブロック', 'blocks', BLKS.map(function(b){ return [b, b]; }));
  h += oneRow('必修', 'hs', [['','すべて'],['only','必修だけ'],['not','必修以外']]);
  h += multiRow('問題の形', 'forms', [['general','一般'],['short','臨床（短文）'],['long','長文（連問）'],['calc','計算']]);
  h += oneRow('画像', 'img', [['','すべて'],['yes','画像あり'],['no','画像なし']]);
  var nHit = QUESTIONS.filter(function(q){ return S.cats.indexOf(q.category)>=0 && matchesQtype(q); }).length;
  h += '<div class="sub" style="margin:-6px 0 14px">この条件で出題できるのは <b>'+nHit+'</b> 問（分野の選択も含む）</div><div class="chiprow" style="display:none">';""")
rep("var qt = t.closest('[data-qtype]'); if(qt){ S.qtype = qt.dataset.qtype; save(); renderHome(); return; }",
    "var qt = t.closest('[data-qtype]'); if(qt){ S.qtype = qt.dataset.qtype; save(); renderHome(); return; }\n"
    "    var fk = t.closest('[data-fk]'); if(fk){ var key = fk.dataset.fk, fv = fk.dataset.fv; if(key === 'kais' && fv) fv = parseInt(fv, 10);\n"
    "      if(fv === '') S[key] = []; else { S[key] = (S[key]||[]).slice(); var fi = S[key].indexOf(fv); if(fi>=0) S[key].splice(fi,1); else S[key].push(fv); }\n"
    "      save(); renderHome(); return; }\n"
    "    var fs = t.closest('[data-fs]'); if(fs){ S[fs.dataset.fs] = fs.dataset.fv; save(); renderHome(); return; }")

# 一問一答の説明
rep("○×と2択で手早く確認（正解で +1 XP）", "過去問から作った○×と2択（正解で +1 XP）")

# 見た目（症例・表・別冊・計算）
rep("/* ---- 一問一答 ---- */", """/* ---- 国試：問題文・別冊・計算 ---- */
.kcase{font:400 14.5px/1.85 var(--sans);white-space:pre-line;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin-bottom:12px}
.kcasehd{font:700 12px var(--sans);color:var(--soft);margin-bottom:6px}
.kstem{font:600 16px/1.8 var(--sans);white-space:pre-line;margin-bottom:14px}
.kstem sub,.kcase sub,.kcalc sub{font-size:.7em}.kstem sup,.kcase sup,.kcalc sup{font-size:.7em}
img.ktbl{display:block;width:100%;max-width:640px;border-radius:8px;background:#fff;margin:-4px 0 14px;cursor:zoom-in}
html[data-theme="dark"] img.ktbl{filter:invert(.92) hue-rotate(180deg)}
.kfigs{display:flex;flex-direction:column;gap:10px;margin:0 0 14px}
.kfigs figure{margin:0}.kfigs figcaption{font:700 11.5px var(--mono);color:var(--soft);margin-bottom:4px}
.kfigs img.qimg{display:block;max-width:100%;max-height:70vh;border-radius:8px;background:#fff;cursor:zoom-in;margin:0}
.kcalc{margin:2px 0 16px;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--card)}
.kcalclab{font:600 12px var(--sans);color:var(--soft);margin-bottom:8px}
.kcalcrow{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font:600 18px var(--sans)}
input.kdig,span.kdig{width:44px;height:52px;border:2px solid var(--line);border-radius:10px;text-align:center;font:700 24px var(--mono);background:var(--bg);color:var(--ink);padding:0}
span.kdig{display:inline-flex;align-items:center;justify-content:center}
span.kdig.ok{border-color:var(--good);color:var(--good)}span.kdig.ng{border-color:var(--bad);color:var(--bad)}
.kcalcans{margin-top:10px;font:600 14px var(--sans)}.kcalcans b{color:var(--good);font-size:17px;margin:0 1px}
/* ---- 一問一答 ---- */""")

# 一問一答：出典の過去問番号を出し、その問題を解けるようにする
rep("""     + '<span class="qanum">Q'+qaQ.id+'</span></div>';""",
    """     + '<span class="qanum">'+(qaQ.src ? esc(qaQ.src)+' より' : 'Q'+qaQ.id)+'</span></div>';""")
rep("""    h += '<button class="cta qanext" data-qanext="1">次の問題</button>';""",
    """    if(qaQ.src){ var srcQ = QUESTIONS.filter(function(x){ return x.lab === qaQ.src; })[0];
      if(srcQ) h += '<button class="qalink" data-qasrc="'+srcQ.id+'">元の過去問（'+esc(qaQ.src)+'）を解く</button>'; }
    h += '<button class="cta qanext" data-qanext="1">次の問題</button>';""")
rep("""    var qq = e.target.closest('[data-qaquiz]');
    if(qq){""", """    var qs2 = e.target.closest('[data-qasrc]');
    if(qs2){ qaBack = true; qaOn = false; startSession([parseInt(qs2.dataset.qasrc,10)], true); return; }
    var qq = e.target.closest('[data-qaquiz]');
    if(qq){""")

# 事典：国試版は疾患の事典がないので、薬剤と略語・検査値だけを出す
rep("var studyTab = 'dis';", "var studyTab = 'drug';")
rep("""     + [['dis','疾患',ENCYC.length],['drug','薬剤',DRUGS.length],['term','略語・検査値',TERMS.length]].map(function(t){""",
    """     + [['dis','疾患',ENCYC.length],['drug','薬剤',DRUGS.length],['term','略語・検査値',TERMS.length]].filter(function(t){ return t[0] !== 'dis' || ENCYC.length; }).map(function(t){""")
rep('''（全科目共通・'+DRUGS.length+'項目）。用量は見本です。''', '''（'+DRUGS.length+'項目）。用量は見本です。''')
rep('''（全科目共通・'+TERMS.length+'項目）。''', '''（'+TERMS.length+'項目）。''')

open(dst, 'w', encoding='utf8').write(s)
print('ok', len(s))
