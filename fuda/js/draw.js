/* 各ゲームの画面。UI[id]={cw,draw(V,me,s),on(V,me,s,名前,値)→出す手,sum(V,me)} */
(function(){
'use strict';
const FD=globalThis.FD,{suit,rank,month,range,sum}=FD,UI=FD.UI={};
const esc=FD.esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* 札の絵：もとは cards/ の画像、着せ替えはその場で描く。どちらも img.src と比べられる絶対URLで返す */
const WR=FD.wear={tb:'std',tf:'std',td:'std',hb:'std',hf:'kacho',hd:'std'},IC={};
const img=(k,sk)=>{
  const bk=k[1]==='b',h=k[0]==='h',n=+k.slice(1);
  sk=sk||WR[bk?k:k[0]+'f'];
  const id=k+'|'+sk;
  if(IC[id])return IC[id];
  if(sk==='std')return IC[id]=new URL('cards/'+k+(bk?'.svg':'.webp'),document.baseURI).href;
  // 花鳥版画の赤短3枚は、縦書きの文字を重ねたSVG。
  if(h&&!bk&&sk==='kacho'){
    const ext=[1,5,9].includes(n)?'svg':'webp';
    return IC[id]=new URL('cards/kacho-'+n+'.'+ext,document.baseURI).href;
  }
  const svg=bk?FD.backSvg(h,sk):h?FD.hanaSvg(n,sk):FD.trumpSvg(n,sk);
  return IC[id]=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
};
/* 着せ替えたあと、出ている札の絵を差しかえる */
FD.reskin=()=>document.querySelectorAll('img[data-i]').forEach(e=>e.src=img(e.dataset.i));
FD.img=img;
/* 卓の柄。七並べの小さい札の色も合わせる */
FD.desk=()=>{const p=document.getElementById('play');p.dataset.desk=WR[p.classList.contains('hana')?'hd':'td'];document.body.dataset.tf=WR.tf};
const env=FD.env={quick:false,TW:390,big:1,W:390,H:800,hana:false,month:true,names:[],kinds:[],me:0,left:0};
const card=FD.card=(c,o={})=>{const h=o.h!==undefined?o.h:env.hana,b=c==null||o.back,k=b?(h?'hb':'tb'):(h?'h'+c:'t'+c%100),nm=b?'裏の札':h?FD.hana.name(c):FD.suit(c)===4?'ジョーカー':FD.SN[suit(c)]+'の'+FD.RN[rank(c)],key=o.k!==undefined?o.k:b?'':(h?'h':'t')+c,t=o.a&&!o.off?'button':'span';
  return `<${t} class="c${h?' ch':''} ${o.cls||''}"${key?` data-k="${key}"`:''}${o.f?` data-f="${o.f}"`:''}${t==='button'?` type="button" data-a="${o.a}"`:''}${o.w?` style="--cw:${o.w}px"`:''}${o.st?` style="${o.st}"`:''}><img data-i="${k}" src="${img(k)}" alt="${nm}" draggable="false" decoding="sync">${h&&!b&&env.month&&!o.nm?`<i>${month(c)+1}</i>`:''}</${t}>`};
const btn=(a,t,c='',off)=>`<button type="button" class="btn ${c}" data-a="${a}"${off?' disabled':''}>${t}</button>`;
FD.btn=btn;
/* 手札：幅に合わせて段と重なりを決める */
function hand(cs,f,o={}){
  if(!cs.length)return'<div class="hand"></div>';
  const W=(o.W||env.TW)-20,rt=env.hana?1.6:1.42,big=Math.min((o.max||92)*env.big,env.H*(o.hp||.15)/rt*1.35),cw=Math.max(o.lo||44,Math.min(big,W/Math.min(o.fit||6.4,Math.max(5.5,cs.length)))),mn=Math.min(cw,o.min||34);
  let r=1;while(r<6&&cs.length>1&&(W-cw)/(Math.ceil(cs.length/r)-1)<mn)r++;
  const per=Math.ceil(cs.length/r),st=Math.min(cw+6,per>1?(W-cw)/(per-1):cw);let h='';
  for(let i=0;i<r;i++)h+=`<div class="hr">${cs.slice(i*per,i*per+per).map((c,j)=>f(c,i*per+j)).join('')}</div>`;
  return `<div class="hand${r>2?' deep':''}" style="--cw:${cw.toFixed(1)}px;--ov:${(st-cw).toFixed(1)}px">${h}</div>`}
const nm=q=>q===env.me?'あなた':esc(env.names[q]||'');
FD.nm=nm;
/* ほかの人の席 */
function seats(V,f){let h='';for(let k=1;k<V.n;k++){const q=(env.me+k)%V.n,x=f(q)||{};h+=`<div class="seat${x.on?' on':''}${x.dim?' dim':''}" data-z="s${q}"><b>${env.kinds[q]==='off'?'<em>接続待ち</em> ':''}${nm(q)}</b><span>${x.t||''}</span>${x.h||''}</div>`}return h?`<div class="seats" style="--n:${V.n-1}">${h}</div>`:''}
const num=(n,u='')=>`<strong>${n}</strong>${u}`;
const who=(V,q)=>q===env.me?'あなたの番':nm(q)+'の番';
const SC=s=>`<span class="su u${s}">${FD.SU[s]}</span>`;
FD.suitH=SC;
const table=(V,head,row)=>`<table class="res"><thead><tr>${head.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${row.map(r=>`<tr class="${r.me?'me':''}">${r.c.map((x,i)=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const sg=n=>(n>0?'+':'')+n;

/* ================= 花札 ================= */
const byK=(cap)=>[0,1,2,3].map(k=>cap.filter(c=>FD.hana.kind(c)===k).sort((a,b)=>a-b));
function capt(cap,z,hot){const g=byK(cap);return `<div class="cap${cap.length?' tapme':''}" data-z="${z}"${cap.length?` role="button" tabindex="0" data-a="${z.replace('cap','cap:')}" aria-label="取った札を大きく見る"`:''}>${['光','タネ','短','カス'].map((t,k)=>g[k].length?`<div class="cg k${k}"><em>${t} ${g[k].length}</em><div>${g[k].map(c=>card(c,{nm:1,cls:'mini'+(hot&&hot.includes(c)?' hot':'')})).join('')}</div></div>`:'').join('')}</div>`}
function fieldH(V,s){const pc=s.c!=null?s.c:V.phase==='pick'&&V.turn===env.me?V.drawn:null,m=pc!=null?FD.hana.same(V,pc):[],mine=V.hand[env.me],ph=V.phase==='play'&&V.turn===env.me&&s.c==null;
  const act=V.turn===env.me&&(V.phase==='pick'||s.c!=null&&V.phase==='play'),O=V.out,oc=O?card(O.c,{f:O.by==='hand'?'s'+O.s:'deck',cls:'hot'}):'';
  return `<div class="field"><div class="deck" data-z="deck">${V.deck?card(null,{}):''}<small>${V.deck}</small>${V.drawn!=null?`<div class="drawn">${card(V.drawn,{f:'deck',cls:'hot'})}</div>`:''}</div><div class="fg">${V.field.map(c=>{const ok=act&&m.includes(c),on=O&&O.t[0]===c;return(on?'<span class="lay">':'')+card(c,{a:ok?'to:'+c:'',f:V.hot.includes(c)?'last':'',cls:(ok?'glow ':'')+(ok&&s.ht===c?'hint ':'')+(act&&!ok?'fade':ph&&mine.some(x=>month(x)===month(c))?'can':'')+(O&&O.t.includes(c)?'hot':'')})+(on?oc+'</span>':'')}).join('')}${O&&!O.t.length?oc:''}</div></div>`}
function prog(V,p){const me=V.cap[p],op=V.cap.filter((_,i)=>i!==p).flat(),o=[];if(V.g!=='koikoi')return'';
  [['猪鹿蝶',[24,36,20]],['赤短',[1,5,9]],['青短',[21,33,37]]].concat(V.o.sake?[['花見で一杯',[8,32]],['月見で一杯',[28,32]]]:[]).forEach(([t,a])=>{const n=a.filter(c=>me.includes(c)).length;if(n===a.length)o.push([t,'',1]);else if(n>=a.length-1&&!a.some(c=>op.includes(c)))o.push([t,n+'/'+a.length])});
  const k=byK(me);if(k[0].length>=2&&k[0].length<5)o.unshift(['光',k[0].length+'枚']);if(k[1].length>=3)o.push(['タネ',k[1].length+(k[1].length<5?'/5':'枚'),k[1].length>4]);if(k[2].length>=3)o.push(['タン',k[2].length+(k[2].length<5?'/5':'枚'),k[2].length>4]);const ks=k[3].length+(me.includes(32)?1:0);if(ks>=7)o.push(['カス',ks+(ks<10?'/10':'枚'),ks>9]);
  return o.slice(0,5).map(([t,n,d])=>`<span class="chip${d?' done':''}">${t} ${n}</span>`).join('')}
const hanaHand=(V,s)=>{const my=V.turn===env.me&&V.phase==='play';const ok=c=>FD.hana.same(V,c).length>0,any=my&&V.hand[env.me].some(ok);return hand(V.hand[env.me],c=>card(c,{a:my?'c:'+c:'',cls:(s.c===c?'up ':'')+(any?ok(c)?'can':s.c===c?'':'dm':'')}),{fit:8.2,max:88,hp:.17})};
const hanaOn=(V,me,s,a,v)=>{v=+v;if(a==='c'){if((env.quick||s.c===v)&&!FD.hana.need(V,v))return{t:'play',c:v};s.ht=null;s.c=s.c===v?null:v;return}
  if(a==='go')return{t:'play',c:s.c};
  if(a==='to')return V.phase==='pick'?{t:'pick',to:v}:{t:'play',c:s.c,to:v};if(a==='koi')return{t:'koi',go:v===1}};
const hanaMsg=(V,s)=>V.turn!==env.me?who(V,V.turn):V.phase==='draw'||V.phase==='open'?'山札をめくっています':V.phase==='lay'?'':V.phase==='pick'?FD.hana.oni(V,V.drawn)?'鬼札をめくった。どれを取る？':`めくった札で、どちらを取る？`:s.c!=null?FD.hana.oni(V,s.c)?'鬼札。好きな札を1枚取れる':[`場に${month(s.c)+1}月がない。この札は捨てる`,'光っている札が取れる','どちらを取る？','3枚とも取れる'][fm(V,s.c)]:V.hand[env.me].some(c=>fm(V,c))?'光っている札なら、場の札が取れる':'取れる札がない。1枚選んで捨てる';
const fm=(V,c)=>FD.hana.same(V,c).length,hanaBtn=(V,s)=>V.turn===env.me&&V.phase==='play'&&s.c!=null&&!FD.hana.need(V,s.c)?btn('go',fm(V,s.c)?'取る':'捨てる','pri'):'';
UI.koikoi={cw:74,draw(V,me,s){const o=1-me;const Y=V.phase==='koi'&&V.turn===me?FD.koiYaku(V.cap[me],V.o):null;
  return{top:`${V.round}月／${V.o.len}`,seats:`<div class="koi-op"><div class="seat${V.turn===o&&V.phase!=='end'?' on':''}" data-z="s${o}"><b>${nm(o)}</b><span>${num(V.tot[o],'文')}・手札${typeof V.hand[o]==='number'?V.hand[o]:V.hand[o].length}${V.koi[o]?'・<u>こいこい中</u>':''}</span></div>${capt(V.cap[o],'cap'+o,V.hot)}</div>`,
    mid:fieldH(V,s),low:`<div class="koi-me"><div class="seat${V.turn===me&&V.phase!=='end'?' on':''}" data-z="s${me}"><b>あなた</b><span>${num(V.tot[me],'文')}${V.koi[me]?'・<u>こいこい中</u>':''}</span></div>${capt(V.cap[me],'cap'+me,V.hot)}</div><div class="chips">${prog(V,me)}</div>`,
    msg:Y?`<span class="yk">${Y.L.map(([t,p])=>`${t} ${p}文`).join('・')}</span>`:hanaMsg(V,s),btns:Y?btn('koi:1','こいこい<small>続ける</small>')+btn('koi:0',`あがる<small>${Y.p}文もらう</small>`,'pri'):hanaBtn(V,s),hand:hanaHand(V,s)}},
  on:hanaOn,sum(V,me){const S=V.sum;return{t:S.w<0?'流れ':S.w===me?'あなたのあがり':nm(S.w)+'のあがり',h:(S.L.length?`<ul class="yl">${S.L.map(([t,p])=>`<li><span>${t}</span><b>${p}文</b></li>`).join('')}${S.x.map(x=>`<li class="x"><span>${x}</span></li>`).join('')}<li class="tt"><span>合計</span><b>${S.p}文</b></li></ul>`:'<p>どちらも役ができませんでした。</p>')+table(V,['','合計'],[me,1-me].map(q=>({me:q===me,c:[nm(q),V.tot[q]+'文']})))}}};
UI.hanaawase={cw:70,draw(V,me,s){const pt=q=>sum(V.cap[q].map(c=>FD.hana.PT[FD.hana.kind(c)]));const st=q=>{const k=byK(V.cap[q]);return`<i class="cnt">光${k[0].length} タネ${k[1].length} 短${k[2].length} カス${k[3].length}</i>`};
  return{top:`${V.round}月／${V.o.len}`,seats:seats(V,q=>({on:V.turn===q&&V.phase!=='end',t:`${num(pt(q),'点')}・手札${typeof V.hand[q]==='number'?V.hand[q]:V.hand[q].length}`,h:st(q)+`<div data-z="cap${q}"></div>${V.cap[q].length?`<button type="button" class="seatb" data-a="cap:${q}" aria-label="${nm(q)}が取った札を見る"></button>`:''}`})),mid:fieldH(V,s),low:`<div class="koi-me"><div class="seat${V.turn===me&&V.phase!=='end'?' on':''}" data-z="s${me}"><b>あなた</b><span>${num(pt(me),'点')}</span></div>${capt(V.cap[me],'cap'+me,V.hot)}</div>`,msg:hanaMsg(V,s),btns:hanaBtn(V,s),hand:hanaHand(V,s)}},
  on:hanaOn,sum(V,me){const S=V.sum;return{t:S.w===me?'あなたの勝ち':nm(S.w)+'の勝ち',h:table(V,['','札','役','この月','合計'],range(V.n).sort((a,b)=>S.d[b]-S.d[a]).map(q=>({me:q===me,c:[nm(q),S.pt[q],S.y[q].map(y=>`${y[0]}${y[1]}`).join('・')||'−',sg(S.d[q]),sg(V.tot[q])]})))}}};

/* ---- 賭けの操作 ---- */
const CHIPS=[1,5,10,50,100];
const chipRow=(mx,sel)=>`<div class="chipsel" role="group" aria-label="賭ける単位">${CHIPS.filter(x=>x===1||x<=mx).map(x=>`<button type="button" class="ck k${x}${sel===x?' on':''}" data-a="unit:${x}" aria-pressed="${sel===x}">${x}</button>`).join('')}</div>`;
/* 賭けた数を、積んだチップで見せる。one：1山にまとめた小さい版 */
const CK={1:['#5d6470','#7d8694'],5:['#b3391f','#d5553a'],10:['#1f5f9a','#3d83c4'],50:['#2d7a45','#46a063'],100:['#2a2230','#51445c']};
const chs=(n,one)=>{n=Math.floor(n+1e-6);if(!(n>0))return'';let r=n;const P=[];[100,50,10,5,1].forEach(d=>{let k=Math.floor(r/d);r-=k*d;if(one){for(;k-->0&&P.length<5;)P.push([d])}else for(k=Math.min(k,18);k>0;k-=6)P.push(Array(Math.min(6,k)).fill(d))});
  const piles=one?[P.map(x=>x[0])]:P.slice(0,6),m=Math.max(...piles.map(p=>p.length)),H=14+m*6,W=piles.length*33-1;
  const disc=(d,x,y)=>`<path d="M${x} ${y}v5.5a15 5.6 0 0 0 30 0v-5.5z" fill="${CK[d][0]}" stroke="rgba(0,0,0,.45)" stroke-width=".7"/>${[4.5,12.5,20.5].map((a,i)=>`<path d="M${x+a} ${y+[3.6,5.4,4.9][i]}v5.4h5v-5.4z" fill="#fff" opacity=".85"/>`).join('')}<ellipse cx="${x+15}" cy="${y}" rx="15" ry="5.6" fill="${CK[d][1]}" stroke="rgba(0,0,0,.4)" stroke-width=".7"/><ellipse cx="${x+15}" cy="${y}" rx="12" ry="4.3" fill="none" stroke="#fff" stroke-width="1.7" stroke-dasharray="4.6 3.6" opacity=".9"/><ellipse cx="${x+15}" cy="${y}" rx="8" ry="2.7" fill="${CK[d][0]}"/>`;
  return`<svg class="chs${one?' one':''}" viewBox="-1 0 ${W+1} ${H}" style="--w:${W+1};--h:${H}" aria-hidden="true">${piles.map((p,i)=>p.map((d,j)=>disc(d,i*33,H-12-j*6)).join('')).join('')}</svg>`};
const money=V=>`<span class="purse">${num(V.chip[env.me])}<small>${V.o.stake?'カシス':'チップ'}</small></span>`;
const auto=V=>{const c=V.chip[env.me];return c>=100?10:c>=20?5:1};
UI.oicho={cw:78,draw(V,me,s){const bet=V.phase==='bet'&&!V.bets[me]&&!V.out[me];s.u=s.u||auto(V);s.b=s.b||[0,0,0,0];const mine=V.bets[me]||s.b,t=sum(s.b),K=FD.kabu,ask=V.phase==='ask'&&V.who[V.at]===me;const E=V.phase==='end'||V.phase==='bank';
  const col=i=>{const c=V.col[i],o=V.bets.map((b,q)=>q!==me&&b&&b[i]?`<small>${nm(q)} ${b[i]}</small>`:'').join(''),done=c.length>1;const r=V.sum&&V.sum.r[i];
    return `<button type="button" class="col${V.at===i&&V.phase!=='bet'?' on':''}${mine[i]?' bet':''}" ${bet?`data-a="col:${i}"`:'disabled'}><div class="stack">${c.map((x,j)=>card(x,{f:'deck'})).join('')}</div><b class="kn">${kn(done?K.name(c):kvn(c[0]),c)}</b><span class="cb">${mine[i]?`${chs(mine[i],1)}<u>${mine[i]}</u>`:bet?'＋':''}</span>${o}${V.phase==='end'&&V.bets.some(b=>b&&b[i])?`<em class="${r>0?'win':r<0?'lose':''}">${r>0?'勝ち'+(r>1?' '+r+'倍':''):r<0?'負け':'引き分け'}</em>`:''}</button>`};
  return{top:`${V.round}回目`,seats:seats(V,q=>({on:V.phase==='bet'?!V.bets[q]&&!V.out[q]:V.phase==='ask'&&V.who[V.at]===q,dim:V.out[q],t:num(V.chip[q])})),
    mid:`<div class="kabu"><div class="bank" data-z="deck"><span>親</span><div class="stack h">${V.bank.map((x,j)=>card(x,{k:x==null?'bk'+j:undefined})).join('')}</div><b class="kn">${E&&V.bank[0]!=null&&V.bank.length>1?kn(K.name(V.bank,1),V.bank):''}</b></div><div class="cols">${range(4,col).join('')}</div></div>`,
    low:`<div class="me-row" data-z="s${me}">${money(V)}${bet?chipRow(V.chip[me],s.u):''}</div>`,
    msg:V.phase==='bet'?bet?t?`合わせて${t}賭ける`:'賭けたい列をタップ':'ほかの人を待っています':ask?`いま${K.sum(V.col[V.at])}。もう1枚引く？`:V.phase==='ask'?who(V,V.who[V.at]):V.phase==='bank'?'親が引いています':'',
    btns:bet?btn('clr','取り消す','',!t)+btn('go','勝負','pri',!t):ask?btn('hit:1','引く','pri')+btn('hit:0','止める'):'',hand:''}},
  on(V,me,s,a,v){if(a==='unit'){s.u=+v;return}if(a==='col'){const left=V.chip[me]-sum(s.b);s.b[+v]+=Math.min(s.u,left);return}if(a==='clr'){s.b=[0,0,0,0];return}if(a==='go')return{t:'bet',b:s.b};if(a==='hit')return{t:'hit',d:v==='1'}},
  sum(V,me){return cashSum(V,me)}};
const kn=(t,a)=>`${t}<small>${FD.kabu.sum(a)}</small>`;
const kvn=c=>FD.kabu.KN[(month(c)+1)%10];
function cashSum(V,me){const d=V.sum.d||V.sum.net,x=d[me];return{t:x>0?`${x} 勝ち`:x<0?`${-x} 負け`:'増減なし',small:1,h:V.n>1?table(V,['','今回','のこり'],range(V.n).filter(q=>!V.out[q]||d[q]).map(q=>({me:q===me,c:[nm(q),sg(d[q]),V.chip[q]]}))):`<p class="pl">のこり ${num(V.chip[me])}</p>`}}

/* ================= トランプ ================= */
const ruleS=(V,q)=>typeof V.hand[q]==='number'?V.hand[q]:V.hand[q].length;
const rankSum=(V,me,lab,ex)=>({t:V.sum.r[0]===me?'あなたの勝ち':nm(V.sum.r[0])+'の勝ち',h:table(V,['',lab,'合計'],V.sum.r.map((q,i)=>({me:q===me,c:[nm(q),ex?ex(q,i):(i+1)+'位',V.tot[q]+'点']})))});
UI.daifugo={cw:86,draw(V,me,s){s.c=s.c||[];const h=V.hand[me],X=V.phase==='xchg'?V.give.find(g=>g.a===me&&!g.done):null,T=(V.phase==='seven'||V.phase==='ten')&&V.turn===me?V.q[0]:null,B=V.phase==='queen'&&V.turn===me?V.q[0].n:0,my=V.phase==='play'&&V.turn===me,M=my?FD.dfAll(V,h):[],ok=new Set(M.filter(m=>s.c.every(c=>m.includes(c))).flat());
  s.c=s.c.filter(c=>h.includes(c));s.r=B?s.r||[]:[];const can=X?s.c.length===X.k:my&&s.c.length&&!!FD.dfFit(V,s.c);const P=V.pile.slice(-2),tl=V.prev||V.title;
  const give=V.give&&V.give.find(g=>(g.a===me||g.b===me)&&g.got),gx=give&&V.pile.length===0&&!V.fin.length&&V.last<0?(give.a===me?`もらった：${give.got.map(FD.cname).join(' ')}`:give.done&&give.done.length?`もらった：${give.done.map(FD.cname).join(' ')}`:''):'';
  return{top:`${V.round}／${V.o.len}回`,seats:seats(V,q=>({on:V.turn===q&&['play','seven','ten','queen'].includes(V.phase),dim:V.pass[q]&&V.phase==='play'||!ruleS(V,q),t:V.fin.includes(q)?`${V.fin.indexOf(q)+1}位あがり`:V.low.includes(q)?'最下位':`${num(ruleS(V,q),'枚')}${V.pass[q]?'・パス':''}`,h:tl?`<i class="cnt">${tl[q]}</i>`:''})),
    mid:B?`<div class="bomb"><p class="ph">全員が捨てる数字を${B>1?B+'つまで':''}選ぶ</p><div>${range(13,i=>(i+2)%13+1).map(r=>`<button type="button" data-a="bn:${r}" class="${s.r.includes(r)?'on':''}" aria-pressed="${s.r.includes(r)}">${FD.RN[r]}<small>${h.filter(c=>suit(c)<4&&rank(c)===r).length||''}</small></button>`).join('')}</div></div>`:`<div class="pile">${P.length?P.map((p,i)=>`<div class="set${i<P.length-1?' old':''}">${p.c.map(c=>card(c,{f:'s'+p.s})).join('')}</div>`).join(''):`<p class="ph">${V.phase==='xchg'?'カード交換':gx||''}</p>`}</div><div class="chips">${V.rev?'<span class="chip red">革命中</span>':''}${V.jb?'<span class="chip red">11バック</span>':''}${V.lock?`<span class="chip">しばり ${V.lock.map(SC).join('')}</span>`:''}${V.nl?'<span class="chip">数字しばり</span>':''}${V.dir<0?'<span class="chip">逆回り</span>':''}${V.passed&&V.passed.c.length?`<span class="chip">${V.passed.to===me?nm(V.passed.from)+'から':nm(V.passed.to)+'へ'} ${V.passed.c.map(FD.cname).join(' ')}</span>`:''}</div>`,
    low:`<div class="me-row" data-z="s${me}"><span>${tl?tl[me]:'あなた'}</span><span>${num(h.length,'枚')}</span></div>`,
    msg:X?`${nm(X.b)}に渡す札を${X.k}枚選ぶ`:T?T.k==='seven'?`${nm(T.to)}に${T.n}枚まで渡す`:`${T.n}枚まで捨てられる`:B?'':V.phase==='seven'?`${nm(V.turn)}が渡す札を選んでいます`:V.phase==='ten'?`${nm(V.turn)}が捨てる札を選んでいます`:V.phase==='queen'?`${nm(V.turn)}が数字を選んでいます`:V.phase==='xchg'?'交換を待っています':V.phase==='clear'?'場を流します':my?(s.c.length?(can?'これで出せる':FD.dfWhy(V,s.c)):M.length?FD.dfNeed(V):`${FD.dfNeed(V)}。持っていない`):V.phase==='play'?who(V,V.turn):'',
    btns:X?btn('give','渡す','pri',!can):T?btn('toss',s.c.length?`${s.c.length}枚${T.k==='seven'?'渡す':'捨てる'}`:T.k==='seven'?'渡さない':'捨てない',s.c.length?'pri':'',s.c.length>T.n):B?btn('bomb','決める','pri',!s.r.length||s.r.length>B):my?btn('pass','パス',M.length?'':'pri',!V.field)+(M.length?btn('play','出す','pri',!can):''):'',
    hand:hand(h,c=>card(c,{a:X||T||my||V.phase==='play'?'c:'+c:'',cls:(s.c.includes(c)?'up ':'')+(my&&!ok.has(c)&&!s.c.includes(c)?'fade':'')}))}},
  on(V,me,s,a,v){if(a==='c'){v=+v;const i=s.c.indexOf(v);if(i>=0)s.c.splice(i,1);else{const M=V.phase==='play'&&V.turn===me?FD.dfAll(V,V.hand[me]):null;if(M&&s.c.length&&!M.some(m=>m.includes(v)&&s.c.every(c=>m.includes(c))))s.c=[];s.c.push(v)}return}
    if(a==='bn'){v=+v;const i=s.r.indexOf(v),n=V.q[0].n;if(i>=0)s.r.splice(i,1);else if(n===1)s.r=[v];else if(s.r.length<n)s.r.push(v);return}if(a==='bomb')return{t:'bomb',r:s.r};if(a==='toss')return{t:'toss',c:s.c};if(a==='pass')return{t:'pass'};if(a==='play')return{t:'play',c:s.c};if(a==='give')return{t:'give',c:s.c}},
  sum(V,me){const x=rankSum(V,me,'身分',q=>V.title[q]);x.t=V.title[me];return x}};

const narW=FD.narW=()=>Math.min((env.H-86)/7.2,env.W*.555/13-2);
UI.shichi={cw:64,draw(V,me,s){const my=V.phase==='play'&&V.turn===me,h=V.hand[me],W=env.TW-16,/* 横向きのスマホは、左に相手と手札、右に盤 */sd=env.H<480&&env.W>600&&!document.body.classList.contains('lesbig'),cw=Math.min((W-24)/13,(env.H*.78-(env.W>1000?305:235))/5.9),pic=!sd&&cw>=46;const any=h.some(c=>FD.shOk(V,c));
  const cell=c=>V.board[c]?pic?card(c,{cls:V.hot===c?'hot':'',f:'last'}):`<span class="tc u${suit(c)}${V.hot===c?' hot':''}" data-k="t${c}" data-f="last"><b>${FD.RN[rank(c)]}</b><i>${FD.SU[suit(c)]}</i></span>`:`<span class="tc no${s.c===c?' tgt':''}"><b>${FD.RN[rank(c)]}</b></span>`;
  return{top:`${V.round}／${V.o.len}回`,seats:seats(V,q=>({on:V.turn===q&&V.phase==='play',dim:!ruleS(V,q),t:V.fin.includes(q)?`${V.fin.indexOf(q)+1}位あがり`:V.low.includes(q)?'脱落':`${num(ruleS(V,q),'枚')}・パス${V.ps[q]}`})),
    mid:`<div class="narabe${pic?' pic':''}${sd?' sd':''}" style="--cw:${Math.min(sd?narW():pic||env.W>1000?cw:(W-24)/13,92*env.big).toFixed(1)}px">${range(4,s=>range(13,r=>cell(s*13+r)).join('')).join('')}</div>`,fix:1,low:`<div class="me-row" data-z="s${me}"><span>あなた</span><span>${num(h.length,'枚')}</span></div>`,
    msg:my?s.sure?'パスを使いきっています。脱落していい？':s.c!=null?`${FD.cname(s.c)}を置く`:any?'光っている札が置ける':V.ps[me]>=V.o.ps?'置ける札も、パスも残っていない':'置ける札がない':V.phase==='play'?h.length?who(V,V.turn):'観戦中':'',btns:my?btn('pass',V.ps[me]>=V.o.ps?s.sure?'脱落する':'あきらめる':`パス<small>のこり${V.o.ps-V.ps[me]}回</small>`,any?'':'pri')+(any?btn('go','置く','pri',s.c==null):''):'',
    hand:hand(h,c=>card(c,{a:my?(FD.shOk(V,c)?'c:':'no:')+c:'',cls:my?FD.shOk(V,c)?s.c===c?'up':'can':'fade':''}),sd?{max:env.W<740?46:58,lo:36,min:22,W:env.W*.42}:{})}},
  why(V,me,s,c){const k=suit(c),r=rank(c),d=r<7?1:-1;for(let i=r+d;i!==7;i+=d)if(!V.board[k*13+i-1])return`先に${FD.SU[k]}${FD.RN[i]}が出ていないと置けません`;return''},
  on(V,me,s,a,v){if(a==='c'){if(env.quick||s.c===+v)return{t:'play',c:+v};s.c=+v;s.sure=0;return}if(a==='go')return{t:'play',c:s.c};if(a==='pass'){if(V.ps[me]>=V.o.ps&&V.hand[me].some(c=>FD.shOk(V,c))&&!s.sure){s.sure=1;return}return{t:'pass'}}},
  sum(V,me){return rankSum(V,me,'順位',(q,i)=>V.low.includes(q)?'脱落':(i+1)+'位')}};

UI.baba={cw:74,draw(V,me){const my=V.phase==='play'&&V.turn===me,h=V.hand[me],f=V.from,n=ruleS(V,f);const sh=V.pair||(V.got!=null&&(V.turn===me||f===me)?[V.got]:null);
  const W=env.TW-30,cw=Math.min(84*env.big,W/4.6),st=Math.min(cw*.8,n>1?(W-cw)/(n-1):cw);
  return{top:V.o.len>1?`${V.round}／${V.o.len}回`:'',seats:seats(V,q=>({on:V.turn===q&&V.phase!=='end',dim:!ruleS(V,q)&&V.phase!=='end',t:V.fin.includes(q)?`${V.fin.indexOf(q)+1}位あがり`:num(ruleS(V,q),'枚')})),
    mid:`<div class="babam">${V.phase==='got'&&sh?`<div class="set">${sh.map(c=>card(c,{f:'s'+f,cls:'hot'})).join('')}</div>`:V.phase!=='end'?`<p class="ph">${my?`${nm(f)}から1枚引く`:f===me?`${nm(V.turn)}があなたから引きます`:`${nm(V.turn)}が${nm(f)}から引きます`}</p>${f===me?'':`<div class="fan" style="--cw:${cw}px;--ov:${st-cw}px">${range(n,i=>card(null,{a:my?'dr:'+i:'',k:`b${f}_${i}`})).join('')}</div>`}`:''}</div>`,
    low:`<div class="me-row" data-z="s${me}"><span>あなた</span><span>${num(h.length,'枚')}</span></div>`,msg:V.phase==='got'?V.pair?'そろった！':'':my?'裏の札を1枚タップ':h.length||V.phase==='end'?'':'あがり！',btns:'',hand:hand(h,c=>card(c,{}))}},
  on(V,me,s,a,v){if(a==='dr')return{t:'draw',i:+v}},
  sum(V,me){const x=rankSum(V,me,'順位'),L=V.sum.r[V.sum.r.length-1];x.t=L===me?'あなたの負け':nm(L)+'の負け';if(V.sum.off!=null)x.h=`<p>ジジは ${FD.RN[rank(V.sum.off)]} でした</p>`+x.h;return x}};

const h1=(V,me)=>V.hand[me].some(c=>rank(c)===V.num);
UI.doubt={cw:78,draw(V,me,s){s.c=(s.c||[]).filter(c=>V.hand[me].includes(c));const my=V.phase==='play'&&V.turn===me,call=V.phase==='call'&&V.last.s!==me&&V.ans[me]===null,O=V.open;
  return{top:`${V.round}／${V.o.len}回`,seats:seats(V,q=>({on:V.phase==='play'&&V.turn===q,t:V.out.includes(q)?'あがり':num(ruleS(V,q),'枚')})),
    mid:`<div class="dbt">${O?`<p class="ph">${nm(O.by)}がダウト！ ${O.ok?'本当だった':'うそだった'}</p><div class="set">${O.c.map(c=>card(c,{f:'pile',cls:rank(c)===V.last.num?'':'bad'})).join('')}</div><p class="ph">${nm(O.to)}が${V.pile}枚引き取り</p>`:`<div class="heap" data-z="pile">${V.pile?range(Math.min(V.pile,6),i=>card(null,{k:'p'+(V.pile-i),f:V.last?'s'+V.last.s:'',st:`--r:${(V.pile-i)*47%50-25}deg`})).reverse().join(''):''}</div><p class="ph">${V.phase==='call'?`${nm(V.last.s)}「${num(FD.RN[V.last.num])}が${V.last.k}枚」`:`つぎは ${num(FD.RN[V.num])}`}</p><small>場に${V.pile}枚${V.o.lap?`・${Math.min(V.lap+1,V.o.lap)}／${V.o.lap}周目`:''}</small>`}</div>`,
    low:`<div class="me-row" data-z="s${me}"><span>あなた</span><span>${num(V.hand[me].length,'枚')}</span></div>`,
    msg:my?h1(V,me)?`${FD.RN[V.num]}を出す番。光っているのが本物`:`${FD.RN[V.num]}を出す番。持っていないので、うそをつく`:call?`${nm(V.last.s)}を疑う？`:V.phase!=='end'&&V.out.includes(me)?'あがり！ 2人目を待っています':V.phase==='call'?'ようすを見ています':V.phase==='play'?who(V,V.turn):'',btns:my?btn('play',s.c.length?`${s.c.length}枚出す`:'出す','pri',!s.c.length||s.c.length>V.o.mx):call?btn('ok','見送る')+btn('dbt','ダウト！','pri'):'',
    hand:hand(V.hand[me],c=>card(c,{a:V.phase!=='end'?'c:'+c:'',cls:(s.c.includes(c)?'up ':'')+(my&&rank(c)===V.num?'can':'')}))}},
  on(V,me,s,a,v){if(a==='c'){v=+v;const i=s.c.indexOf(v);if(i>=0)s.c.splice(i,1);else if(V.o.mx===1)s.c=[v];else if(s.c.length<V.o.mx)s.c.push(v);return}if(a==='play')return{t:'play',c:s.c};if(a==='dbt')return{t:'call',d:true};if(a==='ok')return{t:'call',d:false}},
  sum(V,me){const x=rankSum(V,me,'のこり',q=>V.out.includes(q)?'あがり':V.sum.k[q]+'枚');if(V.sum.e)x.t='引き分け';return x}};

UI.shinkei={cw:92,draw(V,me){const my=V.phase==='play'&&V.turn===me,N=V.pos.length,W=env.TW-16,H=env.H-(V.n>1?285:225);let b=[0,1,0];for(let c=4;c<=13;c++){const r=Math.ceil(N/c),w=Math.min((W-(c-1)*5)/c,(H-(r-1)*5)/r/1.42,96*env.big),g=N%c?w*.86:w;if(g>b[2])b=[w,c,g]}
  return{top:`${V.o.k}枚`,seats:seats(V,q=>({on:V.turn===q&&V.phase!=='end',t:num(V.tot[q],'枚')})),fix:1,mid:`<div class="mem" style="--cw:${b[0].toFixed(1)}px;--cc:${b[1]}">${V.pos.map((c,i)=>V.gone[i]>=0?'<span class="c gone"></span>':card(c<0?null:c,{k:'m'+i,a:my&&c<0?'f:'+i:'',cls:c>=0?'open':''})).join('')}</div>`,
    low:`<div class="me-row" data-z="s${me}"><span>あなた</span><span>${V.n>1?num(V.tot[me],'枚'):`ミス ${num(V.miss)}`}</span></div>`,msg:V.phase==='hit'?'ペア！':V.phase==='miss'?'ちがった':V.phase==='end'?'':my?V.open.length?'もう1枚めくる':'1枚めくる':who(V,V.turn),btns:'',hand:''}},
  on(V,me,s,a,v){if(a==='f')return{t:'flip',i:+v}}};

UI.speed={cw:96,draw(V,me,s){const o=1-me,lit=V.o.lit!==false,mv=V.phase==='play'?FD.spM(V,me):[],W=Math.min(env.W,760*env.big)-20,cw=Math.min(100*env.big,(W-90)/4.2,env.H*.15);const row=(q,mine)=>`<div class="sp-row${mine?' mine':''}" data-z="s${q}">${`<div class="deck">${V.stock[q]?card(null,{k:'st'+q}):'<span class="c slot"></span>'}<small>${V.stock[q]}</small></div>`}${V.hand[q].map((c,i)=>c==null?'<span class="c slot"></span>':card(c,{a:mine?'c:'+i:'',f:'s'+q,cls:mine?(s.c===i?'up ':'')+(lit&&mv.some(m=>m.i===i)?'can':''):''})).join('')}</div>`;
  return{top:'',seats:'',fix:1,mid:`<div class="speed" style="--cw:${cw.toFixed(1)}px"><p class="ph">${nm(o)}</p>${row(o)}<div class="sp-c">${[0,1].map(p=>`<button type="button" class="pl2${s.c!=null&&(!lit||mv.some(m=>m.i===s.c&&m.p===p))?' glow':''}" data-a="p:${p}">${V.pile[p].length?V.pile[p].slice(-2).map(c=>card(c,{f:'sx'})).join(''):'<span class="c slot"></span>'}</button>`).join('')}</div>${row(me,1)}</div>`,low:'',msg:V.phase==='flip'?V.wait?'用意…':'せーの':V.phase==='end'?'':s.c!=null?'どちらに出す？':!lit?'1つ違いの札を出す':mv.length?'光っている札をタップ':'出せる札がない',btns:'',hand:''}},
  on(V,me,s,a,v){const mv=FD.spM(V,me);if(a==='c'){const m=mv.filter(x=>x.i===+v);if(m.length===1){s.c=null;return m[0]}s.c=m.length&&s.c!==+v?+v:null;return}if(a==='p'&&s.c!=null){const m=mv.find(x=>x.i===s.c&&x.p===+v);s.c=null;return m}}};

UI.seven={cw:52,draw(V,me,s){const h=V.hand[me];s.c=(s.c||[]).filter(c=>h.includes(c));const my=V.turn===me&&V.phase==='meld',dr=V.turn===me&&V.phase==='draw',cl=V.claim&&V.claim.can[me]&&V.claim.ans[me]===null?V.claim.can[me]:null,mine=V.meld.some(m=>m.s===me),one=s.c.length===1?s.c[0]:null,top=V.dis[V.dis.length-1];
  const sug=my&&!s.c.length?FD.sbFind(h):null,att=my&&mine?h.filter(c=>FD.sbLay(V.meld,c)>=0):[],glow=one!=null&&mine&&V.meld.some(m=>FD.sbOk(m.c.concat(one)));const srt=h.slice().sort((a,b)=>s.by?rank(a)-rank(b)||a-b:a-b);
  return{top:`${V.round}／${V.o.len}回`,seats:seats(V,q=>({on:V.turn===q&&['draw','meld'].includes(V.phase),t:`${num(ruleS(V,q),'枚')}・${V.tot[q]}点`})),
    mid:`<div class="sbr"><div class="sb-top"><button type="button" class="deck${dr?' glow':''}" data-z="deck" ${dr?'data-a="draw"':'disabled'}>${card(null,{k:'dk'})}<small>${V.deck}</small></button><div class="deck" data-z="dis">${top!==undefined?card(top,{f:'last',cls:cl?'hot':''}):'<span class="c slot"></span>'}</div></div><div class="melds">${V.meld.map((m,i)=>{const ok=my&&mine&&one!=null&&FD.sbOk(m.c.concat(one));return`<button type="button" class="ml${ok?' glow':''}" ${ok?`data-a="lay:${i}"`:'disabled'}><small>${nm(m.s)}</small><span>${m.c.map(c=>card(c,{f:'s'+m.s})).join('')}</span></button>`}).join('')}</div></div>`,
    low:`<div class="me-row" data-z="s${me}"><span>あなた</span><span>${V.tot[me]}点</span><button type="button" class="lnk" data-a="sort">${s.by?'マーク順':'数字順'}に並べる</button></div>`,
    msg:cl?`${FD.cname(top)} を取りますか？`:dr?'山札から1枚引く':my?s.c.length>1?FD.sbOk(s.c)?'組になっている':'組になっていない':glow?'光っている組に付けられる':one!=null?'':sug?'光っている札で組が作れる':att.length?'光っている札は、場の組に付けられる':'いらない札を選んで捨てる':V.phase==='claim'?'ようすを見ています':V.phase==='end'?'':who(V,V.turn),
    btns:cl?cl.map((o,i)=>btn('take:'+i,`${o.k==='pon'?'ポン':'チー'} ${o.c.map(FD.cname).join('')}`,'pri')).slice(0,4).join('')+btn('no','見送る'):dr?btn('draw','引く','pri'):my?btn('meld','組を出す',s.c.length&&FD.sbOk(s.c)?'pri':'',!sug&&(!s.c.length||!FD.sbOk(s.c)))+btn('drop','捨てる',s.c.length&&FD.sbOk(s.c)?'':'pri',one==null):'',
    hand:hand(srt,c=>card(c,{a:V.phase!=='end'?'c:'+c:'',f:'deck',cls:(s.c.includes(c)?'up ':'')+(V.got===c?'new ':'')+((sug||(s.c.length?[]:att)).includes(c)?'can':'')}))}},
  keep:1,on(V,me,s,a,v){if(a==='c'){v=+v;const i=s.c.indexOf(v);i>=0?s.c.splice(i,1):s.c.push(v);return}if(a==='sort'){s.by=!s.by;return}if(a==='draw')return{t:'draw'};if(a==='meld'){if(!s.c.length){s.c=FD.sbFind(V.hand[me])||[];return}const c=s.c;s.c=[];return{t:'meld',c}}if(a==='drop'){const c=s.c[0];s.c=[];return{t:'drop',c}}if(a==='lay'){const c=s.c[0];s.c=[];return{t:'lay',c,m:+v}}if(a==='take')return{t:'claim',c:V.claim.can[me][+v].c};if(a==='no')return{t:'claim',c:null}},
  sum(V,me){return{t:V.sum.w<0?'流局':V.sum.w===me?'あなたのあがり':nm(V.sum.w)+'のあがり',h:table(V,['','この回','合計'],range(V.n).sort((a,b)=>V.tot[a]-V.tot[b]).map(q=>({me:q===me,c:[nm(q),sg(V.sum.pt[q]),V.tot[q]+'点']})))}}};

const ld=V=>V.trick[0].c===52?V.high.su:suit(V.trick[0].c);
UI.napoleon={why(V){return V.trick.length?`${FD.SU[ld(V)]}を持っているので、${FD.SU[ld(V)]}を出します`:'1回目はジョーカーから始められません'},cw:78,draw(V,me,s){const N=V.high&&V.phase!=='bid'?V.high.s:-1,my=V.turn===me,t=V.high&&V.high.su,role=q=>q===N?'ナポレオン':V.adjS===q||(q===me&&V.imAdj)?'副官':'',h=V.hand[me];s.c=s.c||[];
  if(V.phase==='bid'&&my){if(s.su==null){const cnt=[0,1,2,3].map(x=>h.filter(c=>suit(c)===x).length);s.su=cnt.indexOf(Math.max(...cnt))}const need=V.high?(V.high.n+(s.su<V.high.su?0:1)):V.o.low;s.n=Math.min(20,Math.max(need,s.n||0));s.need=need}
  const L=V.phase==='play'&&my?FD.napLegal(V,me):null,team=q=>q===N||q===V.adjS||(q===me&&V.imAdj);const np=N>=0?sum(V.got.map((g,q)=>q===N||q===V.adjS?g.length:0)):0;
  let mid='';
  if(V.phase==='bid'||V.phase==='redeal')mid=`<div class="bidm"><p class="ph">${V.high?`いまの宣言　${nm(V.high.s)}　${SC(V.high.su)}${num(V.high.n,'枚')}`:'まだ宣言がありません'}</p>${my&&V.phase==='bid'&&s.need<=20?`<div class="bidp"><div class="sus" role="group" aria-label="切り札">${range(4,x=>`<button type="button" class="${s.su===x?'on':''}" data-a="su:${x}" aria-pressed="${s.su===x}">${SC(x)}</button>`).join('')}</div><div class="stp"><button type="button" data-a="n:-1" aria-label="減らす" ${s.n<=s.need?'disabled':''}>−</button><b>${s.n}枚</b><button type="button" data-a="n:1" aria-label="増やす" ${s.n>=20?'disabled':''}>＋</button></div></div>`:''}</div>`;
  else if(V.phase==='call'&&my){const U=[3,2,1,0][t],o=[0,t*13+10,U*13+10,t*13,t*13+12,t*13+11,52,13,26,39].filter((c,i,a)=>a.indexOf(c)===i);mid=`<div class="callm"><p class="ph">副官にする札を選ぶ</p><div class="set wrap" style="--cw:${Math.min(76,(Math.min(env.W,560)-50)/5,env.H*.085).toFixed(0)}px">${o.map(c=>card(c,{a:'pick:'+c,k:'q'+c,cls:(s.p===c?'up ':'')+(h.includes(c)?'fade':'')})).join('')}</div><label class="oth">ほかの札<select data-s="pick"><option value="">選ぶ</option>${range(53,c=>c).map(c=>`<option value="${c}"${s.p===c?' selected':''}>${FD.cname(c)}</option>`).join('')}</select></label></div>`}
  else mid=`<div class="trick n${V.trick.length}">${V.trick.map(x=>`<div class="tk p${(x.s-me+5)%5}">${card(x.c,{f:'s'+x.s,cls:V.phase==='trick'&&V.win===x.s?'hot':''})}<small>${nm(x.s)}</small></div>`).join('')}</div>`;
  return{top:`${V.round}／${V.o.len}回`,seats:seats(V,q=>({on:V.turn===q&&!['end','trick','redeal'].includes(V.phase),dim:V.phase==='bid'&&V.no[q],t:V.phase==='bid'?V.high&&V.high.s===q?`${SC(V.high.su)}${V.high.n}`:V.no[q]?'パス':'':`絵札${num(V.got[q].length)}`,h:role(q)?`<i class="cnt role">${role(q)}</i>`:''})),
    mid:(N>=0?`<div class="chips"><span class="chip">切り札 ${SC(t)}</span><span class="chip">${num(np)}／${V.high.n}枚</span>${V.adj!=null?`<span class="chip">副官 ${V.adj===52?'ジョーカー':SC(suit(V.adj))+FD.RN[rank(V.adj)]}</span>`:''}</div>`:'')+mid,
    low:`<div class="me-row" data-z="s${me}"><span>${N>=0?role(me)||'連合軍':'あなた'}</span>${V.phase==='play'||V.phase==='trick'?`<span>絵札${num(V.got[me].length)}</span>`:''}</div>`,
    msg:V.phase==='redeal'?'全員パス。配りなおし':V.phase==='bid'?my?'絵札を何枚取れそう？':who(V,V.turn):V.phase==='call'?my?'':nm(N)+'が副官を選んでいます':V.phase==='bury'?my?`いらない札を3枚選ぶ（${s.c.length}／3）`:nm(N)+'が場札を交換しています':V.phase==='play'?my?V.trick.length?h.some(c=>c!==52&&suit(c)===ld(V))?`${FD.SU[ld(V)]}を出す`:'何を出してもいい':'好きな札から始める':who(V,V.turn):V.phase==='trick'?nm(V.win)+'が取りました':'',
    btns:V.phase==='bid'&&my?btn('pass','パス')+(s.need<=20?btn('bid','宣言する','pri'):''):V.phase==='call'&&my?btn('call','決める','pri',s.p==null):V.phase==='bury'&&my?btn('bury','捨てる','pri',s.c.length!==3):V.phase==='play'&&my?btn('go','出す','pri',!s.c.length):'',
    hand:hand(h,c=>card(c,{a:V.phase==='bury'&&my||L&&L.includes(c)?'c:'+c:L?'no:'+c:'',cls:(s.c.includes(c)?'up ':'')+(L&&!L.includes(c)?'fade ':'')+(V.fresh&&V.fresh.includes(c)?'new':'')}))}},
  on(V,me,s,a,v){if(a==='su'){s.su=+v;return}if(a==='n'){s.n+=+v;return}if(a==='pass')return{t:'pass'};if(a==='bid')return{t:'bid',n:s.n,su:s.su};if(a==='pick'){s.p=v===''?null:+v;return}if(a==='call')return{t:'call',c:s.p};if(a==='go')return{t:'play',c:s.c[0]};if(a==='bury')return{t:'bury',c:s.c};
    if(a==='c'){v=+v;if(V.phase==='play'){if(env.quick||s.c[0]===v)return{t:'play',c:v};s.c=[v];return}const i=s.c.indexOf(v);if(i>=0)s.c.splice(i,1);else if(s.c.length<3)s.c.push(v)}},
  sum(V,me){const S=V.sum;return{t:S.win?'ナポレオン軍の勝ち':'連合軍の勝ち',h:`<p>${SC(S.bid.su)}${S.bid.n}枚の宣言で ${num(S.n,'枚')}</p>`+table(V,['','','この回','合計'],range(5).sort((a,b)=>V.tot[b]-V.tot[a]).map(q=>({me:q===me,c:[nm(q),q===S.N?'ナポレオン':q===S.A?'副官':'連合',sg(S.d[q]),sg(V.tot[q])]})))}}};

UI.poker={cw:66,draw(V,me,s){const E=V.phase==='end',my=V.phase==='bet'&&V.turn===me,sw=V.phase==='swap'&&!V.fold[me]&&!V.sw[me],hl=V.hole[me],pot=sum(V.in),to=V.cur-V.bet[me],mx=V.bet[me]+V.chip[me],mn=Math.min(mx,V.cur+V.minr),canR=my&&mx>V.cur;s.c=(s.c||[]).filter(c=>hl.includes(c));
  if(canR){if(s.r==null)s.r=mn;s.r=Math.max(mn,Math.min(mx,s.r))}const hn=hl.length&&hl[0]!=null&&!V.fold[me]?FD.pkName(FD.pkVal(hl.concat(V.board))):'';const W=q=>E&&V.sum.w.includes(q);
  const q3=canR?[['最小',mn],['1/2',Math.round(V.cur+(pot+to)*.5)],['ポット',V.cur+pot+to],['全部',mx]].filter((x,i)=>i===0||i===3||(x[1]>mn&&x[1]<mx)):[];
  return{top:`${V.round}回目`,seats:seats(V,q=>({on:V.phase==='bet'&&V.turn===q||V.phase==='swap'&&!V.fold[q]&&!V.sw[q],dim:V.fold[q]&&!W(q),t:V.out[q]?'抜けた':num(V.chip[q]),h:`<div class="hc">${V.hole[q].map((c,i)=>card(c,{k:c==null?`x${q}_${i}`:undefined,cls:'tiny'})).join('')}</div><i class="cnt">${W(q)?`+${V.sum.win[q]}${V.sum.name[q]?' '+V.sum.name[q]:''}`:E&&V.sum.name[q]?V.sum.name[q]:V.bet[q]?`${chs(V.bet[q],1)}${esc(V.say[q])}${/\d/.test(V.say[q])?'':' '+V.bet[q]}`:esc(V.say[q])}</i>${V.btn===q?'<u class="db">D</u>':''}`})),
    mid:`<div class="pk"><div class="pot" data-z="pot">${chs(pot)}<span>ポット ${num(pot)}</span></div>${V.o.type==='draw'?'':`<div class="set brd" data-z="deck">${range(5,i=>V.board[i]!==undefined?card(V.board[i],{f:'deck'}):'<span class="c slot"></span>').join('')}</div>`}</div>`,
    low:`<div class="me-row" data-z="s${me}">${money(V)}${V.btn===me?'<u class="db">D</u>':''}<span>${V.bet[me]?`${chs(V.bet[me],1)}${esc(V.say[me])}${/\d/.test(V.say[me])?'':' '+V.bet[me]}`:esc(V.say[me])}</span><span class="hn">${hn}</span></div>${canR&&s.o?`<div class="rz"><div class="rzc">${chs(s.r,1)}</div><div class="q3">${q3.map(([t,v])=>`<button type="button" data-a="r:${v}" class="${s.r===v?'on':''}">${t}</button>`).join('')}</div><input type="range" min="${mn}" max="${mx}" value="${s.r}" data-s="r" aria-label="賭ける数"></div>`:''}`,
    msg:sw?'いらない札を選ぶ':V.phase==='swap'?'交換中':my?to>0?`続けるには、あと${Math.min(to,V.chip[me])}`:'まだ誰も賭けていない':V.phase==='bet'?V.fold[me]?'降りています':who(V,V.turn):'',
    btns:sw?btn('swap',s.c.length?`${s.c.length}枚替える`:'替えない','pri'):my?btn('fold','降りる<small>やめる</small>','',to<=0)+btn('call',to>0?`コール<small>${Math.min(to,V.chip[me])}出す</small>`:'チェック<small>出さない</small>',s.o?'':'pri')+(canR?s.o?btn('raise',s.r===mx?'オールイン':`${V.cur?'レイズ':'ベット'} ${s.r}`,'pri'):btn('open',V.cur?'レイズ<small>上乗せ</small>':'ベット<small>賭ける</small>'):''):'',
    hand:hl.length?hand(hl,c=>card(c,{a:sw&&c!=null?'c:'+c:'',f:'deck',cls:s.c.includes(c)?'up':''}),{max:92,hp:.15}):''}},
  on(V,me,s,a,v){if(a==='c'){v=+v;const i=s.c.indexOf(v);i>=0?s.c.splice(i,1):s.c.push(v);return}if(a==='swap')return{t:'swap',c:s.c};if(a==='fold')return{t:'fold'};if(a==='call')return{t:'call'};if(a==='open'){s.o=1;return}if(a==='r'){s.r=+v;return}if(a==='raise')return{t:'raise',to:s.r}},
  sum(V,me){const S=V.sum,w=S.w[0],x=cashSum(V,me);x.t=S.w.length>1?'山分け':`${nm(w)}の勝ち${S.show&&S.name[w]?'':''}`;x.sub=S.show&&S.name[w]?S.name[w]:'';return x}};

UI.blackjack={cw:80,draw(V,me,s){const bet=V.phase==='bet'&&!V.bets[me]&&!V.out[me]&&!V.skip[me];s.u=s.u||auto(V);if(bet&&s.b==null)s.b=Math.min(FD.lastBet||10,V.chip[me]);const m=V.phase==='play'&&V.turn===me?FD.bjM(V,me):[],D=V.dl.filter(c=>c!=null),dv=D.length?FD.bj(D):null;
  const H=q=>V.hands[q].map((h,i)=>{const b=FD.bj(h.c),on=V.turn===q&&V.hi===i&&V.phase==='play';return`<div class="bh${on?' on':''}"><div class="stack h">${h.c.map(c=>card(c,{f:'deck'})).join('')}</div><span class="pt">${h.r&&V.phase==='end'?h.r:b.t>21?'バースト':b.t+(b.soft&&b.t<21&&!h.done?`／${b.t-10}`:'')}</span><small>${chs(h.b,1)}${h.b}</small></div>`}).join('');
  return{top:`${V.round}回目`,seats:seats(V,q=>({on:V.phase==='bet'?!V.bets[q]&&!V.out[q]&&!V.skip[q]:V.turn===q,dim:V.out[q],t:num(V.chip[q]),h:V.hands[q].length?`<div class="hc bjs">${V.hands[q].map(h=>`<span>${h.c.map(c=>card(c,{cls:'tiny',f:'deck'})).join('')}<i class="cnt">${h.r&&V.phase==='end'?h.r:FD.bj(h.c).t}</i></span>`).join('')}</div>`:''})),
    mid:`<div class="bjm"><div class="dl" data-z="deck"><span>ディーラー</span><div class="stack h">${V.dl.length?V.dl.map((c,i)=>card(c,{k:c==null?'dh':undefined,f:'deck'})).join(''):'<span class="c slot"></span><span class="c slot"></span>'}</div><span class="pt">${dv?dv.t>21?'バースト':dv.t:''}</span></div><div class="bhs">${V.hands[me].length?H(me):bet?`<div class="betc">${chs(s.b)}${num(s.b)}</div>`:''}</div></div>`,
    low:`<div class="me-row" data-z="s${me}">${money(V)}${bet?chipRow(V.chip[me],0):''}</div>`,
    msg:bet?s.b?`${s.b}賭ける`:'下のチップで賭ける数を決める':V.phase==='bet'?'ほかの人を待っています':m.length?'':V.phase==='dealer'?'':V.phase==='play'?who(V,V.turn):'',
    btns:bet?btn('clr','取り消す','',!s.b)+btn('go','配る','pri',!s.b):m.length?[['sur','降りる<small>半分戻る</small>'],['split','スプリット<small>2つに分ける</small>'],['double','ダブル<small>倍で1枚だけ</small>'],['stand','スタンド<small>止める</small>'],['hit','ヒット<small>引く</small>','pri']].filter(x=>m.includes(x[0])).map(x=>btn('m:'+x[0],x[1],x[2]||'')).join(''):'',hand:''}},
  on(V,me,s,a,v){if(a==='unit'){s.b=Math.min(V.chip[me],s.b+ +v);return}if(a==='clr'){s.b=0;return}if(a==='go'){FD.lastBet=s.b;return{t:'bet',x:s.b}}if(a==='m')return{t:v}},
  sum(V,me){return cashSum(V,me)}};
FD.uh={hand,seats,num,who,table,sg,ruleS,money,chipRow,chs,auto,cashSum,SC,nm,capt,fieldH,hanaMsg,hanaBtn,hanaHand,hanaOn};
})();
