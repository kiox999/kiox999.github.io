/* 事典の太字（過去問で問われた語句）を前もって計算し、data/kokushi.js の raw.kako に入れる。
   アプリを開いてから計算すると、項目を初めて開くときに重くなるため。
   使い方: node tools/kakopre.js app   （build_data.py のあとに実行） */
var fs = require('fs'), path = require('path');
var app = process.argv[2] || 'app';
var kf = path.join(app, 'data', 'kokushi.js'), rf = path.join(app, 'data', 'ref.js');
function load(f){ var s = fs.readFileSync(f, 'utf8'); return JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1)); }
var D = load(kf), R = fs.existsSync(rf) ? load(rf) : { drugs: [] };
function esc(s){ return String(s); }   /* 語句はそのまま返す（表示側でエスケープ後の本文と照合する） */
var QUESTIONS = D.raw.questions;
eval(fs.readFileSync(path.join(__dirname, 'kako.js'), 'utf8').replace(/^function kakoBold[\s\S]*$/m, ''));
var out = {}, n = 0;
function put(ent){
  KAKO_CACHE = {};
  var re = kakoTerms(ent);
  var terms = re ? re.source.split('|').map(function(t){ return t.replace(/\\(.)/g, '$1'); }) : [];
  if(terms.length){ out[ent.n] = (out[ent.n] || []).concat(terms.filter(function(t){ return (out[ent.n] || []).indexOf(t) < 0; })); n++; }
}
D.raw.encyc.forEach(put);
(R.drugs || []).forEach(function(d){ put({ n: d.n, b: d.b, kind: 'drug', abl: d.ab || [], al: d.al || [] }); });
QUESTIONS.forEach(function(q){ delete q._kt; });
D.raw.kako = out;
fs.writeFileSync(kf, 'window.BOARD_DATA = ' + JSON.stringify(D) + ';\n');
console.log('kako', n, 'entries');
