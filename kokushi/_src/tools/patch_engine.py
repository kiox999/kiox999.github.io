# -*- coding: utf-8 -*-
"""専門医試験 演習（kiox999/senmoni）の index.html を、国試過去問 演習 用に書き換える。
使い方: python3 -I patch_engine.py <senmoniのindex.html> <出力index.html>
エンジンを更新したら、これを流し直せば国試版にも反映できる。
"""
import sys, re, os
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
     '<meta name="description" content="医師国家試験の過去問を、厚生労働省が公開した問題・正答・別冊画像で演習。全問に解説と選択肢ごとの理由、過去問から作った一問一答つき。第112回〜第120回を収録。">', 1)
rsub(r'<meta property="og:site_name" content="[^"]*">', '<meta property="og:site_name" content="国試過去問 演習">', 1)
rsub(r'<meta property="og:title" content="[^"]*">', '<meta property="og:title" content="国試過去問 演習 ─ 医師国家試験">', 1)
rsub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="医師国家試験の過去問を解説・一問一答つきで演習。登録不要・無料。">', 1)
rep('https://kiox999.github.io/senmoni/', 'https://kiox999.github.io/kokushi/', s.count('https://kiox999.github.io/senmoni/'))
rep('<meta name="apple-mobile-web-app-title" content="専門医演習">', '<meta name="apple-mobile-web-app-title" content="国試演習">')
rep('<title>専門医への演習</title>', '<title>国試過去問 演習</title>')
rep('Koubou.track("senmoni")', 'Koubou.track("kokushi")')

# ---- 端末内の保存キー・キャッシュ名を専門医試験と分ける（同じ kiox999.github.io の上で動くため） ----
s, n = re.subn(r"(['\"])board-", r"\1kokushi-", s)
assert n > 10, n

# ---- クラウド同期：専門医と同じ Firebase（Googleログイン）を使い、保存場所だけ分ける ----
# 同期本体は tools/ksync.py で書き換えたソースから作った sync.bundle.js（クラウドは users/<uid>/state/kokushi_global・kokushi）。
# リマインド通知は使わないので vapidKey は入れない
cfg = open(src.replace('index.html', 'firebase-config.js'), encoding='utf8').read()
cfg = re.sub(r",\s*/\*[^*]*?リマインド通知用.*?\*/\s*vapidKey:\s*\"[^\"]*\"", "", cfg, flags=re.S)
assert 'vapidKey' not in cfg and 'senmoni-board' in cfg
rep('<script src="firebase-config.js"></script>', '<script>\n' + cfg.strip() + '\n</script>')

# ---- ハブ（回を選ぶ画面） ----
rep('<div class="hubk">ORIGINAL QUESTIONS</div>\n  <h1>専門医への演習</h1>\n  <div class="hubsub">専門医レベルのオリジナル問題です。学会の試験問題や過去問ではありません。<br>科目を選んでください。学習の記録と段位は科目ごと、XPは全科目共通です。</div>',
    '<div class="hubk">NATIONAL MEDICAL LICENSING EXAM</div>\n  <h1>国試過去問 演習</h1>\n  <div class="hubsub">問題・正答・画像は厚生労働省の公開資料を加工して作成、解説と一問一答はカシオレ侍の作成です。回はひとつにまとめてあり、解く回は演習の画面で選べます。</div>')
rep('<span>全科目の事典を検索<small>内科・小児科・救急科の疾患と、薬剤・略語・検査値をまとめて調べられます</small></span>',
    '<span>薬剤・略語・検査値を調べる<small>解説に出てくる薬や略語、検査値の読み方をまとめて調べられます</small></span>')
rep('<div class="hubnote">科目は、右上の「科目切替」で変えられます。</div>',
    '<div class="hubnote">画面右上の「トップ」で、いつでもこの画面に戻れます。<br>出典：厚生労働省ホームページ「医師国家試験問題および正答について」（https://www.mhlw.go.jp/）を加工して作成。別冊の画像は、厚生労働省の掲載にあたり一部非公表・加工されています。解説・一問一答は厚生労働省が作成したものではありません。くわしくは <a href="terms.html">利用規約</a>・<a href="privacy.html">プライバシーポリシー</a>。</div>')
rep('title="科目を切り替える">科目切替</button>', 'title="トップの画面に戻る">トップ</button>')

# ---- お問い合わせ ----
rep("var SUBJ_NAME = {naika:'内科', shouni:'小児科', kyukyu:'救急科'};",
    "var SUBJ_NAME = {kokushi:'国試', k120:'第120回'};")
rep("subject: '[専門医演習] '", "subject: '[国試演習] '")
rep("from_name: '専門医への演習アプリ'", "from_name: '国試過去問 演習アプリ'")
rep("var where = d.qid ? ((SUBJ_NAME[d.subj]||d.subj)+' #'+d.qid)", "var where = d.qid ? ((SUBJ_NAME[d.subj]||d.subj)+' '+(window.BOARD_QLAB ? window.BOARD_QLAB(d.qid) : '#'+d.qid))")
rep("(qid ? (h(SUBJ_NAME[subj]||'')+' 問題 #'+qid+' について') : 'お問い合わせ')",
    "(qid ? ('問題 '+h(window.BOARD_QLAB ? window.BOARD_QLAB(qid) : '#'+qid)+' について') : 'お問い合わせ')")

# ---- 問題集はひとつ（第112〜120回をまとめ、演習の絞り込みで回を選ぶ）。分野の記号はQB準拠 ----
rsub(r"var SUBJECTS = \[\n.*?\n\];",
     """var CAT_KOKUSHI = {"消化管":"A","肝・胆・膵":"B","循環器":"C","代謝・内分泌":"D","腎":"E","免疫・膠原病":"F","血液":"G","感染症":"H","呼吸器":"I","神経":"J","中毒":"K","救急":"L","麻酔科":"M","医学総論":"N","小児科":"O","婦人科・乳腺外科":"P","産科":"Q","眼科":"R","耳鼻咽喉科":"S","整形外科":"T","精神科":"U","皮膚科":"V","泌尿器科":"W","放射線科":"X","公衆衛生":"公"};
var SUBJECTS = [
  {id:'kokushi', legacy:'kokushi-k120-v1', short:'国試', name:'医師国家試験 過去問', kicker:'112TH – 120TH', title:'国試過去問',
   exam:'医師国家試験', multi:'2つ選べ・3つ選べ', phStudy:'アスピリン、BNP', phSearch:'心房細動', sound:'k',
   desc:'第112〜120回（2018〜2026年）。回・ブロック・必修／総論／各論・一般／臨床・画像で絞り込めます。', total:3584, catLetter:CAT_KOKUSHI}
];""", 1, re.S)
rep("try{ var r = JSON.parse(localStorage.getItem(K)); if(r) for(var k in r) d[k]=r[k]; }catch(e){}",
    "try{ var r = JSON.parse(localStorage.getItem(K) || (SUBJ.legacy ? localStorage.getItem(SUBJ.legacy) : null)); if(r) for(var k in r) d[k]=r[k]; }catch(e){}   /* 回ごとに分けていた頃の第120回の記録を引き継ぐ */")
rep("  d.cats = d.cats.filter(function(c){ return CATS.indexOf(c) >= 0; });   /* 旧バージョンの分野名など無効値を除去 */",
    "  var nc0 = d.cats.length;\n  d.cats = d.cats.filter(function(c){ return CATS.indexOf(c) >= 0; });   /* 旧バージョンの分野名など無効値を除去 */\n  if(d.cats.length < nc0) d.cats = CATS.slice();   /* 分野の分け方が変わったときは全選択に戻す */")
rep("var id = (last && byId(last)) ? last : 'naika';", "var id = (last && byId(last)) ? last : SUBJECTS[0].id;")
rep("科目ごとに、1日に解く問題数の目標。", "1日に解く問題数の目標。")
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
    ("t:'科目を選ぶ画面',\n    b:'科目のカードを押すと、その科目の演習に入ります。'\n     +'学習の記録と段位は科目ごと、XPは全科目共通です。'",
     "t:'トップの画面',\n    b:'アプリを開くと最初に出る画面です。カードを押すと演習に入ります。'\n     +'回はひとつにまとめてあり、回・ブロック・必修／総論／各論・一般／臨床・画像で絞り込めます。'"),
    ("t:'全科目の事典を検索',\n    b:'内科・小児科・救急科の疾患と、薬剤・略語・検査値を科目をまたいでまとめて調べられます。'",
     "t:'薬剤・略語・検査値を調べる',\n    b:'解説に出てくる薬剤・略語・検査値をまとめて調べられます。'"),
    ("t:'1日の目標とリマインド通知',\n    b:'見出しを押すと開きます。1日の目標と、1日の切り替え時刻を決められます。'\n     +'リマインド通知は、その日1問も解いていないと届きます。'",
     "t:'1日の目標',\n    b:'見出しを押すと開きます。1日の目標と、1日の切り替え時刻を決められます。'"),
    ("t:'端末をまたいで引き継ぐ',\n    b:'ログインすると、記録を別の端末に引き継げます。'\n     +'その下の「お問い合わせ」からは、不具合や問題の誤りを報告できます。'",
     "t:'お問い合わせ',\n    b:'学習の記録はこの端末の中に保存されます。'\n     +'下の「お問い合わせ」からは、不具合や解説の誤りを報告できます。'"),
    ("b:'問題の関連知識を疾患ごとにまとめた事典です。'\n    +'関連する項目は親の項目の中にまとめてあります。各項目から、その疾患の問題だけを解くこともできます。'",
     "b:'医師国家試験出題基準（医学各論）に載っている疾患をまとめた事典です。A〜Cは出題基準の分類で、上のボタンで絞り込めます。'\n    +'関連する項目は親の項目の中にまとめてあります。各項目から、その疾患が出てくる問題だけを解くこともできます。'"),
]:
    rep(a, b)

# ---- エンジン本体 ----
# 問題番号の表示は「120A16」の形に
rep("function letterOf(c){ return CAT_LETTER[c] || '–'; }",
    "function letterOf(c){ return CAT_LETTER[c] || '–'; }\n"
    "function qLab(q){ return (q && q.lab) || ('#'+(q?q.id:'')); }\n"
    "window.BOARD_QLAB = function(id){ for(var i=0;i<QUESTIONS.length;i++) if(QUESTIONS[i].id===id) return QUESTIONS[i].lab||('#'+id); return '#'+id; };\n"
    "/* 問題文：症例の共通部分・本文・表の画像。上付き・下付きは <sup><sub> だけを通す */\n"
    "function richText(t){ return esc(t).replace(/&lt;(\\/?)(sup|sub|u)&gt;/g, '<$1$2>'); }\n"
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
rep("placeholder=\"キーワードまたは問題番号（例：'+SUBJ.phSearch+'、#123）\"", "placeholder=\"キーワードまたは問題番号（例：'+SUBJ.phSearch+'、119A37）\"")
rep("hits = QUESTIONS.filter(function(q){ return (q.stem+q.explanation", "hits = QUESTIONS.filter(function(q){ return ((q.case||'')+q.stem+(q.choices||[]).join(' ')+q.explanation")

# 問題の種類：必修・一般・臨床、ブロック
rep("""function matchesQtype(q){
  if(!S.qtype || S.qtype==='all') return true;
  var qt = q.qtype || 'general';
  return qt === S.qtype;
}""", """/* 絞り込み：回・ブロック・必修・問題の形・画像。同じ行の中は「どれか」、行どうしは「かつ」 */
function qForm(q){ return q.calc ? 'calc' : q.case ? 'long' : 'short'; }
/* 区分：必修（B・E）／医学総論（C・F）／医学各論（A・D）。一般・臨床：症例文があれば臨床 */
function qSec(q){ return q.hisshu ? 'h' : (q.blk === 'C' || q.blk === 'F') ? 's' : 'k'; }
function qKind(q){ return (q.case || q.qtype === 'clinical') ? 'r' : 'i'; }
function matchesQtype(q){
  if(S.kais && S.kais.length && S.kais.indexOf(q.kai) < 0) return false;
  if(S.blocks && S.blocks.length && S.blocks.indexOf(q.blk) < 0) return false;
  if(S.secs && S.secs.length && S.secs.indexOf(qSec(q)) < 0) return false;
  if(S.kinds && S.kinds.length && S.kinds.indexOf(qKind(q)) < 0) return false;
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
  if(S.hs){ S.secs = S.hs === 'only' ? ['h'] : ['s','k']; delete S.hs; }
  if(S.forms && (S.forms.indexOf('general') >= 0)){ S.forms = S.forms.filter(function(x){ return x !== 'general'; }); }
  h += multiRow('区分', 'secs', [['h','必修'],['s','医学総論'],['k','医学各論']]);
  h += multiRow('一般・臨床', 'kinds', [['i','一般問題'],['r','臨床問題']]);
  h += multiRow('問題の形', 'forms', [['short','短文'],['long','長文（連問）'],['calc','計算']]);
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
.kstem u,.kcase u{text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:4px}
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

# 事典：疾患は医師国家試験出題基準（医学各論）に載っているものだけ。A/B/Cの分類を付ける
rep("""     + [['dis','疾患',ENCYC.length],['drug','薬剤',DRUGS.length],['term','略語・検査値',TERMS.length]].map(function(t){""",
    """     + [['dis','疾患',ENCYC.length],['drug','薬剤',DRUGS.length],['term','略語・検査値',TERMS.length]].filter(function(t){ return t[0] !== 'dis' || ENCYC.length; }).map(function(t){""")
rep('''（全科目共通・'+DRUGS.length+'項目）。用量は見本です。''', '''（'+DRUGS.length+'項目）。用量は見本です。''')
rep('''（全科目共通・'+TERMS.length+'項目）。''', '''（'+TERMS.length+'項目）。''')

# ---- Curtain mode は廃止（ボタンを消し、保存済みの設定も切る） ----
rep("""     + '<button class="shadowtog'+(S.curtain?' on':'')+'" data-curtain="1" style="margin-top:8px">'
     +   '<span class="stg"><b>Curtain mode<span class="shtag">XP ×1.0〜2.0</span></b><span>臨床問題の問題文を、2〜3回に分けて表示します。第1幕だけで正解を絞り込める問題を選んであります。途中で解答すると、得点と減点の両方に倍率がかかります（第1幕 ×2.0、第2幕 ×1.5、全文 ×1.0）。全文を表示するまで「自信なし」は選べません</span></span>'
     +   '<span class="sw"><i></i></span>'
     + '</button>'
     + '<div class="hardnote">3つのモードは、同時に1つだけ使えます。</div>'""",
"""     + '<div class="hardnote">2つのモードは、同時に1つだけ使えます。</div>'""")
rep("""  if(S.curtain) h += '</div><div class="sub" style="margin:-8px 0 14px">Curtain mode では、区切りを設定した臨床問題だけを出題します</div><div>';
""", """  if(S.curtain){ S.curtain = 0; save(); }
""")

# ---- Trick mode：毎問、選択肢を1つだけ作った選択肢に差し替える ----
# 誤答肢は作った誤答肢と、正答肢は作った正答肢と入れ替えるので、正解の記号は変わらない。
rep("function curQ(){", """/* Trick mode：q.trick = [{l:'c', s:'-'|'+', t:'差し替える文', w:'理由'}]。どれを使うかは問題ごとに1度だけ決めて保存する */
function trickOf(q, s){
  if(!s || !s.trick || s.exam || s.tut || !q || q.calc || !q.trick || !q.trick.length) return null;
  s.tsw = s.tsw || {};
  if(s.tsw[q.id] === undefined){ s.tsw[q.id] = Math.floor(Math.random() * q.trick.length); save(); }
  var t = q.trick[s.tsw[q.id]] || q.trick[0];
  var oi = 'abcdefghij'.indexOf(t.l);
  return (oi >= 0 && oi < (q.choices||[]).length) ? {oi:oi, l:t.l, t:t.t, w:t.w, ok:t.s === '+'} : null;
}
function choiceText(q, oi, s){ var tk = trickOf(q, s); return (tk && tk.oi === oi) ? tk.t : q.choices[oi]; }
function trickCard(q, s, toDisp){
  var tk = trickOf(q, s); if(!tk) return '';
  return '<div class="trickcard"><div class="trickhd">Trick：'+toDisp([tk.l])+' を差し替えていました</div>'
       + '<div class="trickrow"><span class="tricklab">出題した文</span>'+esc(tk.t)+'<span class="trickok">'+(tk.ok?'正答の選択肢':'正答ではない選択肢')+'</span></div>'
       + '<div class="trickrow"><span class="tricklab">元の選択肢</span>'+esc(q.choices[tk.oi])+'</div>'
       + (tk.w ? '<div class="trickwhy">'+esc(tk.w)+'</div>' : '') + '</div>';
}
function curQ(){""")
rep("""    h += '<button class="'+cls+'" data-l="'+L+'"><span class="head"><span class="mk">'+DL+'</span><span class="tx">'+esc(q.choices[oi])+(s.revealed&&isKinki(q,L)?'<span class="kinki">禁忌</span>':'')+'</span></span>';
    if(s.revealed && q.notes && q.notes[L]) h += '<span class="cnote">'+esc(q.notes[L])+'</span>';""",
"""    var tkq = trickOf(q, s), tkHit = !!(tkq && tkq.oi === oi);
    h += '<button class="'+cls+'" data-l="'+L+'"><span class="head"><span class="mk">'+DL+'</span><span class="tx">'+esc(choiceText(q, oi, s))+(s.revealed&&tkHit?'<span class="tricktag">Trick</span>':'')+(s.revealed&&!tkHit&&isKinki(q,L)?'<span class="kinki">禁忌</span>':'')+'</span></span>';
    if(s.revealed && tkHit && tkq.w) h += '<span class="cnote">'+esc(tkq.w)+'</span>';
    else if(s.revealed && q.notes && q.notes[L]) h += '<span class="cnote">'+esc(q.notes[L])+'</span>';""")
rep("""  if(s.revealed){
    h += pointCard(q.explanation, q.exl);""", """  if(s.revealed){
    h += trickCard(q, s, toDisp);
    h += pointCard(q.explanation, q.exl);""")
rep("chicken:!!S.chicken, curtain:!!S.curtain,", "chicken:!!S.chicken, curtain:false, trick:!!S.trick,")
rep("""  if(ok && s.chicken) shMult *= 2.0;           /* Chicken mode は選び直せない難しさぶん高め */""", """  if(ok && s.chicken) shMult *= 2.0;           /* Chicken mode は選び直せない難しさぶん高め */
  if(ok && s.trick && trickOf(q, s)) shMult *= 1.3;   /* Trick mode の正解は1.3倍 */""")
rep("""  var hardOn = (S.shadow ? 1 : 0) + (S.chicken ? 1 : 0) + (S.curtain ? 1 : 0);""",
    """  var hardOn = (S.shadow ? 1 : 0) + (S.chicken ? 1 : 0) + (S.trick ? 1 : 0);""")
rep("""     +   (S.curtain ? '<span class="hardnow">Curtain</span>' : '')""", """     +   (S.trick ? '<span class="hardnow">Trick</span>' : '')""")
rep("""     + '<div class="hardnote">2つのモードは、同時に1つだけ使えます。</div>'""",
"""     + (!QUESTIONS.some(function(q){ return q.trick; }) ? '' : '<button class="shadowtog'+(S.trick?' on':'')+'" data-trick="1" style="margin-top:8px">'
     +   '<span class="stg"><b>Trick mode<span class="shtag">XP ×1.3</span></b><span>どの問題も、選択肢が1つだけ別の文に差し替わります。誤りの選択肢は別の誤り、正しい選択肢は別の正しい文になるので、覚えた答えの記号では解けません。差し替えた選択肢は解答後に示します</span></span>'
     +   '<span class="sw"><i></i></span>'
     + '</button>')
     + '<div class="hardnote">XX mode と Chicken mode は同時に1つだけ使えます。'+(QUESTIONS.some(function(q){ return q.trick; })?'Trick mode はどちらとも組み合わせられます。':'')+'</div>'""")
rep("""    var crt = t.closest('[data-curtain]');""", """    var trk = t.closest('[data-trick]'); if(trk){ S.trick = S.trick ? 0 : 1; save(); renderHome(); return; }
    var crt = t.closest('[data-curtain]');""")
rep("""+'「難易度を上げる」では XX mode・Chicken mode・Curtain mode を選べます。' },""", """+'「難易度を上げる」では XX mode・Chicken mode・Trick mode を選べます。' },""")
rep("/* ---- Curtain mode ---- */", """/* ---- Trick mode ---- */
.trickcard{border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin:4px 0 14px;background:var(--card)}
.trickhd{font:700 13px var(--sans);color:var(--accent);margin-bottom:8px}
.trickrow{font:400 14px/1.7 var(--sans);margin-bottom:4px}
.tricklab{display:inline-block;font:600 11px var(--sans);color:var(--soft);min-width:5.5em;margin-right:6px}
.trickok{display:inline-block;font:700 11px var(--sans);margin-left:8px;padding:1px 7px;border-radius:99px;background:var(--accentSoft);color:var(--accent)}
.trickwhy{font:400 13px/1.7 var(--sans);color:var(--soft);margin-top:6px}
.tricktag{display:inline-block;font:700 10.5px var(--sans);margin-left:8px;padding:1px 7px;border-radius:99px;background:var(--accentSoft);color:var(--accent);vertical-align:2px}
/* ---- Curtain mode ---- */""")

# ---- 下線（<u>）：一覧・検索では印を外した文を使う ----
rep("function richText(t){", "function plainStem(q){ return q._plain || (q._plain = String(q.stem||'').replace(/<\\/?(u|sub|sup)>/g, '')); }\nfunction richText(t){")
for a, b in [("esc(q.stem.slice(", "esc(plainStem(q).slice("), ("(q.stem.length>", "(plainStem(q).length>"),
             ("q.stem+(q.choices||[]).join(' ')", "plainStem(q)+(q.choices||[]).join(' ')"), ("[q.stem, (q.choices||[]).join(' ')", "[plainStem(q), (q.choices||[]).join(' ')")]:
    rep(a, b, s.count(a))

# ---- 事典：出題基準の分類（A/B/C）の印と絞り込み ----
rep("""    h += '<div class="sub" style="margin-bottom:12px">問題の関連知識を疾患ごとにまとめています（全'+ENCYC.length+'項目）。</div><button class="xencgo" type="button" id="xencGo">全科目の事典を検索 ›</button>';""",
    """    h += '<div class="sub" style="margin-bottom:8px">医師国家試験出題基準（医学各論）に載っている疾患をまとめています（全'+ENCYC.length+'項目）。</div>'
       + '<div class="lvlegend"><span><b class="enlv lva">A</b>ランクA：頻度が高く、緊急の対応が必要なもの</span><span><b class="enlv lvb">B</b>ランクB：臨床研修で経験すべきもの</span><span><b class="enlv lvc">C</b>ランクC：研修の範囲を超え、病名を思い浮かべられればよいもの</span></div>'
       + '<div class="enidxlab">ランクで絞る</div><div class="chiprow lvrow" id="stlv">' + [['','すべて'],['a',''],['b',''],['c','']].map(function(x){
           var n = x[0] ? ENCYC.filter(function(e){ return !e.p && e.lv === x[0]; }).length : 0;
           return '<button class="chip'+(studyLv===x[0]?' on':'')+'" data-slv="'+x[0]+'">'+(x[0]?'<b class="enlv lv'+x[0]+'">'+x[0].toUpperCase()+'</b>':'')+x[1]+(n?' '+n:'')+'</button>';
         }).join('') + '</div>';""")
rep("var studyQ = '', studyCat = '', studyOpen = null, studyChildOpen = null, studyChipLeft = 0;",
    "var studyQ = '', studyCat = '', studyOpen = null, studyChildOpen = null, studyChipLeft = 0, studyLv = '';")
rep("""    else if(studyCat && catOf(e) !== studyCat) return;
    if(!q){ out.push(e); return; }""", """    else if(studyCat && catOf(e) !== studyCat) return;
    if(studyTab==='dis' && studyLv && e.lv !== studyLv) return;
    if(!q){ out.push(e); return; }""")
rep("""    var sc = ev.target.closest('[data-scat]');
    if(sc){""", """    var slv = ev.target.closest('[data-slv]');
    if(slv){ studyLv = slv.dataset.slv; studyOpen = null; studyGyo = ''; studyIni = '';
      Array.prototype.forEach.call(document.querySelectorAll('#stlv .chip'), function(b2){ b2.classList.toggle('on', b2.dataset.slv === studyLv); });
      refreshStudyResults(); return; }
    var sc = ev.target.closest('[data-scat]');
    if(sc){""")
rep("""       +   (studyTab==='dis' ? '<span class="encat">'+esc(letterOf(e.c))+'</span>' : '')""",
    """       +   (studyTab==='dis' && e.lv ? '<span class="enlv lv'+e.lv+'" title="出題基準のランク">'+e.lv.toUpperCase()+'</span>' : '')
       +   (studyTab==='dis' ? '<span class="encat encatn">'+esc(e.c)+'</span>' : '')""")
rep(".enab{", """.enlv{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;margin-left:6px;border-radius:50%;font:700 11px/1 var(--sans);flex:none;color:#fff;background:var(--soft)}
.enlv.lva{background:#c0392b}.enlv.lvb{background:#b7791f}.enlv.lvc{background:#8a8f98}
.chip .enlv{margin:0 5px 0 0;width:16px;height:16px;font-size:9.5px;vertical-align:-3px}
.encatn{font:600 10.5px var(--sans);color:var(--soft);background:none;border:1px solid var(--line);white-space:nowrap}
.lvlegend{display:flex;flex-direction:column;gap:3px;margin:0 2px 8px;font:400 12px/1.5 var(--sans);color:var(--soft)}
.lvlegend span{display:flex;align-items:center;gap:6px}.lvlegend .enlv{margin-left:0;width:18px;height:18px;font-size:10px}
.lvrow{margin-bottom:10px}
.enidxlab{font:700 11.5px var(--sans);color:var(--soft);margin:2px 2px 6px;letter-spacing:.04em}
.enab{""")

# 事典の分野の絞り込み：分野の記号（A｜）はランクのA/B/Cとまぎらわしいので、名前だけにする
rep("""(studyTab==='dis'?esc(letterOf(cc))+'｜':'')+esc(cc)+' '+n""", """esc(cc)+' '+n""")

# 新しい版の Service Worker に切り替わったら、1回だけ読み込み直して新しい問題データを使う
rep('''navigator.serviceWorker.register("sw.js").catch(function(){}); }); }''', '''navigator.serviceWorker.register("sw.js").catch(function(){}); }); var hadSW = !!navigator.serviceWorker.controller, swReloaded = false; navigator.serviceWorker.addEventListener("controllerchange", function(){ if(hadSW && !swReloaded){ swReloaded = true; location.reload(); } }); }''')

# 事典の索引に見出しをつけ、ランク・分野・頭文字のどれを選ぶ欄かを分かるようにする
rep("""  h += '<div class="scrollwrap"><div class="chiprow chipscroll" id="stcat">'""", """  if(studyTab==='dis') h += '<div class="enidxlab" style="margin-top:4px">分野で絞る</div>';
  h += '<div class="scrollwrap"><div class="chiprow chipscroll" id="stcat">'""")
rep("""    h += '<div class="engyobar">' + gyos.map(""", """    h += '<div class="enidxlab">名前の頭文字で探す</div><div class="engyobar">' + gyos.map(""")

# 国試では略語・検査値の一覧は使わないので外す（疾患と薬剤だけにする）
rep("var TERMS = (REF.terms||[]).map(", "var TERMS = [].map(")
rep(".filter(function(t){ return t[0] !== 'dis' || ENCYC.length; })", ".filter(function(t){ return (t[0] !== 'dis' || ENCYC.length) && t[0] !== 'term'; })")
rep("    (R.terms||[]).forEach(function(t){", "    [].forEach(function(t){")
rep("SUBJECTS.concat([XREF.drug, XREF.term])", "SUBJECTS.concat([XREF.drug])")
rep("薬剤・略語・検査値を調べる<small>解説に出てくる薬や略語、検査値の読み方をまとめて調べられます</small>", "薬剤を調べる<small>解説に出てくる薬をまとめて調べられます</small>")
rep("""t:'薬剤・略語・検査値を調べる',
    b:'解説に出てくる薬剤・略語・検査値をまとめて調べられます。' },""", """t:'薬剤を調べる',
    b:'解説に出てくる薬剤をまとめて調べられます。' },""")

# 薬剤は国試向けに「薬の種類」ごとの項目にする（data/ref.js は drug/build_ref.py が作る）。
# 一般名は国試の問題に出たものだけを ab に入れ、検索用の別名は al に入れる（画面には出さない）
rep("""  var keys = [d.n].concat(br, d.ab||[]);
  var nl = d.nl || [];
  return { n:d.n, c:d.c, g:d.g, k:d.k, b:d.b, kind:'drug', chk:d.chk, rel:d.rel||[], br:br, abl:d.ab||[],
           ab:(d.ab||[]).join('・'), y:(br.length ? '商品名：'+br.join('、') : ''),""", """  var keys = [d.n].concat(br, d.ab||[], d.al||[]);
  var nl = d.nl || [];
  return { n:d.n, c:d.c, g:d.g, k:d.k, b:d.b, kind:'drug', chk:d.chk, rel:d.rel||[], br:br, abl:d.ab||[],
           ab:'', y:(d.ab||[]).join('、')||d.c||'', sk:keys.join(' '),""")
rep("    var ab = (e.ab||'').toLowerCase();", "    var ab = ((e.ab||'')+(e.sk?' '+e.sk:'')).toLowerCase();")
rep("    var head = re ? (re.test(e.n) || re.test(e.ab||'')) :", "    var head = re ? (re.test(e.n) || re.test((e.ab||'')+' '+(e.sk||''))) :")
rep("""(/薬の種類/.test(e.c||'') ? '主な薬（一般名）' : '別名・略称')""", """'国試に出た一般名'""")
rep("""    if(!noQuiz) h += '<div class="dclass">'+esc(e.c)+'</div>';""", """    if(!noQuiz && e.y !== e.c) h += '<div class="dclass">'+esc(e.c)+'</div>';""")
rep("""一般名・商品名・略称のどれでも探せます（'+DRUGS.length+'項目）。用量は見本です。実際の投与は最新の添付文書で確認してください。""",
    """国試の書き方にあわせて、薬の種類（第3世代セフェム、ループ利尿薬など）ごとにまとめています（'+DRUGS.length+'項目）。国試の問題に一般名で出た薬は、その名前も載せています。""")
rep("""'一般名・商品名で探す（例：ボスミン、ST合剤）'""", """'薬の種類・一般名で探す（例：セフェム、フロセミド）'""")
rep("""      items.push({ s:XREF.drug, n:d.n, k:d.k, ab:ab.join('・'), y:(br.length ? '商品名：'+br.join('、') : ''), c:d.c, g:d.g, p:'', b:d.b||'', nq:0,""",
    """      items.push({ s:XREF.drug, n:d.n, k:d.k, ab:'', y:ab.join('、')||d.c||'', c:d.c, g:d.g, p:'', b:d.b||'', nq:0,""")
rep("""                   key:(d.n+' '+br.join(' ')+' '+ab.join(' ')).toLowerCase(), plain:xPlain(d.b||'') });""",
    """                   key:(d.n+' '+br.join(' ')+' '+ab.join(' ')+' '+(d.al||[]).join(' ')).toLowerCase(), plain:xPlain(d.b||'') });""")

# PC の2分割表示では右の本文にランクと分野を出す（左の一覧の印は、開いた項目の本文の横からは見えないため）
rep("""  h += '<div data-hl="'+esc(e.n)+'">';
  encycSecs(e.b)""", """  if(e.kind !== 'drug' && ENCYC.indexOf(e) >= 0 && (e.lv || e.c))
    h += '<div class="enmeta">'+(e.lv ? '<span class="enlv lv'+e.lv+'">'+e.lv.toUpperCase()+'</span><span>ランク'+e.lv.toUpperCase()+'</span>' : '')+(e.c ? '<span class="encat encatn">'+esc(e.c)+'</span>' : '')+'</div>';
  h += '<div data-hl="'+esc(e.n)+'">';
  encycSecs(e.b)""")
rep(".lvrow{margin-bottom:10px}", """.lvrow{margin-bottom:10px}
.enmeta{display:none;align-items:center;gap:6px;margin:-4px 0 14px;font:600 12.5px var(--sans);color:var(--soft)}
.enmeta .enlv{margin-left:0}.enmeta .encat{margin-left:8px}""")
rep("""  #studyResults .encard.open>.enbody>*{max-width:1040px}""", """  #studyResults .encard.open>.enbody>*{max-width:1040px}
  #studyResults .encard.open>.enbody>.enmeta,#xenc .encard.open>.enbody>.enmeta{display:flex}""")

# 古い回の問題で、出題当時と今とで正答が食い違うものに注意書きを出す（q.old）
rep("function pointCard(t, more){", """function oldCard(q){
  return q && q.old ? '<div class="pointcard oldcard"><div class="tag">現在の医療との違い</div><p>'+esc(q.old)+'</p></div>' : '';
}
function pointCard(t, more){""")
rep("    h += pointCard(q.explanation, q.exl);", "    h += oldCard(q) + pointCard(q.explanation, q.exl);", 2)
rep(".lvrow{margin-bottom:10px}", """.lvrow{margin-bottom:10px}
.oldcard{background:#fff7e6;border-color:#f0c36d}.oldcard .tag{color:#9a6700}
[data-theme=dark] .oldcard{background:#3a2e14;border-color:#7a5a1a}[data-theme=dark] .oldcard .tag{color:#f0c36d}""")

# 科目が1つなので、科目選択の画面（ハブ）は出さず、開いたらすぐ国試の演習に入る。
# 右上の「トップ」はカシオレ工房のトップへのリンクにする
rep("if(!want){ try{ want = localStorage.getItem(SKEY); }catch(e){} }",
    "if(!want){ try{ want = localStorage.getItem(SKEY); }catch(e){} }\nif(!want || !byId(want)) want = SUBJECTS[0].id;   /* 科目が1つなので選択画面を出さない */")
rep("""document.getElementById('subjBtn').addEventListener('click', function(){
  try{ localStorage.removeItem(SKEY); }catch(err){}
  if(location.search){ location.replace(location.pathname); return; }
  location.reload();
});""", """document.getElementById('subjBtn').addEventListener('click', function(){ location.href = 'https://kiox999.github.io/'; });""")
rep('title="トップの画面に戻る">トップ</button>', 'title="カシオレ工房のトップへ">工房へ</button>')
rep("""      b = document.getElementById('subjBtn'); if(b) b.click();   /* 科目のホーム → 科目選択 */""",
    """      /* ホームより前の画面はない（科目選択の画面は使わない） */""")
rep("""  { tab:'home', sel:'#subjBtn', t:'トップに戻る',
    b:'「トップ」を押すと、最初の画面に戻ります。解く回は、演習の画面の絞り込みで選べます。'
     +'スマホでは、左端からのスワイプでも前の画面に戻れます。' },""",
    """  { tab:'home', sel:'#subjBtn', t:'カシオレ工房へ',
    b:'右上の「工房」でカシオレ工房のトップへ。解く回は、演習の画面の絞り込みで選べます。'
     +'スマホでは、左端からのスワイプでも前の画面に戻れます。不具合や誤りは、設定タブの「お問い合わせ」へ。' },""")
import re as _re
_m = _re.search(r"  \{ tab:'hub', sel:'#hubCards'.*?(?=  \{ tab:'home', sel:null, t:'準備ができました')", s, _re.S)
assert _m; s = s[:_m.start()] + s[_m.end():]
rep("""     + '<p>詳しくは <a href="terms.html">利用規約</a> と""", """     + '<p><b>出典。</b>問題・正答・画像は、厚生労働省ホームページ「医師国家試験問題および正答について」の公開資料を加工して作成しています（公共データ利用規約 第1.0版に基づく利用。別冊の画像は、厚生労働省の掲載にあたり一部非公表・加工されています）。解説と一問一答はカシオレ侍の作成です。</p>'
     + '<p>詳しくは <a href="terms.html">利用規約</a> と""")
rep("""    var tabs = document.getElementById('tabs'); if(!tabs || !window.BOARD_SUBJECTS) return;""",
    """    var tabs = document.getElementById('tabs'); if(!tabs || !window.BOARD_SUBJECTS || window.BOARD_SUBJECTS.length < 2) return;""")

# 国試の難易度：正答率92%以上=易、75%未満=難（合否を分けるのが中）
rep("var QSTAT_MIN = 30, QSTAT_EASY = 0.80, QSTAT_HARD = 0.50;", "var QSTAT_MIN = 30, QSTAT_EASY = 0.92, QSTAT_HARD = 0.75;")
rep("正答率 80%以上→easy、50%未満→hard", "正答率 92%以上→easy、75%未満→hard")
# 複数の正解が認められた問題（alt）：別解の肢も正解の色で示す
rep("function catLabel(c){", "function okL(q, L){ return q.correct.indexOf(L)>=0 || (q.alt||[]).some(function(a){ return a.indexOf(L)>=0; }); }\nfunction catLabel(c){")
rep("      if(q.correct.indexOf(Lt)>=0) cls += ' ok';", "      if(okL(q, Lt)) cls += ' ok';")
rep("      if(q.correct.indexOf(L)>=0) cls += ' ok';\n      else if(s.picked.indexOf(L)>=0) cls += ' ng';", "      if(okL(q, L)) cls += ' ok';\n      else if(s.picked.indexOf(L)>=0) cls += ' ng';")
# 効果音：専門医とは別の作り（tools/snd_k.js）を使う
rep("lp.frequency.value = (SUBJ.sound === 'c' ? 3000", "lp.frequency.value = (SUBJ.sound === 'k' ? 3400 : SUBJ.sound === 'c' ? 3000")
rep("var SND = (SUBJ.sound === 'c')", open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'snd_k.js'), encoding='utf8').read() + "var SND = (SUBJ.sound === 'k') ? SND_K : (SUBJ.sound === 'c')")
# 事典：禁忌を赤で強調（「禁忌・注意：」の見出しと直後の箇条書き、本文中の「禁忌」の語）
rep("    var before = content.slice(last, m.index).trim();\n    if(before) html += '<p>'+fmt(before)+'</p>';\n    html += m[1] === 'TABLE' ? blockTableHtml(m[2], fmt) : blockListHtml(m[2], fmt);",
    "    var before = content.slice(last, m.index).trim();\n    var kk = m[1] === 'LIST' && /禁忌[^：:。]{0,8}[：:]$/.test(before);\n    if(before) html += '<p>'+fmt(before)+'</p>';\n    var bh = m[1] === 'TABLE' ? blockTableHtml(m[2], fmt) : blockListHtml(m[2], fmt);\n    html += kk ? bh.replace('<div class=\"ddlist\">', '<div class=\"ddlist kk\">') : bh;")
rep("  if(rest) html += '<p>'+fmt(rest)+'</p>';\n  return html;\n}",
    "  if(rest) html += '<p>'+fmt(rest)+'</p>';\n  /* タグの外にある「禁忌」の語を赤くする */\n  return html.replace(/(^|>)([^<]*)/g, function(_, a, t){ return a + t.replace(/禁忌/g, '<b class=\"kkw\">禁忌</b>'); });\n}")
rep(".ddlist li{margin:2px 0}", ".ddlist li{margin:2px 0}\n.kkw{color:var(--bad);font-weight:700}\n.ddlist.kk li, .kkblk .ddlist li, .kkblk p{color:var(--bad)}\n.ddlist.kk li::marker, .kkblk li::marker{color:var(--bad)}\n.enlabel.kk{background:var(--bad);color:#fff}")
L0 = "if(sec.label) h += '<div class=\"enlabel\">'+esc(sec.label)+'</div>';"
L1 = "var kk = /禁忌/.test(sec.label || ''); if(sec.label) h += '<div class=\"enlabel'+(kk ? ' kk' : '')+'\">'+esc(sec.label)+'</div>'; if(kk) h += '<div class=\"kkblk\">';"
for body in ["h += renderContentWithTable(sec.text);   /* [TABLE]記法を表として描画 */", "h += renderContentWithTable(sec.text);\n        });", "h += xContent(sec.text);"]:
    ind = None
    for m in re.finditer(re.escape(L0) + r"\n(\s*)" + re.escape(body), s):
        ind = m.group(1)
    assert ind is not None, body
    s = s.replace(L0 + "\n" + ind + body, L1 + "\n" + ind + body.replace("sec.text);", "sec.text); if(kk) h += '</div>';", 1), 1)
# 暗記ポイントを箇条書きで表示（tools/point_list.js）
rep("function pointCard(t, more){\n  var sp=more ? [t, more] : splitPoint(t);\n  var h='<div class=\"pointcard\"><div class=\"tag\">ここだけ暗記ポイント</div><p>'+esc(sp[0])+'</p></div>';",
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'point_list.js'), encoding='utf8').read() + "function pointCard(t, more){\n  var sp=more ? [t, more] : splitPoint(t);\n  var h='<div class=\"pointcard\"><div class=\"tag\">ここだけ暗記ポイント</div>'+pointBody(sp[0])+'</div>';")
rep(".ddlist li{margin:2px 0}", ".ddlist li{margin:2px 0}\n.pointcard .ptitle{font-weight:700;margin:2px 0 4px}\n.pointcard .plist{margin:0;padding-left:1.25em}\n.pointcard .plist li{margin:3px 0}\n.pointcard .plist ul{margin:2px 0 0;padding-left:1.1em}\n.pointcard .plead{font-weight:600}")
# 国試では正答率の集計（qstats）を使わないので、データの取り扱いの説明からも外す
rep('、各問題に初めて答えたときの正誤が、誰の回答かわからない形で問題ごとの正答率の集計に使われます（メモの写真は同期されません）。', 'ます（メモの写真は同期されません）。')
# 事典：過去問で問われたところを太字に（tools/kako.js）
rep("function mark(s){", open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kako.js'), encoding='utf8').read() + "function mark(s){")
rep("    h += renderContentWithTable(sec.text); if(kk) h += '</div>';   /* [TABLE]記法を表として描画 */", "    h += kakoBold(renderContentWithTable(sec.text), e); if(kk) h += '</div>';   /* [TABLE]記法を表として描画 */")
rep("          h += renderContentWithTable(sec.text); if(kk) h += '</div>';", "          h += kakoBold(renderContentWithTable(sec.text), ent); if(kk) h += '</div>';")
rep("      h += xContent(sec.text); if(kk) h += '</div>';", "      h += kakoBold(xContent(sec.text), it); if(kk) h += '</div>';")
rep(".ddlist li{margin:2px 0}", ".ddlist li{margin:2px 0}\nb.kako{font-weight:800;color:inherit}")
# 事典の穴埋め記号 {{…}} は長いもの（40字超）もあるので、120字まで外す（外れないと { } がそのまま出る）
if "[^{}]{1,40}" in s: rep("[^{}]{1,40}", "[^{}]{1,120}", 3)   # 専門医側ですでに直っていれば何もしない
# 事典：検索したときは、関連項目（子）も親の中に隠さず、それ自体を結果に出す
rep("    var top = (e.p && studyTab==='dis') ? (ENCYC.filter(function(x){ return x.n === e.p; })[0] || e) : e;",
    "    var top = (e.p && studyTab==='dis' && !studyQ.trim()) ? (ENCYC.filter(function(x){ return x.n === e.p; })[0] || e) : e;")
# 事典の検索：剥/剝・嚢/囊・頚/頸などの字体の違いを同じとみなす
rep("function studyList(){\n  var q = studyQ.trim().toLowerCase();",
    "function nzk(s){ return String(s).replace(/剝/g,'剥').replace(/囊/g,'嚢').replace(/頚/g,'頸').replace(/[〈〉]/g,''); }\nfunction studyList(){\n  var q = nzk(studyQ.trim().toLowerCase());")
rep("    var nm = e.n.toLowerCase();\n    var ab = ((e.ab||'')+(e.sk?' '+e.sk:'')).toLowerCase();",
    "    var nm = nzk(e.n.toLowerCase());\n    var ab = nzk(((e.ab||'')+(e.sk?' '+e.sk:'')).toLowerCase());")
rep("    var body = stripMark(e.b);\n    if(re ? re.test(body) : body.toLowerCase().indexOf(q) >= 0) rest.push(e);",
    "    var body = nzk(stripMark(e.b));\n    if(re ? re.test(body) : body.toLowerCase().indexOf(q) >= 0) rest.push(e);")
# 事典の検索：項目名の完全一致 → 名前に含む（短い名前から） → 略称・別名の順に並べる
rep("  if(!q) out.sort(encCompare);   /* 検索していないときは50音順（欧文が先） */",
    "  if(!q) out.sort(encCompare);   /* 検索していないときは50音順（欧文が先） */\n"
    "  else {\n"
    "    var sc = function(e){ var n = nzk(e.n.toLowerCase()), b = n.replace(/[（(].*$/, ''); return (n === q || b === q || b.split('・').indexOf(q) >= 0) ? 0 : n.indexOf(q) >= 0 ? 1 : 3; };\n"
    "    out = out.map(function(e, i){ return [sc(e), i, e]; }).sort(function(a, b){ return a[0] - b[0] || (a[0] === 1 ? a[2].n.length - b[2].n.length : 0) || a[1] - b[1]; }).map(function(x){ return x[2]; });\n"
    "  }")
# 「答えだけ見る」：解答せずに正解と解説を開く。成績・XP・コンボ・復習には残さない（res に peek:true で記録）
rep("function submitAnswer(bet){",
    "function peekAnswer(){\n"
    "  var s=S.session, q=curQ(); if(!s||!q||s.revealed||s.exam) return;\n"
    "  s.hist = s.hist || {}; s.hist[s.i] = s.picked.slice();\n"
    "  s.pendPick = null; s.pendOpen = null; s.mapPage = null;\n"
    "  s.revealed = true; s.lastGain = null;\n"
    "  s.res.push({ id:q.id, ok:false, peek:true, sec:0 });\n"
    "  save(); renderQuiz();\n"
    "}\n"
    "function submitAnswer(bet){")
rep("         }).join('')\n       + '</div></div>';\n    }\n  }",
    "         }).join('')\n       + '</div>'+(s.tut ? '' : '<button class=\"peekbtn\" data-peek=\"1\">答えだけ見る</button>')+'</div>';\n    }\n  }")
rep("    if(bt && !s.revealed && !bt.disabled){ submitAnswer(bt.dataset.bet); return; }",
    "    if(bt && !s.revealed && !bt.disabled){ submitAnswer(bt.dataset.bet); return; }\n    if(e.target.closest('[data-peek]')){ peekAnswer(); return; }")
# 答えを見ただけのときの表示
rep("  if(pastView){\n    var px = s.res[s.i];",
    "  var lastR = s.res[s.res.length-1];\n"
    "  var peekNow = s.revealed && !pastView && lastR && lastR.peek, peekPast = pastView && s.res[s.i] && s.res[s.i].peek;\n"
    "  if(peekNow || peekPast){\n"
    "    h += '<div class=\"banner pk\"><div class=\"glyph\">－</div><div style=\"flex:1\"><b>答えを表示</b><div class=\"m\">正解: '+toDisp(q.correct)+' ／ '+esc(catLabel(q.category))+' ／ '+qLab(q)+'</div></div></div>';\n"
    "  } else if(pastView){\n    var px = s.res[s.i];")
rep("    var nOk = s.res.filter(function(x){ return x.ok; }).length;\n    h += '<details class=\"exmap qmap\"'+(s.mapClosed?'':' open')+'><summary>解答状況（○ '+nOk+' ／ ✕ '+(s.res.length-nOk)+'）</summary>';",
    "    var nOk = s.res.filter(function(x){ return x.ok; }).length, nPk = s.res.filter(function(x){ return x.peek; }).length;\n    h += '<details class=\"exmap qmap\"'+(s.mapClosed?'':' open')+'><summary>解答状況（○ '+nOk+' ／ ✕ '+(s.res.length-nOk-nPk)+'）</summary>';")
rep("      h += '<button class=\"exdot'+(rr?(rr.ok?' ok':' ng'):'')+(qi===s.i?' cur':'')+'\" data-qjump=\"'+qi+'\">'+(qi+1)+'</button>';",
    "      h += '<button class=\"exdot'+(rr?(rr.peek?' pk':rr.ok?' ok':' ng'):'')+(qi===s.i?' cur':'')+'\" data-qjump=\"'+qi+'\">'+(qi+1)+'</button>';")
# 結果画面：答えを見ただけの問題は正誤に数えない
rep("  var ok = s.res.filter(function(r){ return r.ok; }).length;\n  var wrong = s.res.filter(function(r){ return !r.ok; });\n  var secs = s.res.reduce(function(a,r){ return a+r.sec; },0);\n  var avg = s.res.length ? Math.round(secs/s.res.length) : 0;",
    "  var ok = s.res.filter(function(r){ return r.ok; }).length;\n  var wrong = s.res.filter(function(r){ return !r.ok && !r.peek; });\n  var nAns = s.res.filter(function(r){ return !r.peek; }).length;\n  var secs = s.res.reduce(function(a,r){ return a+(r.sec||0); },0);\n  var avg = nAns ? Math.round(secs/nAns) : 0;")
rep("<span class=\"big\">'+ok+'/'+s.res.length+'</span>", "<span class=\"big\">'+ok+'/'+nAns+'</span>")
rep("    h += '<div class=\"resli'+(r.ok?'':' ng')+'\">'", "    h += '<div class=\"resli'+(r.peek?' pk':r.ok?'':' ng')+'\">'")
rep("       +     '<span class=\"resj\">'+(r.ok?'○':'✕')+'</span>'", "       +     '<span class=\"resj\">'+(r.peek?'－':r.ok?'○':'✕')+'</span>'")
rep(".ddlist li{margin:2px 0}", ".ddlist li{margin:2px 0}\n.peekbtn{display:block;margin:10px auto 0;background:none;border:0;color:var(--soft);font:600 13px var(--sans);text-decoration:underline;text-underline-offset:3px;padding:6px 10px;cursor:pointer}\n.banner.pk{background:var(--card);border:1px solid var(--line)}\n.banner.pk .glyph{color:var(--soft)}\n.exdot.pk{background:var(--line);color:var(--soft)}\n.resli.pk .resj{color:var(--soft)}")
# 専門医側で「オリジナル問題」向けに変えた文言を、国試（過去問）向けに戻す
rep("'<div class=\"certsub\">専門医への演習　'+SUBJ.short+' 段位認定</div>'", "'<div class=\"certsub\">'+SUBJ.short+'　段位認定</div>'")
rep("text('専門医への演習　'+SUBJ.short+' 段位認定', W/2", "text(SUBJ.short+'　段位認定', W/2")
rep("実際の診療では患者に重大な害を及ぼしうる選択です。</div>", "実際の診療では患者に重大な害を及ぼしうる選択です（本番の試験では禁忌肢の選択が合否に響くことがあります）。</div>")
rep("本アプリは作成者が独自に作った問題による自己学習用の教材です。学会や専門医機構の試験問題・過去問ではなく、範囲や形式が実際の試験と同じとは限りません。医療機器ではありません。", "本アプリは'+SUBJ.exam+'の受験準備を目的とした自己学習用の演習ツールであり、医療機器ではありません。")
rep("color:var(--accent)\">'+(s.res.length?Math.round(100*ok/s.res.length):0)+'%</span>", "color:var(--accent)\">'+(nAns?Math.round(100*ok/nAns):0)+'%</span>")
# 問題番号の検索：「第119回A37」「119-A-37」「119 a 037」なども受け付ける
rep(".match(/^(\\d{3})?\\s*([A-F])\\s*(\\d{1,2})$/);", ".replace(/[第回問番号\\s\\-ー－‐・.]/g, '').replace(/^NO/, '').match(/^(\\d{3})?([A-F])0*(\\d{1,2})$/);")
open(dst, 'w', encoding='utf8').write(s)
print('ok', len(s))
