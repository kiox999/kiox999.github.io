/* 遊んで覚える：用意した場面を、本物の盤面とルール処理で1手ずつ指す。場面の中身は lessons.js
   場面 = {pre:先に読む説明のページ（文 か [文, 示す所]。{{t SK}} {{h 0}} で札の見本）, say:やってみること, S:盤面をつくる, a:正しい手の押し方(data-a の並び), act:正解の手, want:自由な判定, no:違うときの返事, done:できたあとの説明（配列ならページ）, then:相手の手, keep:前の続き, q:はじめは光らせない} */
(function(){
'use strict';
const FD=globalThis.FD,A=FD.app,{$,REC,ls,SND,toast,btn}=A.ui,{range,clone}=FD,esc=FD.esc;
let L=null;const P=()=>$('#les');
const NM=id=>(FD.games[id]||FD.sols[id]).name;
const like=(x,y)=>x===y||(Array.isArray(y)?Array.isArray(x)&&x.length===y.length&&y.every(v=>x.some(u=>like(u,v))):y&&typeof y==='object'?!!x&&Object.keys(y).every(k=>like(x[k],y[k])):false);
const NO='まずは、言われた手をためしましょう';
function judge(a){const T=L.T;if(T.want){const r=T.want(a,L.S);return r===true?'':r||T.no||NO}if(T.act)return[].concat(T.act).some(x=>like(a,x))?'':T.no||NO;return''}
function miss(m){L.miss++;L.note=m;panel();mark()}

/* ---- 対戦ゲーム：進行役（Host）のかわり ---- */
class Coach{
  constructor(id){this.g=id;this.G=FD.games[id];this.tm=0;this.lock=false}
  stop(){clearTimeout(this.tm);this.tm=0}
  set(S){this.S=S;this.o=S.o;this.seats=range(S.n,q=>q?{k:'cpu',name:['まつ','うめ','さくら','ふじ','きく'][q-1]}:{k:'me',name:'あなた'})}
  push(){A.ui.onPack({V:this.G.view(this.S,0),me:0,names:this.seats.map(x=>x.name),kinds:this.seats.map(x=>x.k),ids:[],left:0,act:!this.lock&&!L.ok&&this.G.actors(this.S).includes(0),sid:'les',stake:false})}
  submit(q,a){if(this.lock||L.ok||a.t==='next')return'';const m=judge(a);if(m){miss(m);return m}try{this.G.act(this.S,0,a)}catch(e){miss(e.message||'その手は出せません');return L.note}L.note='';this.run();return''}
  run(){this.lock=true;this.qu=(L.T.then||[]).slice();panel();this.push();this.go()}
  go(){const S=this.S,G=this.G,w=(f,ms)=>{this.tm=setTimeout(()=>{if(!L||L.H!==this)return;try{f()}catch(e){console.error('練習',this.g,L.i,e)}this.push();this.go()},ms)};
    const ms=G.auto(S);if(ms){w(()=>G.step(S),Math.max(450,ms));return}
    if(this.qu.length){const[q,a]=this.qu.shift();w(()=>G.act(S,q,a==='cpu'?G.cpu(G.view(S,q,true),q,Math.random,1):typeof a==='function'?a(S):a),850);return}
    this.lock=false;clear()}
}
/* ---- 1人用 ---- 札を動かす直前に正しいか確かめる */
function solo(S){const old=A.sol;if(old)old.stop();S.les=1;S.mv=S.mv||0;S.t0=0;$('#sdead').hidden=true;$('#sbt').innerHTML='';$('#pr').textContent='';
  const s=new((FD.solClass||{})[L.id]||FD.Sol)($('#sb'),L.id,S.o,S,{snd(){SND.card()},say:toast,dead(){},info(x){$('#sbt').innerHTML=x&&x.G&&x.xbtn&&L&&!L.ok?x.xbtn():'';/* 最初に押すのが下のボタンの場面でも、光らせる */setTimeout(()=>{if(L&&!L.ok)mark()},0)},win(){}});A.ui.setSol(s);s.rs();
  const wrap=(k,f)=>{const g=s[k].bind(s);s[k]=(...x)=>{if(L.ok)return;const a=f(...x),m=judge(a);if(m){miss(m);s.sel=null;s.draw();return}g(...x);L.S=s.S;clear()}};
  const id=c=>c%100;if(s.G)wrap('act',m=>({t:'mv',c:m.c.map(id)}));else if(FD.solClass[L.id])wrap('rm',r=>({t:'rm',c:r.map(x=>id(x==='w'?s.S.w[s.S.w.length-1]:s.S.pyr[x]))}));else wrap('go',(src,to)=>({t:'go',c:id(FD.solLogic.getC(s.S,src)[0]),to:to[0],i:to[1]}));wrap('flip',()=>({t:'flip'}));
  const dn=s.down.bind(s);s.down=e=>{dn(e);setTimeout(mark,0)};s.box.removeEventListener('pointerdown',s.dn);s.dn=e=>s.down(e);s.box.addEventListener('pointerdown',s.dn);L.sol=s;L.S=S}

function open(id){if(!FD.LES[id])return;A.ui.exitQuiet();const so=!!FD.sols[id];L={id,i:-1,so,miss:0,ok:false,H:null};A.ui.shut();document.body.classList.add('inles');document.body.classList.toggle('lesbig',['ofc','canasta','barbu','bridge','skat'].includes(id)||innerHeight<700&&['cricket','gwhist','indian','dou','cribbage','durak','hachi'].includes(id));
  if(so)A.ui.openSol(id);else{L.H=new Coach(id);A.ui.begin({mode:'les',g:id,H:L.H})}$('#pt').textContent=(FD.games[id]||{}).sn&&innerWidth<900?FD.games[id].sn:NM(id);P().hidden=false;stage(0)}
/* i番目の場面を出す。again＝同じ場面をもう一度 */
function stage(i,again){const list=FD.LES[L.id],T=list[i];if(L.H)L.H.stop();L.i=i;L.T=T;L.ok=false;L.miss=0;L.note='';L.pg=again?(T.pre||[]).length:0;
  let S;if(again&&L.S0)S=clone(L.S0);else if(T.keep)S=clone(L.S);else S=T.S();L.S0=clone(S);L.S=S;$('#play').classList.remove('lesd');
  if(L.so){panel();solo(clone(S));mark();return}
  S.ev=[];const H=L.H;H.set(S);H.lock=false;const c=A.cur;c.s={};c.last=S.evn;c.key='';c.bub={};c.hide=false;c.done=true;if(!T.keep||again)$('#tbl').innerHTML='';panel();H.push();if(T.watch){H.lock=true;H.push()}mark()}
/* 説明のページ：札の見本を入れる */
const tx=s=>s.replace(/\s*(\{\{)/,'<br>$1').replace(/\{\{([th]) ([^}]+)\}\}/g,(_,k,v)=>`<span class="lcd">${k==='h'?FD.rh.h(v.split(' ').map(Number)):FD.rh.t(v)}</span>`);
const pre=()=>L&&!L.ok&&L.pg<(L.T.pre||[]).length,dn=()=>[].concat(L.T.done),ln=(t,k,p)=>btn('x',t,p?'pri':'').replace('data-a="x"',`data-ls="${k}"`);
function clear(){L.ok=true;L.dp=0;L.at=performance.now();SND.acc();$('#play').classList.add('lesd');if(L.i===FD.LES[L.id].length-1){REC.les=Object.assign({},REC.les,{[L.id]:1});ls('fuda-v1',REC)}panel();if(L.H)L.H.push();mark()}
function panel(){const T=L.T,n=FD.LES[L.id].length,last=L.i===n-1,e=P(),run=L.H&&L.H.lock&&!T.watch;
  const pr=pre(),pg=pr?[].concat(T.pre[L.pg]):null,D=L.ok?dn():null,more=D&&L.dp<D.length-1,say=tx(pr?pg[0]:D?D[L.dp]:T.say);$('#play').classList.toggle('lesp',!!pr);
  e.innerHTML=`<div class="lh"><b>練習</b><span class="ldots" role="img" aria-label="${n}のうち${L.i+1}">${range(n,k=>`<i class="${k<L.i||k===L.i&&L.ok?'d':k===L.i?'n':''}"></i>`).join('')}</span></div><p aria-live="polite"${L.ok?' class="lok"':''}>${say}</p>${L.ok&&last&&!more&&FD.GOAL[L.id]?`<dl class="lgo"><dt>勝ち</dt><dd>${FD.GOAL[L.id][0]}</dd><dt>負け</dt><dd>${FD.GOAL[L.id][1]}</dd></dl>`:''}${L.note&&!L.ok?`<p class="lno">${esc(L.note)}</p>`:''}
   <div class="lb">${pr?(L.pg?ln('もどる','pb'):'')+ln('次へ','pg',1):more?ln('次へ','pg',1):L.ok?(last?(FD.GUIDE&&FD.GUIDE[L.id]?btn('x','実戦へ').replace('data-a="x"','data-ls="real"')+btn('x','手引きつきで1回','pri').replace('data-a="x"',`data-ls="gd"`):btn('x','ほかのゲーム').replace('data-a="x"','data-ls="home"')+btn('x','実戦へ','pri').replace('data-a="x"','data-ls="real"')):btn('x','もう一度').replace('data-a="x"','data-ls="again"')+btn('x','次へ','pri').replace('data-a="x"','data-ls="next"')):T.watch?btn('x',T.watch,'pri').replace('data-a="x"','data-ls="watch"'):T.q&&!L.miss&&!run?btn('x','ヒント').replace('data-a="x"','data-ls="tip"')+(T.pre?ln('説明にもどる','pb'):''):T.pre&&!run?ln('説明にもどる','pb'):''}</div>`;
  A.ui.fitEnv();if(L.sol&&L.so)L.sol.rs()}
/* 次に押す所を光らせる */
/* 示している所の名札 */
const WN={'.hand':'手札','.fg':'場の札','.seats':'ほかの人','.melds':'場の組','.brd':'ダミーの手札','.cnz.mine':'自分の場','.cnz':'相手の場'};
/* 背の高いゲームでは、話している所が見えるまで送る */
function vis(e){if(!e||!document.body.classList.contains('lesbig'))return;const p=$('#play'),r=e.getBoundingClientRect(),t=P().getBoundingClientRect().bottom+8;if(r.bottom>innerHeight-6)p.scrollTop+=Math.min(r.bottom-innerHeight+12,Math.max(0,r.top-t));else if(r.top<t)p.scrollTop-=t-r.top}
function mark(){document.querySelectorAll('.lg2,.lg3').forEach(e=>{e.classList.remove('lg2','lg3');delete e.dataset.wn});if(pre()){const [tx0,w0]=[].concat(L.T.pre[L.pg]),w=w0||(/手札/.test(tx0)?'.hand':''),e=w&&document.querySelector('#tbl '+w.replace(/^#tbl /,''));if(e){e.classList.add('lg3');const n=WN[w];if(n)e.dataset.wn=n;vis(e)}return}if(!L||L.ok||L.T.watch||L.H&&L.H.lock)return;if(L.T.q&&!L.miss)return vis(document.querySelector('#tbl .hand'));const a=typeof L.T.a==='function'?L.T.a(A.cur.s,L.S,A.cur.pack.V):L.T.a||[];
  if(L.so){const s=L.sol;for(const x of a){if(typeof x==='string'&&x.startsWith('x:')){const e=document.querySelector(`#sbt [data-a="s:${x}"]`);if(e&&!e.disabled&&!(x==='x:sac'&&s.sac)){e.classList.add('lg2');return}continue}if(x==='flip'){const c=s.S.st[s.S.st.length-1];const e=c!=null?s.el[c]:s.box.querySelector('button.sl');if(e)e.classList.add('lg2');return}const k=Object.keys(s.el).find(k=>k%100===x&&s.el[k].src_!=null);if(k&&!s.el[k].classList.contains('pick')){s.el[k].classList.add('lg2');return}}return}
  for(const x of a){const e=[...document.querySelectorAll('#tbl [data-a]')].find(e=>e.dataset.a===x);if(!e||e.disabled||e.classList.contains('up')||e.classList.contains('up2')||x.startsWith('unit')&&e.classList.contains('on')||/^(su|k|lv|b|rk):/.test(x)&&e.classList.contains('on')||x.startsWith('col')&&e.classList.contains('bet'))continue;e.classList.add('lg2');vis(e);return}}
FD.lesMark=()=>{if(L)mark()};
FD.lesEnd=()=>{if(!L)return;if(L.H)L.H.stop();L=null;P().hidden=true;P().innerHTML='';document.body.classList.remove('inles','lesbig');$('#play').classList.remove('lesd','lesp')};
FD.lesNow=()=>L;
document.addEventListener('click',e=>{const b=e.target.closest('[data-ls]');if(!b)return;const k=b.dataset.ls;
  /* 札をタップして場面が終わった直後は、同じタップが、出てきたボタンを押してしまう。少しのあいだ受けつけない */
  if(L&&L.at&&performance.now()-L.at<550&&!k.startsWith('go:'))return;
  if(k.startsWith('go:')){open(k.slice(3));return}if(!L)return;const id=L.id;
  if(k==='pg'||k==='pb'){if(k==='pb'){L.pg=Math.min(L.pg,L.T.pre.length)-1;L.note=''}else if(L.ok)L.dp++;else L.pg++;panel();if(L.H)L.H.push();mark();return}
  if(k==='next')stage(L.i+1);else if(k==='again')stage(L.i,1);else if(k==='tip'){L.miss=1;panel();mark()}else if(k==='watch'){L.H.run()}else if(k==='gd'){A.ui.exit(true);FD.gdStart(id)}else if(k==='home')A.ui.exit(true);else if(k==='real'){A.ui.exit(true);A.ui.setup(id)}});
})();
