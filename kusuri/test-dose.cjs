// node kusuri/test-dose.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const src = fs.readFileSync(__dirname + '/app.js','utf8');
const drugs = require('./data/drugs.json').drugs;
const byId = Object.fromEntries(drugs.map(d=>[d.id,d]));
assert.equal(Object.keys(byId).length, drugs.length);
const pick = name => drugs.find(d=>d.n===name);
function block(from,to) {
  const i = src.indexOf('function '+from+'(');
  const j = src.indexOf('function '+to+'(',i);
  assert(i>=0 && j>i);
  return src.slice(i,j);
}
const nodes = {};
const S = {};
const {calc,calcHTML,setItemHTML,palsPage,ccrCalc} = Function('BYID','S','nodes',
  "const $=id=>nodes[id] ||= {value:'',addEventListener(){}}, esc=String, setEdit=false, view={}, ico=()=>'', setTab=ico, toolHead=ico, numIn=ico;"+
  block('rnd','wtInput')+block('setItemHTML','kidSets')+block('nv','toolHead')+
  block('palsPage','renalBox')+'return {calc,calcHTML,setItemHTML,palsPage,ccrCalc}'
)(byId,S,nodes);
const dose=(n,w,i=0)=>calc(pick(n).pc[i],w);
const set=(n,w,i=0,days=3)=>setItemHTML([pick(n).id,i],w,days,0,0);
let count=0, checks=0;
for(const d of drugs) for(const [i,p] of (d.pc||[]).entries()) {
  count++;
  const weights=new Set([0.3,3,5,9.9,10,15,20,30,40,50,60,100,150]);
  for(const b of [p.minKg,p.underKg,p.throughKg,p.overKg]) if(b) {
    for(const w of [b-0.1,b,b+0.1]) weights.add(w);
  }
  for(const w of weights) {
    const r=calc(p,w), html=set(d.n,w,i);
    checks++;
    assert(!/NaN|Infinity|undefined/.test(html+calcHTML(d,w)),d.n);
    if(w<p.minKg || w>=p.underKg || w>p.throughKg || w<=p.overKg) {
      assert(r.error && !html.includes('settot') && !html.includes('class="res"'), d.n);
      continue;
    }
    assert(r.lo>0 && r.hi>=r.lo,d.n);
    if(p.max) {
      const factor=p.per===p.maxper?1:p.per==='回'?r.times:1/r.times;
      assert(r.hi*factor <= (w<10 && p.maxBelow10 || p.max)+1e-7,d.n);
    }
  }
}
assert(!set('オセルタミビル',12,0,6).includes('settot'));
assert(set('オセルタミビル',12,0,5).includes('settot'));
assert(!set('アミノフィリン',10).includes('settot'));
assert(dose('レムデシビル',40).error && !dose('レムデシビル',3.5).error);
assert(!dose('カナキヌマブ',40).error && dose('カナキヌマブ',40.1).error);
assert(dose('ロピナビル・リトナビル',15).error && !dose('ロピナビル・リトナビル',15,1).error);
assert.equal(dose('ピペラシリン',50,1).hi,12000);
assert.equal(dose('スプラタスト',60).hi,150);
assert(set('スプラタスト',60).includes('18g'));
assert.equal(dose('酢酸亜鉛',9).max,25);
assert.equal(dose('酢酸亜鉛',10).max,75);
for(const i of [0,1,2]) assert(!set('アセトアミノフェン',10,i).includes('settot'));
assert(!set('プロカテロール',10).includes('settot'));
assert(set('バラシクロビル',10,1).includes('3g'));
assert(set('バラシクロビル',8,1).includes('3.6g'));
assert(!set('バロキサビル マルボキシル',12).includes('class="res"'));
assert(!dose('ラコサミド',30,1).error && dose('ラコサミド',30).error);
assert(dose('メサラジン',23,2).error);
assert.equal(dose('アドレナリン',10,1).main,'1回 0.1mg');
assert(dose('アドレナリン',10,1).sub.join().includes('1回 1mL'));
assert(dose('アドレナリン',10,0).sub.join().includes('1回 0.1mL'));
for(const [w,pattern] of [[3.5,/0\.035 mg（0\.35 mL）/],[4,/アトロピン.*?0\.1 mg/],[60,/初回 300 mg、追加時は1回 150 mg/],[-1,/確認してください/]]) {
  nodes.pw={value:String(w),addEventListener(){}};
  palsPage();
  assert.match(nodes.pout.innerHTML,pattern);
}
S.renal={age:17,w:60,cr:1,sex:'m'};
assert.equal(ccrCalc(),null);
S.renal.age=68;
assert.equal(ccrCalc().ccr,60);
console.log(count+' dose rows, '+checks+' weight cases passed');
