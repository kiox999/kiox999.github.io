/* スリートリックス・怪盗と3人の刑事たち・スカート */
(function(){
'use strict';
const FD=globalThis.FD,{ev,bad,take,rnd,shuffle,range,suit,rank,clone,sum}=FD,TR=FD.trk,hi=TR.hi;
const next=function(S){if(S.phase==='end'&&!S.over)this.deal(S)};

/* ================= スリートリックス ================= 3組取るのがいちばんいい */
const t3=(k,z)=>k===0?z:k<=3?k*k:-k;
/* 取りにいくか、逃げるか。もう3組取ったか、強い札が多すぎるなら逃げる */
const t3Want=(S,q)=>{const g=S.got[q];if(g>=3)return-1;const h=S.hand[q];return Array.isArray(h)&&g+h.filter(c=>hi(c)>=13).length>3+(h.length>8?1:0)?-1:1};
FD.t3=t3;
FD.reg(Object.assign({},TR.base,{
  id:'tricks3',cat:'trump',name:'スリートリックス',tn:'スリー<br>トリックス',min:4,max:4,n:4,sub:'4人',lv:true,
  opts:[{k:'len',l:'回数',c:[[4,'4回'],[8,'8回']],d:4},{k:'z',l:'0組の点',c:[[-5,'−5点'],[-3,'−3点（もとのルール）']],d:-5}],
  all:S=>[S.hand,S.trick.map(x=>x.c),S.used],
  init(S){S.dl=rnd(S)*4|0;this.deal(S)},
  deal(S){S.round++;S.dl=(S.dl+1)%4;const d=shuffle(S,range(52));S.hand=range(4,()=>TR.srt(d.splice(0,13)));S.su=-1;S.tc=null;S.own=-1;S.trick=[];S.used=[];S.got=[0,0,0,0];S.vd=range(4,()=>[0,0,0,0]);S.sum=null;S.win=-1;S.turn=(S.dl+1)%4;S.phase='play';ev(S,'deal')},
  act(S,p,a){if(S.phase!=='play'||p!==S.turn||a.t!=='play')bad();this.play(S,p,a)},
  end(S){const d=S.got.map(k=>t3(k,S.o.z));d.forEach((x,q)=>S.tot[q]+=x);S.sum={d,got:S.got.slice()};S.phase='end';ev(S,'win',d.indexOf(Math.max(...d)));if(S.round>=S.o.len)FD.finish(S,S.tot)},
  cpu(V,p,r,lv){const L=TR.legal(V,p);if(L.length<2)return{t:'play',c:L[0]};const pal=()=>-1;
    if(!lv)return{t:'play',c:TR.pick(V,p,r,7,t3Want(V,p),-1)};
    const N=lv>1?36:8,g=TR.pick(V,p,r,.2,t3Want(V,p),-1);let b=null,bs=-1e9;
    L.forEach(c=>{let s=c===g?.15:0;for(let i=0;i<N;i++){const G=TR.play(TR.deal(V,p,r),p,c,r,t3Want,pal),o=sum(G.map((k,q)=>q===p?0:t3(k,V.o.z)))/3;s+=(t3(G[p],V.o.z)-o*.3)/N}if(s>bs){bs=s;b=c}});return{t:'play',c:b}}
}));

/* ================= 怪盗と3人の刑事たち ================= カシオレ侍の創作ゲーム。ジョーカーを持つ人が怪盗 */
const JK=52,D7=32,KD=range(52).filter(c=>hi(c)>=7&&c!==6).concat(JK);
const kls=T=>{for(const x of T)if(x.c!==JK)return suit(x.c);return-1};
const kWin=T=>{const s=kls(T);let b=-1,w=T[0].s;T.forEach(x=>{const v=x.c===JK?99:suit(x.c)===s?hi(x.c):-1;if(v>b){b=v;w=x.s}});return w};
const kLegal=(h,T)=>{const s=kls(T);if(s<0||!h.some(c=>c!==JK&&suit(c)===s))return h;return h.filter(c=>c===JK||suit(c)===s)};
const kSort=h=>h.sort((a,b)=>(a===JK?-1:[3,2,0,1].indexOf(suit(a)))-(b===JK?-1:[3,2,0,1].indexOf(suit(b)))||hi(b)-hi(a));
FD.kaito={JK,D7,KD,lead:kls,win:kWin,legal:kLegal};
/* でたらめな打ち方（よわい） */
function kRough(W,p,r){const L=kLegal(W.hand[p],W.trick);if(L.length===1)return L[0];
  if(W.trick.some(x=>x.c===D7)){const w=L.filter(c=>kWin(W.trick.concat({s:p,c}))===p);if(w.length&&(p===W.thief||r()<.75))return w[r()*w.length|0]}
  else if(p===W.thief){const q=L.filter(c=>c!==JK);if(q.length)return q[r()*q.length|0]}
  return L[r()*L.length|0]}
/* 筋のいい打ち方。先読みの中でも使う。刑事は、ばれるまで誰が怪盗か知らないものとして打つ */
function kSmart(W,p,r){const h=W.hand[p],T=W.trick,L=kLegal(h,T);if(L.length===1)return L[0];if(r()<.06)return L[r()*L.length|0];
  const me=p===W.thief,d7=T.some(x=>x.c===D7),lo=a=>a.reduce((b,c)=>hi(c)<hi(b)?c:b),top=a=>a.reduce((b,c)=>hi(c)>hi(b)?c:b),any=a=>a[r()*a.length|0],N=L.filter(c=>c!==JK&&c!==D7),wins=L.filter(c=>kWin(T.concat({s:p,c}))===p),last=T.length===3;
  if(me){
    if(d7){if(L.includes(JK)){const w=wins.filter(c=>c!==JK);return last&&w.length?lo(w):JK}return wins.length?top(wins):lo(L)}
    if(!N.length)return L.includes(D7)&&L.length>1?(T.length?D7:JK):L[0];
    if(!T.length){const dm=N.filter(c=>suit(c)===2);/* ダイヤを出して、ダイヤの7をあぶり出す */if(dm.length&&!h.includes(D7)&&r()<.55)return top(dm);const o=N.filter(c=>suit(c)!==2);return any(o.length?o:N)}
    return r()<.6?lo(N):any(N)}
  if(d7)return wins.length?top(wins):lo(L);
  if(L.includes(D7)){if(!N.length)return L.includes(JK)?JK:D7;
    /* 怪盗がもう出していて、取れそうにないなら、ここで手放す */
    if(T.length){const w=kWin(T),tp=T.some(x=>x.s===W.thief);if(W.known&&tp&&w!==W.thief)return D7;if(!W.known&&last&&T.every(x=>x.c!==JK)&&r()<.5+.08*(8-h.length))return D7}}
  if(!N.length)return L[0];
  if(!T.length){const o=N.filter(c=>suit(c)!==2);/* 刑事は、ダイヤから始めない */return o.length?(r()<.5?top(o):any(o)):lo(N)}
  return r()<.5?lo(N):any(N)}
function kRoll(W,r){for(let i=0;i<40;i++){if(W.trick.length===4){const w=kWin(W.trick),d=W.trick.some(x=>x.c===D7);W.trick=[];if(d)return w===W.thief?1:0;W.turn=w}const p=W.turn,c=(W.dumb?kRough:kSmart)(W,p,r);take(W.hand[p],c);if(c===JK)W.known=true;W.trick.push({s:p,c});W.turn=(p+1)%4}return 0}
/* あやしさ：ダイヤから始めた人ほど、怪盗らしい */
const kSus=V=>{const w=[1,1,1,1];V.hist.map(x=>x.t).concat(V.trick.length?[V.trick]:[]).forEach(t=>{if(t[0].c!==JK&&suit(t[0].c)===2)w[t[0].s]*=1.6});return w};
function kThink(V,p,K,r){let L=kLegal(V.hand[p],V.trick);if(L.length===1)return L[0];
  /* 刑事の、はっきり損な手は先に外す：ダイヤの7から始める。ばれた怪盗がまだ出していない回や、怪盗が取っている回に、ダイヤの7を手放す */
  if(p!==V.thief&&L.includes(D7)){const T=V.trick,tp=T.some(x=>x.s===V.thief);if(!T.length||V.shown&&(!tp||kWin(T)===V.thief)){const F=L.filter(c=>c!==D7);if(F.length)L=F;if(L.length===1)return L[0]}}
  const seen=new Set(V.hand[p].concat(V.used,V.trick.map(x=>x.c))),un=KD.filter(c=>!seen.has(c)),mine=V.thief===p,W=kSus(V),mx=Math.max(...W.filter((_,q)=>q!==p)),sc=L.map(()=>0),R={rs:r()*2**31|0};
  for(let k=0;k<K;k++){let H,th=V.thief;
    for(let a=0;a<80;a++){shuffle(R,un);let i=0,ok=true;H=range(4,q=>{if(q===p)return V.hand[p].slice();const m=V.hand[q],h=un.slice(i,i+m);i+=m;h.forEach(c=>{if(c===JK){th=q;if(r()>W[q]/mx)ok=false}else if(V.vd[q][suit(c)])ok=false});return h});if(ok)break}
    if(mine)th=p;else if(V.shown)th=V.thief;
    L.forEach((c,i)=>{const X={hand:H.map(h=>h.slice()),thief:th,known:V.shown,dumb:!V.smart,trick:V.trick.slice(),turn:(p+1)%4};take(X.hand[p],c);if(c===JK)X.known=true;X.trick.push({s:p,c});const z=kRoll(X,r);sc[i]+=mine?z:1-z})}
  let b=0;sc.forEach((v,i)=>{if(v>sc[b])b=i});return L[b]}
FD.reg({
  id:'kaito',cat:'trump',name:'怪盗と3人の刑事たち',sn:'怪盗と刑事',tn:'怪盗と<br>3人の刑事たち',min:4,max:4,n:4,sub:'4人',lv:true,
  opts:[{k:'len',l:'回数',c:[[4,'4回'],[8,'8回'],[12,'12回']],d:4},{k:'re',l:'怪盗にダイヤの7が来たら、配りなおす',b:1,d:false}],
  all:S=>[S.hand,S.trick.map(x=>x.c),S.used],
  init(S){this.deal(S)},
  deal(S){S.round++;for(let i=0;i<200;i++){const d=shuffle(S,KD.slice());S.hand=range(4,()=>kSort(d.splice(0,8)));S.thief=S.hand.findIndex(h=>h.includes(JK));if(!S.o.re||!S.hand[S.thief].includes(D7))break}
    S.hist=[];S.trick=[];S.used=[];S.vd=range(4,()=>[0,0,0,0]);S.shown=false;S.sum=null;S.win=-1;S.tn=0;S.turn=rnd(S)*4|0;S.phase='play';ev(S,'deal')},
  actors(S){return S.phase==='play'?[S.turn]:[]},
  auto(S){return S.phase==='trick'?(S.trick.some(x=>x.c===D7)?2100:1250):0},
  step(S){if(S.phase!=='trick')return;const w=S.win,T=S.trick,d=T.some(x=>x.c===D7);S.hist.push({t:T,w});S.used.push(...T.map(x=>x.c));S.trick=[];S.tn++;S.turn=w;
    if(d){this.end(S,w,T);return}ev(S,'take',w);S.phase='play'},
  act(S,p,a){if(S.phase!=='play'||p!==S.turn||a.t!=='play')bad();const h=S.hand[p],L=kls(S.trick);if(!h.includes(a.c))bad();if(!kLegal(h,S.trick).includes(a.c))bad('最初と同じマークを出してください');
    take(h,a.c);if(L>=0&&a.c!==JK&&suit(a.c)!==L)S.vd[p][L]=1;if(a.c===JK)S.shown=true;S.trick.push({s:p,c:a.c});ev(S,'play',p,a.c===JK?'怪盗！':a.c===D7?'ダイヤの7':'');
    if(S.trick.length===4){S.win=kWin(S.trick);S.phase='trick'}else S.turn=(p+1)%4},
  end(S,w,T){const t=S.thief,res=w===t?1:0,d=range(4,q=>res?(q===t?3:0):q===t?0:1);d.forEach((x,q)=>S.tot[q]+=x);S.shown=true;S.sum={res,thief:t,w,last:T,d,tn:S.tn};S.phase='end';ev(S,'win',w,res?'盗まれた！':'現行犯逮捕！');
    if(S.round>=S.o.len)FD.finish(S,S.o.len>1?S.tot:d,false,S.o.len>1?null:q=>q===t?(res?'怪盗・勝ち':'怪盗・負け'):res?'刑事・負け':'刑事・勝ち')},
  next,
  view(S,p){const V=clone(S);V.rs=0;const E=S.phase==='end';V.hand=S.hand.map((h,q)=>q===p||E?h:h.length);if(!E&&!S.shown&&p!==S.thief)V.thief=-1;return V},
  cpu(V,p,r,lv){/* つよい・ふつうは先読み（回数がちがう）。よわいは、筋だけで打つ */const K=V.kk||[0,70,150][lv];if(K)return{t:'play',c:kThink(V,p,K,r)};const W={hand:V.hand,trick:V.trick,thief:V.thief,known:V.shown};return{t:'play',c:V.rnd?kRough(W,p,r):r()<.18?kRough(W,p,r):kSmart(W,p,r)}}
});

/* ================= スカート ================= ドイツの3人ゲーム。競りに勝った1人が、2人を相手に戦う */
const SK=range(52).filter(c=>hi(c)>=7),isJ=c=>rank(c)===11,jv=c=>[2,1,0,3][suit(c)];/* Jの強さ：♣ ♠ ♥ ♦ */
const BASE=[11,10,9,12,24],GN=['スペード','ハート','ダイヤ','クラブ','グランド','ヌル'];
/* g：0〜3 そのマークが切り札、4 グランド（Jだけが切り札）、5 ヌル（切り札なし、1組も取らない） */
const scl=(c,g)=>g===5?suit(c):isJ(c)||suit(c)===g?4:suit(c);
const PW=[0,0,0,0,0,0,0,1,2,3,6,0,4,5,7],pw=(c,g)=>g===5?hi(c):isJ(c)?20+jv(c):PW[hi(c)];
const cp=c=>({14:11,10:10,13:4,12:3,11:2})[hi(c)]||0;
const sWin=(T,g)=>T.reduce((b,x)=>{const a=scl(x.c,g),k=scl(b.c,g);return a===k?(pw(x.c,g)>pw(b.c,g)?x:b):a===4?x:b});
const sLegal=(h,T,g)=>{if(!T.length)return h;const L=scl(T[0].c,g),f=h.filter(c=>scl(c,g)===L);return f.length?f:h};
const BV=(()=>{const s=new Set([23,35,46,59]);[9,10,11,12].forEach(b=>range(17,i=>s.add(b*(i+2))));range(10,i=>s.add(24*(i+2)));return[...s].filter(x=>x>=18).sort((a,b)=>a-b)})();
/* 切り札を強い順に */
const tseq=g=>[3,0,1,2].map(s=>s*13+10).concat(g<4?[0,9,12,11,8,7,6].map(i=>g*13+i):[]);
/* 上から続けて持っている（＋）か、持っていない（−）切り札の本数 */
const mat=(cs,g)=>{const q=tseq(g),w=cs.includes(q[0]);let n=0;while(n<q.length&&cs.includes(q[n])===w)n++;return w?n:-n};
const sVal=(g,cs,hd,ouv,sn,sw)=>g===5?(hd?(ouv?59:35):ouv?46:23):BASE[g]*(Math.abs(mat(cs,g))+1+(hd?1:0)+(sn?1:0)+(sw?1:0));
const sSort=(h,g)=>h.sort((a,b)=>{const x=scl(a,g<0?4:g),y=scl(b,g<0?4:g);return(x===4?-1:[3,2,0,1].indexOf(x))-(y===4?-1:[3,2,0,1].indexOf(y))||pw(b,g<0?4:g)-pw(a,g<0?4:g)});
const side=(h,s)=>h.filter(c=>!isJ(c)&&suit(c)===s);
/* 手の強さの見積もり */
function eSuit(h,g){const J=h.filter(isJ),T=side(h,g);let s=J.length+T.length+sum(J.map(c=>[.25,.4,.55,.8][jv(c)]));if(T.some(c=>hi(c)===14))s+=.5;if(T.some(c=>hi(c)===10))s+=.25;
  range(4).forEach(x=>{if(x===g)return;const X=side(h,x),A=X.some(c=>hi(c)===14),t=X.some(c=>hi(c)===10);if(!X.length)s+=.7;else if(A)s+=1+(t?.5:0)+(X.length>3?-.3:0);else s-=(t?.5:.1)+(X.length>2?.3:0)});return s}
function eGrand(h,lead){const J=h.filter(isJ);let s=sum(J.map(c=>[1,1.2,1.5,2][jv(c)]))+(lead?.7:0);range(4).forEach(x=>{const X=side(h,x),A=X.some(c=>hi(c)===14),t=X.some(c=>hi(c)===10);if(A)s+=1.3+(t?.8:0)+(X.length>4?.4:0);else if(X.length)s-=(t?.5:.15)+(X.length>2?.2:0)});return s}
/* ヌルで、取らされそうな札の数 */
function eNull(h){let u=0;range(4).forEach(x=>{const X=h.filter(c=>suit(c)===x).map(hi).sort((a,b)=>a-b);X.forEach((v,i)=>{if(v>7+2*i)u++})});return u}
const TS=6,TG=5.6;
/* 競りで言える上限 */
function sMax(h,lead,r,lv){const nz=lv?(lv>1?0:.5):1.6,k=()=>(r()-.5)*2*nz;let m=0;
  range(4).forEach(g=>{if(eSuit(h,g)+k()>=TS){const a=mat(h,g);m=Math.max(m,BASE[g]*((a>0?a:Math.min(-a,2))+1))}});
  if(eGrand(h,lead)+k()>=TG){const a=mat(h,4);m=Math.max(m,24*((a>0?a:Math.min(-a,2))+1))}
  if(eNull(h)===0)m=Math.max(m,23);return m}
/* 伏せる2枚と、宣言 */
function sBury(h,g){h=h.slice();const out=[];
  if(g===5){let b=null,bs=1e9;FD.combos(h,2).forEach(c=>{const u=eNull(h.filter(x=>!c.includes(x)))*100-sum(c.map(hi));if(u<bs){bs=u;b=c}});return b}
  for(let i=0;i<2;i++){let b=null,bs=-1e9;h.forEach(c=>{let k;if(scl(c,g)===4)k=-20-pw(c,g);else{const X=side(h,suit(c)),A=X.some(x=>hi(x)===14),v=hi(c);k=v===14?-12:cp(c)*.25+(A?(v===10?-3:0):2+(v===10?2.5:0))+(3-X.length)*1.3}if(k>bs){bs=k;b=c}});out.push(take(h,b))}return out}
function sPlan(h12,bid,lead){let b=null,bs=-1e9;range(6).forEach(g=>{const put=sBury(h12,g),h=h12.filter(c=>!put.includes(c)),v=sVal(g,h12,false,false);
  let k=g===5?(eNull(h)?-1-eNull(h)*2:.6):g===4?eGrand(h,lead)-TG+.6:eSuit(h,g)-TS;if(v<bid)k-=8+(bid-v)/20;if(k>bs){bs=k;b={g,put}}});return b}
/* 先読みの中の打ち方 */
function sPick(W,p,r,nz){const g=W.game,h=W.hand[p],T=W.trick,L=sLegal(h,T,g);if(L.length===1)return L[0];const D=W.dec,me=p===D,gone=W.used.concat(T.map(x=>x.c)),un=SK.filter(c=>!gone.includes(c)&&!h.includes(c));
  const up=c=>un.filter(x=>scl(x,g)===scl(c,g)&&pw(x,g)>pw(c,g)).length,cw=T.length?sWin(T,g):null;let b=null,bs=-1e9;
  L.forEach(c=>{let k;const v=cp(c),t=scl(c,g)===4,w=T.length?sWin(T.concat({s:p,c}),g).s===p:false;
    if(g===5){const x=hi(c);
      if(me)k=!T.length?-x-up(c)*.3+un.filter(y=>suit(y)===suit(c)&&hi(y)<x).length*-2:w?-20-x:x;
      else k=!T.length?-x*.5-(h.filter(y=>suit(y)===suit(c)).length>2?0:1):cw.s===D?(w?-10-x:x):T.length===2||T[0].s===D?x*.5:-x*.3}
    else if(!T.length){const boss=!up(c),ut=un.filter(x=>scl(x,g)===4).length;
      if(me)k=t?(ut?(boss?9+v*.1:h.filter(x=>scl(x,g)===4).length>ut?4-pw(c,g)*.1:1-v*.3):-3-v*.2):boss?(ut?5:8)+v*.1:-v*.35-1;
      else k=t?-6-v*.3:boss?6+v*.1-(un.filter(x=>scl(x,g)===scl(c,g)).length<3?3:0):-v*.4+h.filter(x=>scl(x,g)===scl(c,g)).length*.4}
    else{const last=T.length===2,pal=!me&&cw.s!==D,pot=sum(T.map(x=>cp(x.c)))+v;
      if(w)k=pal&&last?-4-pw(c,g)*.1+v*.2:(last?6+v*.5-(t?isJ(c)?2+jv(c)*.4:1:0):up(c)?1+v*.1-(t?1:0):6+v*.4-(t?1:0))+pot*.05;
      else if(pal&&(last||!up(cw.c)&&(scl(cw.c,g)===4||T[0].s===D)))k=v*.6-(t?4:0);
      else k=-v*.6-(t?3+pw(c,g)*.05:0)-(up(c)?0:1)}
    k+=r()*nz;if(k>bs){bs=k;b=c}});return b}
/* 見えない札を配りなおす */
function sDeal(V,p,R){const seen=new Set(V.hand[p].concat(V.used,V.trick.map(x=>x.c))),known=Array.isArray(V.skat);if(known)V.skat.forEach(c=>seen.add(c));V.hand.forEach((h,q)=>{if(q!==p&&Array.isArray(h))h.forEach(c=>seen.add(c))});
  const un=SK.filter(c=>!seen.has(c)),g=V.game;let H,sk;
  for(let k=0;k<10;k++){const u=shuffle({rs:R()*2**31|0},un.slice()),need=V.hand.map((h,q)=>q===p||Array.isArray(h)?0:h);H=range(3,()=>[]);sk=[];let ok=true;
    u.forEach(c=>{let o=range(3).filter(q=>H[q].length<need[q]);if(!o.length){sk.push(c);return}const f=o.filter(q=>!V.vd[q][scl(c,g)]);if(f.length)o=f;else if(!known&&sk.length<2){sk.push(c);return}else ok=false;H[o[R()*o.length|0]].push(c)});
    if(ok&&(known||sk.length===2))break}
  return{hand:H.map((h,q)=>q===p?V.hand[p].slice():Array.isArray(V.hand[q])?V.hand[q].slice():h),skat:known?V.skat.slice():sk,trick:V.trick.slice(),used:V.used.slice(),game:g,dec:V.dec,pts:V.pts.slice(),tk:V.tk.slice()}}
function sRoll(W,p,c0,r){let q=p,c=c0;const g=W.game;for(let i=0;i<40;i++){if(c==null)c=sPick(W,q,r,1);take(W.hand[q],c);W.trick.push({s:q,c});
    if(W.trick.length===3){const w=sWin(W.trick,g).s;W.pts[w===W.dec?0:1]+=sum(W.trick.map(x=>cp(x.c)));W.tk[w]++;W.used.push(...W.trick.map(x=>x.c));W.trick=[];q=w;if(g===5&&w===W.dec)return 0}else q=(q+1)%3;
    if(!W.hand[q].length)break;c=null}
  if(g===5)return 1;const d=W.pts[0]+sum(W.skat.map(cp));return(d>60?1:0)+d/400}
FD.skat={SK,BV,BASE,GN,scl,pw,cp,win:sWin,legal:sLegal,mat,val:sVal,sort:sSort,isJ,eNull};
FD.reg({
  id:'skat',cat:'trump',name:'スカート',min:3,max:3,n:3,sub:'3人',lv:true,
  opts:[{k:'len',l:'回数',c:[[3,'3回'],[6,'6回'],[9,'9回']],d:3}],
  all:S=>[S.hand,S.skat,S.trick.map(x=>x.c),S.used],
  init(S){S.dl=rnd(S)*3|0;this.deal(S)},
  deal(S){S.round++;S.dl=(S.dl+1)%3;const d=shuffle(S,SK.slice());S.hand=range(3,()=>sSort(d.splice(0,10),-1));S.skat=d;S.game=-1;S.dec=-1;S.hd=false;S.ouv=false;S.pk=false;S.orig=null;S.bid=0;S.st=1;S.sp=(S.dl+2)%3;S.li=(S.dl+1)%3;S.ask=false;S.said=[null,null,null];
    S.trick=[];S.used=[];S.pts=[0,0];S.tk=[0,0,0];S.vd=range(3,()=>[0,0,0,0,0]);S.sum=null;S.win=-1;S.turn=S.sp;S.phase='bid';ev(S,'deal')},
  actors(S){return['bid','skat','put','call','play'].includes(S.phase)?[S.turn]:[]},
  auto(S){return S.phase==='trick'?1300:S.phase==='redeal'?1700:0},
  /* 競りの1段が終わった。x が残った人 */
  won(S,x){const F=(S.dl+1)%3;if(S.st===1){S.st=2;S.sp=S.dl;S.li=x;S.ask=false;S.turn=S.sp;return}
    if(S.st===2&&!S.bid){S.st=3;S.sp=F;S.li=-1;S.ask=false;S.turn=F;return}
    S.dec=x;S.turn=x;S.phase='skat'},
  act(S,p,a){if(p!==S.turn)bad();const h=S.hand[p];
    if(S.phase==='bid'){
      if(S.st===3){if(a.t==='bid'){S.bid=18;S.said[p]=18;ev(S,'bid',p,'18');S.dec=p;S.phase='skat'}else if(a.t==='pass'){S.said[p]='パス';ev(S,'bid',p,'パス');S.phase='redeal';ev(S,'say',-1,'全員パス。配りなおします')}else bad();return}
      if(!S.ask){if(a.t==='bid'){const v=BV.find(x=>x>S.bid);if(a.v!=null&&a.v!==v)bad();S.bid=v;S.said[p]=v;S.ask=true;S.turn=S.li;ev(S,'bid',p,String(v))}else if(a.t==='pass'){S.said[p]='パス';ev(S,'bid',p,'パス');this.won(S,S.li)}else bad();return}
      if(a.t==='yes'){S.said[p]=S.bid;S.ask=false;S.turn=S.sp;ev(S,'bid',p,'はい')}else if(a.t==='pass'){S.said[p]='パス';ev(S,'bid',p,'パス');this.won(S,S.sp)}else bad();return}
    if(S.phase==='skat'){if(a.t==='pick'){h.push(...S.skat);S.skat=[];S.pk=true;sSort(h,-1);S.phase='put';ev(S,'get',p)}else if(a.t==='hand'){S.hd=true;S.phase='call';ev(S,'say',p,'ハンド')}else bad();return}
    if(S.phase==='put'){if(a.t!=='put'||!Array.isArray(a.c)||a.c.length!==2||a.c[0]===a.c[1]||!a.c.every(c=>h.includes(c)))bad('2枚選んでください');a.c.forEach(c=>take(h,c));S.skat=a.c.slice();S.phase='call';ev(S,'put',p);return}
    if(S.phase==='call'){if(a.t!=='call'||!(a.g>=0&&a.g<=5))bad();S.game=a.g;S.ouv=a.g===5&&!!a.ouv;S.orig=h.concat(S.skat);S.hand.forEach(x=>sSort(x,a.g));S.turn=(S.dl+1)%3;S.phase='play';ev(S,'say',p,GN[a.g]+(S.ouv?'・オープン':''));return}
    if(S.phase!=='play'||a.t!=='play')bad();if(!h.includes(a.c))bad();const g=S.game;if(!sLegal(h,S.trick,g).includes(a.c))bad(scl(S.trick[0].c,g)===4?'切り札を出してください':'最初と同じマークを出してください');
    take(h,a.c);if(S.trick.length&&scl(a.c,g)!==scl(S.trick[0].c,g))S.vd[p][scl(S.trick[0].c,g)]=1;S.trick.push({s:p,c:a.c});ev(S,'play',p);if(S.trick.length===3){S.win=sWin(S.trick,g).s;S.phase='trick'}else S.turn=(p+1)%3},
  step(S){if(S.phase==='redeal'){S.round--;this.deal(S);return}if(S.phase!=='trick')return;const w=S.win,k=sum(S.trick.map(x=>cp(x.c)));S.pts[w===S.dec?0:1]+=k;S.tk[w]++;S.used.push(...S.trick.map(x=>x.c));S.trick=[];S.turn=w;ev(S,'take',w,S.game<5&&k?`${k}点`:'');S.phase='play';
    if(!S.hand[w].length||S.game===5&&w===S.dec)this.end(S)},
  end(S){const D=S.dec,g=S.game,pts=S.pts[0]+sum(S.skat.map(cp)),ot=sum(S.tk)-S.tk[D];let won,val,sn=false,sw=false,m=0,over=false;
    if(g===5){won=!S.tk[D];val=sVal(5,[],S.hd,S.ouv)}else{won=pts>60;sn=won?pts>=90:pts<=30;sw=won?!ot:!S.tk[D];m=mat(S.orig,g);val=sVal(g,S.orig,S.hd,false,sn,sw)}
    if(val<S.bid){over=true;won=false;val=g===5?S.bid:Math.ceil(S.bid/BASE[g])*BASE[g]}
    const d=won?val:-2*val;S.tot[D]+=d;S.sum={dec:D,g,hd:S.hd,ouv:S.ouv,pts,won,val,sn,sw,m,over,bid:S.bid,d,skat:S.skat.slice(),tk:S.tk.slice()};S.phase='end';ev(S,'win',won?D:(D+1)%3);if(S.round>=S.o.len)FD.finish(S,S.tot)},
  next,
  view(S,p){const V=clone(S);V.rs=0;const E=S.phase==='end';V.hand=S.hand.map((h,q)=>q===p||E||S.ouv&&q===S.dec&&S.phase!=='call'?h:h.length);if(!E&&!(p===S.dec&&S.pk))V.skat=S.skat.length;if(!E&&p!==S.dec)V.orig=null;return V},
  cpu(V,p,r,lv){const h=V.hand[p],F=(V.dl+1)%3;
    if(V.phase==='bid'){const m=sMax(h,p===F,r,lv);if(V.st===3)return{t:m>=18?'bid':'pass'};if(V.ask)return{t:V.bid<=m?'yes':'pass'};return{t:BV.find(x=>x>V.bid)<=m?'bid':'pass'}}
    if(V.phase==='skat')return{t:'pick'};
    if(V.phase==='put')return{t:'put',c:sPlan(h,V.bid,p===F).put};
    if(V.phase==='call'){let b=0,bs=-1e9;const all=h.concat(Array.isArray(V.skat)?V.skat:[]);range(6).forEach(g=>{let k=g===5?(eNull(h)?-1-eNull(h)*2:.6):g===4?eGrand(h,p===F)-TG+.6:eSuit(h,g)-TS;if(sVal(g,all,V.hd,false)<V.bid)k-=8;if(k>bs){bs=k;b=g}});return{t:'call',g:b}}
    const L=sLegal(h,V.trick,V.game);if(L.length===1)return{t:'play',c:L[0]};
    const mine=()=>sPick({hand:V.hand,trick:V.trick,used:V.used,game:V.game,dec:V.dec},p,r,lv?.2:5);if(!lv)return{t:'play',c:mine()};
    const N=lv>1?30:8,g0=mine(),me=p===V.dec;let b=null,bs=-1e9;L.forEach(c=>{let s=c===g0?.03:0;for(let i=0;i<N;i++){const z=sRoll(sDeal(V,p,r),p,c,r);s+=(me?z:1.15-z)/N}if(s>bs){bs=s;b=c}});return{t:'play',c:b}}
});
/* ================= たぬき ================= 3人。切り札・プラス・マイナスを1人ずつ伏せて決める（ゴクラクテンさんのルール） */
const TN=range(52).filter(c=>hi(c)>=6),tRed=s=>s===1||s===2;
const tnRole=(S,q)=>q===(S.dl+1)%3?0:q===S.dl?2:1; /* 0 切り札 1 プラス 2 マイナス */
const tnSeat=(S,r)=>r===0?(S.dl+1)%3:r===2?S.dl:(S.dl+2)%3;
const tnMust=S=>S.o.len===3?S.round===2:S.round>=4&&S.round<=6;
const tnWin=(T,tr)=>{const L=suit(T[0].c),u=tr>=0&&T.some(x=>suit(x.c)===tr)?tr:L;let b=-1,w=T[0].s;T.forEach(x=>{if(suit(x.c)===u&&hi(x.c)>b){b=hi(x.c);w=x.s}});return w};
const tnLegal=(h,T,must)=>must&&T.length&&h.some(c=>suit(c)===suit(T[0].c))?h.filter(c=>suit(c)===suit(T[0].c)):h;
/* 1枚の点。プラスとマイナスが同じマークなら、その色が＋1、ちがう色が−1 */
const tnPt=(c,pl,mi)=>pl===mi?(tRed(suit(c))===tRed(pl)?1:-1):suit(c)===pl?1:suit(c)===mi?-1:0;
const tnSort=h=>h.sort((a,b)=>[3,2,0,1].indexOf(suit(a))-[3,2,0,1].indexOf(suit(b))||hi(b)-hi(a));
FD.tanuki={TN,role:tnRole,seat:tnSeat,must:tnMust,win:tnWin,legal:tnLegal,pt:tnPt};
/* マークごとの値打ちの見こみ。自分が伏せた札は確か。ほかは、取り方と捨て方から少しずつ読む */
function tnEst(V,p,lv){const e=[0,0,0,0],r=tnRole(V,p),ps=tnSeat(V,1),ms=tnSeat(V,2);
  if(lv)V.hist.forEach(h=>{h.t.forEach(x=>{const s=suit(x.c);if(h.w===ps)e[s]+=.12;if(h.w===ms)e[s]+=.06;if(x.s===ms&&h.w!==ms)e[s]-=.16;if(x.s===ps&&h.w!==ps)e[s]-=.05})});
  for(let s=0;s<4;s++)e[s]=Math.max(-.8,Math.min(.8,e[s]*(lv>1?1:.6)));
  if(V.pl>=0&&V.mi>=0){for(let s=0;s<4;s++)e[s]=tnPt(s*13+5,V.pl,V.mi);return e}
  if(V.pl>=0){e[V.pl]=1}if(V.mi>=0){e[V.mi]=-1}return e}
/* 先読み用の、手早い打ち方。点になるマークを全員が知っているものとして打つ */
function tnFast(W,p,r){const h=W.hand[p],T=W.trick,L=tnLegal(h,T,W.must);if(L.length===1)return L[0];const pt=c=>tnPt(c,W.pl,W.mi);let b=L[0],bs=-1e9;
  const v0=sum(T.map(x=>pt(x.c))),left=2-T.length;
  for(const c of L){const v=v0+pt(c),win=tnWin(T.concat({s:p,c}),W.tr)===p;let sc;
    if(!left)sc=win?v-hi(c)*.01:-v*.5-pt(c)*.3-hi(c)*.02;
    else{const k=win?Math.min(1,((hi(c)-5)/9)**(left*1.4)*(suit(c)===W.tr?1.5:1)):0;sc=k*(v+left*.25*(pt(c)>0?1:0))-(1-k)*v*.5-hi(c)*(v>0?.004:.02)}
    sc+=r()*.15;if(sc>bs){bs=sc;b=c}}return b}
function tnRoll(W,r){const d=[0,0,0];for(let i=0;i<40;i++){if(W.trick.length===3){const w=tnWin(W.trick,W.tr);W.trick.forEach(x=>d[w]+=tnPt(x.c,W.pl,W.mi));W.trick=[];W.turn=w;if(!W.hand[w].length)break}
    const p=W.turn,c=tnFast(W,p,r);take(W.hand[p],c);W.trick.push({s:p,c});W.turn=(p+1)%3}return d}
function tnThink(V,p,K,r,lv){const L=tnLegal(V.hand[p],V.trick,V.must);if(L.length===1)return L[0];
  const seen=new Set(V.hand[p].concat(V.used,V.trick.map(x=>x.c))),un=TN.filter(c=>!seen.has(c)),e=tnEst(V,p,lv),R={rs:r()*2**31|0},sc=L.map(()=>0),base=[0,0,0];
  /* 切り札の候補は、これまで誰が取ったかと食いちがわないものだけ */
  const trs=V.tr>=0?[V.tr]:range(4).filter(t=>V.hist.every(h=>tnWin(h.t,t)===h.w)),vd=range(3,()=>[0,0,0,0]);
  V.hist.forEach((h,i)=>{if(h.m){const l=suit(h.t[0].c);h.t.forEach(x=>{if(suit(x.c)!==l)vd[x.s][l]=1})}});if(V.must&&V.trick.length){const l=suit(V.trick[0].c);V.trick.forEach(x=>{if(suit(x.c)!==l)vd[x.s][l]=1})}
  const pickW=w=>{let t=sum(w),x=r()*t;for(let s=0;s<4;s++){x-=w[s];if(x<=0)return s}return 3};
  for(let k=0;k<K;k++){let H;for(let a=0;a<30;a++){shuffle(R,un);let i=0,ok=true;H=range(3,q=>{if(q===p)return V.hand[p].slice();const m=V.hand[q],h=un.slice(i,i+m);i+=m;if(h.some(c=>vd[q][suit(c)]))ok=false;return h});if(ok)break}
    const tr=trs.length?trs[r()*trs.length|0]:r()*4|0,pl=V.pl>=0?V.pl:pickW(e.map(x=>Math.exp(2.2*x))),mi=V.mi>=0?V.mi:pickW(e.map(x=>Math.exp(-2.2*x)));
    L.forEach((c,i)=>{const W={hand:H.map(h=>h.slice()),trick:V.trick.slice(),turn:(p+1)%3,tr,pl,mi,must:V.must};take(W.hand[p],c);W.trick.push({s:p,c});const d=tnRoll(W,r);sc[i]+=d[p]-(sum(d)-d[p])/2})}
  let b=0;sc.forEach((v,i)=>{if(v>sc[b]+1e-9||Math.abs(v-sc[b])<1e-9&&hi(L[i])<hi(L[b]))b=i});return L[b]}
FD.reg({
  id:'tanuki',cat:'trump',name:'たぬき',min:3,max:3,n:3,sub:'3人',lv:true,
  opts:[{k:'len',l:'回数',c:[[3,'3回'],[9,'9回（もとのルール）']],d:3}],
  all:S=>[S.hand,S.trick.map(x=>x.c),S.used],
  init(S){S.dl=rnd(S)*3|0;this.deal(S)},
  deal(S){S.round++;S.dl=(S.dl+1)%3;const d=shuffle(S,TN.slice());S.hand=range(3,()=>tnSort(d.splice(0,12)));S.pk=[null,null,null];S.tr=-1;S.pl=-1;S.mi=-1;S.open=false;S.must=tnMust(S);
    S.trick=[];S.used=[];S.hist=[];S.got=[[],[],[]];S.sum=null;S.win=-1;S.tn=0;S.turn=(S.dl+1)%3;S.phase='pick';ev(S,'deal')},
  actors(S){return S.phase==='pick'?range(3).filter(q=>S.pk[q]===null):S.phase==='play'?[S.turn]:[]},
  auto(S){return S.phase==='trick'?(S.rv?2000:1250):0},
  step(S){if(S.phase!=='trick')return;const w=S.win,T=S.trick;S.hist.push({t:T,w,m:S.must?1:0});S.used.push(...T.map(x=>x.c));S.got[w].push(...T.map(x=>x.c));S.trick=[];S.rv=false;S.tn++;S.turn=w;
    if(S.tn>=12){this.end(S);return}ev(S,'take',w);S.phase='play'},
  act(S,p,a){
    if(S.phase==='pick'&&a.t==='pick'){if(S.pk[p]!==null||!(a.s>=0&&a.s<4))bad();S.pk[p]=a.s;ev(S,'put',p);
      if(S.pk.every(x=>x!==null)){S.tr=S.pk[tnSeat(S,0)];S.pl=S.pk[tnSeat(S,1)];S.mi=S.pk[tnSeat(S,2)];S.phase='play'}return}
    if(S.phase!=='play'||p!==S.turn||a.t!=='play')bad();const h=S.hand[p];if(!h.includes(a.c))bad();if(!tnLegal(h,S.trick,S.must).includes(a.c))bad('最初と同じマークを出してください');
    take(h,a.c);S.trick.push({s:p,c:a.c});ev(S,'play',p);
    if(S.trick.length===3){S.win=tnWin(S.trick,S.tr);const L=suit(S.trick[0].c);
      /* 最初とちがうマークの切り札が出たら、切り札をあかす */
      if(!S.open&&S.tr!==L&&S.trick.some(x=>suit(x.c)===S.tr)){S.open=true;S.rv=true;ev(S,'rev',tnSeat(S,0),'切り札は'+FD.SN[S.tr])}
      S.phase='trick'}else S.turn=(p+1)%3},
  end(S){const pc=S.got.map(g=>g.filter(c=>tnPt(c,S.pl,S.mi)>0).length),mc=S.got.map(g=>g.filter(c=>tnPt(c,S.pl,S.mi)<0).length),d=pc.map((x,q)=>x-mc[q]);d.forEach((x,q)=>S.tot[q]+=x);
    S.open=true;S.sum={d,pc,mc,tr:S.tr,pl:S.pl,mi:S.mi,dl:S.dl};S.phase='end';ev(S,'win',d.indexOf(Math.max(...d)));if(S.round>=S.o.len)FD.finish(S,S.tot)},
  next,
  view(S,p){const V=clone(S);V.rs=0;const E=S.phase==='end',r=tnRole(S,p);V.hand=S.hand.map((h,q)=>q===p||E?h:h.length);V.pk=S.pk.map((x,q)=>q===p?x:x===null?null:-1);
    if(!E){if(!S.open&&r!==0)V.tr=-1;if(r!==1)V.pl=-1;if(r!==2)V.mi=-1}return V},
  cpu(V,p,r,lv){const h=V.hand[p];
    if(V.phase==='pick'){const role=tnRole(V,p),sc=range(4,s=>{const a=h.filter(c=>suit(c)===s);return a.length+sum(a.map(c=>Math.max(0,hi(c)-10)))*.7});
      /* 切り札とプラスは、長くて強いマーク。マイナスは、短くて弱いマーク */
      const o=range(4).sort((a,b)=>role===2?sc[a]-sc[b]:sc[b]-sc[a]);return{t:'pick',s:o[!lv&&r()<.35?1:0]}}
    const T=V.trick,L=tnLegal(h,T,V.must);if(L.length===1)return{t:'play',c:L[0]};if(!lv&&r()<.22)return{t:'play',c:L[r()*L.length|0]};if(lv)return{t:'play',c:tnThink(V,p,lv>1?60:14,r,lv)};
    const e=tnEst(V,p,lv),tr=V.tr,val=sum(T.map(x=>e[suit(x.c)])),left=2-T.length;let b=L[0],bs=-1e9;
    L.forEach(c=>{const v=val+e[suit(c)],win=tnWin(T.concat({s:p,c}),tr)===p,s=suit(c),top=win?Math.max(0,Math.min(1,left?((hi(c)-6)/8)**(left*1.3)*(tr>=0&&s===tr?1.25:T.length?1:.9):1)):0;
      /* 取れそうなら、その回の値打ちがそのまま点。取れないなら、相手に渡る */
      let sc=top*v-(1-top)*v*.5;
      /* 値打ちのない回で、強い札をむだにしない。弱い札から手放す */
      sc-=(win&&v<=0?.02:.012)*hi(c)*(e[s]>0?1.6:1);if(win&&v>0)sc-=hi(c)*.004;
      sc+=r()*(lv>1?.02:.1);if(sc>bs){bs=sc;b=c}});return{t:'play',c:b}}
});
/* ================= マルチスタック（4人・協力） ================= 全員の手札を出しきれば、全員の勝ち */
const mkRed=c=>suit(c)===1||suit(c)===2,mkUp=(c,t)=>rank(c)===rank(t)%13+1,mkDn=(c,t)=>rank(t)===rank(c)%13+1,mkTop=a=>a[a.length-1];
const mkOk=(S,q,c,i)=>{const t=mkTop(S.stk[i]),u=mkUp(c,t),d=mkDn(c,t),r=S.role[q];return r===0?(u||d)&&mkRed(c)===mkRed(t):r===1?(u||d)&&mkRed(c)!==mkRed(t):r===2?u:d};
const mkAny=(S,q)=>S.hand[q].some(c=>S.stk.some((_,i)=>mkOk(S,q,c,i)));
const mkSort=h=>h.sort((a,b)=>rank(a)-rank(b)||suit(a)-suit(b));
const mkStn=S=>typeof S.st==='number'?S.st:S.st.length;
const mkEnd=(S,w)=>{S.cw=w;S.phase='end';S.sum={w,dr:S.dr};FD.finish(S,[1,1,1,1].map(()=>w?1:0),false,()=>w?'クリア':'失敗')};
const mkDead=S=>{if(S.hand.some(h=>h.some(c=>S.stk.some(k=>mkUp(c,mkTop(k))||mkDn(c,mkTop(k))))))return false;return!(S.st.length&&S.hand.some(h=>h.length&&h.length<8))};
const mkNext=S=>{S.played=0;if(++S.idle>12||mkDead(S)){mkEnd(S,false);return}for(let k=1;k<=4;k++){const q=(S.turn+k)%4;if(S.hand[q].length){S.turn=q;return}}};
FD.mstack={ok:mkOk,any:mkAny,R:['同じ色','赤黒交互','1つ上','1つ下']};
FD.reg({
  id:'mstack',cat:'trump',name:'マルチスタック',tn:'マルチスタック<br>4人で協力',min:4,max:4,n:4,sub:'4人・協力',coop:true,
  opts:[{k:'n',l:'山の数',c:[[5,'5つ'],[4,'4つ'],[3,'3つ（むずかしい）']],d:5}],
  all:S=>[S.hand,S.stk,S.st],
  init(S){this.deal(S)},
  deal(S){S.round++;const d=shuffle(S,range(52));S.stk=range(S.o.n||5,()=>[d.pop()]);S.hand=range(4,()=>mkSort(d.splice(-4)));S.st=d;S.role=[0,1,2,3];S.turn=rnd(S)*4|0;S.played=0;S.dr=0;S.idle=0;S.cw=false;S.sum=null;S.phase='play';ev(S,'deal')},
  actors(S){return S.phase==='play'?[S.turn]:[]},auto(){return 0},step(){},
  act(S,p,a){if(S.phase!=='play'||p!==S.turn)bad();const h=S.hand[p];
    if(a.t==='draw'){if(S.played)bad('出したあとは、引けません');if(h.length>=8)bad('手札は8枚までです');if(!S.st.length)bad('山札はもうありません');h.push(S.st.pop());mkSort(h);S.dr++;ev(S,'draw',p);return}
    if(a.t==='play'){if(!h.includes(a.c)||!(a.i>=0&&a.i<S.stk.length))bad();if(!mkOk(S,p,a.c,a.i))bad('その山には出せません');take(h,a.c);S.stk[a.i].push(a.c);S.played++;S.idle=0;ev(S,'play',p);
      if(rank(a.c)===11){S.role=S.role.map((_,k)=>S.role[(k+3)%4]);ev(S,'rev',p,'役がずれた')}
      if(S.hand.every(x=>!x.length)){mkEnd(S,true);return}if(!h.length)mkNext(S);return}
    if(a.t==='give'){const o=a.o;if(!h.includes(a.c)||!(o>=0&&o<4)||o===p)bad();if(S.hand[o].length>=8)bad('相手の手札がいっぱいです');if(!S.played&&mkAny(S,p))bad('わたすのは、1枚出したあとです');take(h,a.c);S.hand[o].push(a.c);mkSort(S.hand[o]);ev(S,'put',p);mkNext(S);return}
    if(a.t==='end'){if(!S.played&&mkAny(S,p))bad('出せる札があります。1枚は出します');mkNext(S);return}bad()},
  next,
  view(S,p){const V=clone(S);V.rs=0;V.st=S.st.length;return V},
  cpu(V,p,r){const h=V.hand[p],P=[];h.forEach(c=>V.stk.forEach((_,i)=>{if(mkOk(V,p,c,i))P.push({t:'play',c,i})}));
    if(P.length){const n=P.filter(x=>rank(x.c)!==11);return(n.length?n:P)[0]}
    /* 出せないなら、出せる人へ1枚わたす。それもなければ引く */
    const help=()=>{for(const c of h)for(let k=1;k<4;k++){const o=(p+k)%4;if(V.hand[o].length<8){const T=Object.assign({},V,{turn:o});if(V.stk.some((_,i)=>mkOk(T,o,c,i)))return{t:'give',c,o}}}};
    const g=help();if(g)return g;if(V.played)return{t:'end'};if(V.st>0&&h.length<8)return{t:'draw'};return{t:'end'}}
});
/* ================= シェリフ ================= 3人。市長・保安官・強盗で、ねらう札がちがう */
const SHD=range(52).filter(c=>rank(c)===1||rank(c)>=10).concat(52),shJ=c=>c===52,SHR=['市長','保安官','強盗'];
const shLead=T=>{const x=T.find(x=>!shJ(x.c));return x?suit(x.c):-1};
const shLegal=(h,T)=>{const L=shLead(T);if(L<0||!h.some(c=>!shJ(c)&&suit(c)===L))return h;return h.filter(c=>shJ(c)||suit(c)===L)};
const shWin=(T,tr)=>{const L=shLead(T);if(L<0)return T[0].s;const u=tr<4&&T.some(x=>!shJ(x.c)&&suit(x.c)===tr)?tr:L;let b=-1,w=T[0].s;T.forEach(x=>{if(!shJ(x.c)&&suit(x.c)===u&&hi(x.c)>b){b=hi(x.c);w=x.s}});return w};
/* 1回の点。市長はQ・Jから強盗の10を引く。保安官はKから、取れなかったKを引く */
const shPts=(got,role,alt)=>{const n=(q,f)=>got[q].filter(f).length,m=role.indexOf(0),s=role.indexOf(1),r=role.indexOf(2),k=n(s,c=>rank(c)===13),t=n(r,c=>rank(c)===10),qj=n(m,c=>rank(c)===11||rank(c)===12),d=[0,0,0];
  /* alt：取れなかったKのぶんも、市長から引く（保安官は取ったKがそのまま点） */
  d[m]=Math.max(0,qj-t-(alt?4-k:0));d[s]=alt?k:Math.max(0,k-(4-k));d[r]=t;return d};
const shSort=h=>h.sort((a,b)=>shJ(a)-shJ(b)||[3,2,0,1].indexOf(suit(a))-[3,2,0,1].indexOf(suit(b))||hi(b)-hi(a));
FD.sheriff_D=SHD;FD.sheriff={R:SHR,legal:shLegal,lead:shLead,win:shWin,pts:shPts};
/* その札が、自分にとってどれだけほしいか */
const shVal=(c,ro)=>shJ(c)?0:ro===0?(rank(c)===11||rank(c)===12?1:rank(c)===10?.7:rank(c)===13?.15:0):ro===1?(rank(c)===13?1.6:0):(rank(c)===10?1:0);
function shFast(W,p,r){const h=W.hand[p],T=W.trick,L=shLegal(h,T);if(L.length===1)return L[0];const ro=W.role[p],left=2-T.length;let b=L[0],bs=-1e9;
  for(const c of L){const T2=T.concat({s:p,c}),w=shWin(T2,W.tr),win=w===p&&!shJ(c),v=sum(T2.map(x=>shVal(x.c,ro)));let sc;
    if(!left)sc=win?v-hi(c)*.02:-sum(T2.map(x=>shVal(x.c,W.role[w])))*.6-shVal(c,ro)*.5-(shJ(c)?-.1:hi(c)*.015);
    else{const k=win?Math.min(1,((hi(c)-9)/5)**(left*1.2)*(suit(c)===W.tr?1.6:1)):0;sc=k*(v+.4*left*(ro===0?.6:.35))-(1-k)*shVal(c,ro)*.8-(shJ(c)?.2:hi(c)*(k>.5?.01:.03))}
    sc+=r()*.12;if(sc>bs){bs=sc;b=c}}return b}
function shRoll(W,r,alt){for(let i=0;i<30;i++){if(W.trick.length===3){const w=shWin(W.trick,W.tr);W.got[w].push(...W.trick.map(x=>x.c));W.trick=[];W.turn=w;if(!W.hand[w].length)break}const p=W.turn,c=shFast(W,p,r);take(W.hand[p],c);W.trick.push({s:p,c});W.turn=(p+1)%3}return shPts(W.got,W.role,alt)}
function shThink(V,p,K,r){const L=shLegal(V.hand[p],V.trick);if(L.length===1)return L[0];const seen=new Set(V.hand[p].concat(V.used,V.trick.map(x=>x.c))),un=SHD.filter(c=>!seen.has(c)),R={rs:r()*2**31|0},sc=L.map(()=>0),vd=range(3,()=>[0,0,0,0]);
  V.hist.concat([{t:V.trick}]).forEach(h=>{const l=shLead(h.t);if(l>=0)h.t.forEach(x=>{if(!shJ(x.c)&&suit(x.c)!==l)vd[x.s][l]=1})});
  for(let k=0;k<K;k++){let H;for(let a=0;a<30;a++){shuffle(R,un);let i=0,ok=true;H=range(3,q=>{if(q===p)return V.hand[p].slice();const m=V.hand[q],h=un.slice(i,i+m);i+=m;if(h.some(c=>!shJ(c)&&vd[q][suit(c)]))ok=false;return h});if(ok)break}
    L.forEach((c,i)=>{const W={hand:H.map(h=>h.slice()),trick:V.trick.slice(),turn:(p+1)%3,tr:V.tr,role:V.role,got:V.got.map(g=>g.slice())};take(W.hand[p],c);W.trick.push({s:p,c});const d=shRoll(W,r,V.o.alt);sc[i]+=d[p]-(sum(d)-d[p])/2*.6})}
  let b=0;sc.forEach((v,i)=>{if(v>sc[b]+1e-9)b=i});return L[b]}
FD.reg({
  id:'sheriff',cat:'trump',name:'シェリフ',min:3,max:3,n:3,sub:'3人',lv:true,
  opts:[{k:'goal',l:'終わり',c:[[5,'5点'],[8,'8点（もとのルール）']],d:8},{k:'alt',l:'取れなかったKは、市長から引く',s:'切ると、保安官から引く',b:1,d:true}],
  all:S=>[S.hand,S.trick.map(x=>x.c),S.used],
  init(S){this.deal(S)},
  deal(S){S.round++;const d=shuffle(S,SHD.slice());S.hand=range(3,()=>shSort(d.splice(0,7)));S.jk=S.hand.findIndex(h=>h.includes(52));S.role=[-1,-1,-1];S.tr=-1;S.trick=[];S.used=[];S.hist=[];S.got=[[],[],[]];S.sum=null;S.win=-1;S.tn=0;S.turn=S.jk;S.phase='role';ev(S,'deal')},
  actors(S){return S.phase==='role'||S.phase==='trump'||S.phase==='play'?[S.turn]:[]},
  auto(S){return S.phase==='trick'?1250:0},
  step(S){if(S.phase!=='trick')return;const w=S.win,T=S.trick;S.hist.push({t:T,w});S.used.push(...T.map(x=>x.c));S.got[w].push(...T.map(x=>x.c));S.trick=[];S.tn++;S.turn=w;if(S.tn>=7){this.end(S);return}ev(S,'take',w);S.phase='play'},
  act(S,p,a){if(p!==S.turn)bad();
    if(S.phase==='role'&&a.t==='role'){if(!(a.r>=0&&a.r<3)||S.role.includes(a.r))bad();S.role[p]=a.r;ev(S,'say',p,SHR[a.r]);const left=range(3).filter(q=>S.role[q]<0);
      if(left.length===1){const q=left[0];S.role[q]=[0,1,2].find(r=>!S.role.includes(r));ev(S,'say',q,SHR[S.role[q]]);S.turn=S.role.indexOf(0);S.phase='trump'}else S.turn=(p+1)%3;return}
    if(S.phase==='trump'&&a.t==='trump'){if(!(a.s>=0&&a.s<=4))bad();S.tr=a.s;ev(S,'rev',p,a.s<4?'切り札は'+FD.SN[a.s]:'切り札なし');S.phase='play';return}
    if(S.phase!=='play'||a.t!=='play')bad();const h=S.hand[p];if(!h.includes(a.c))bad();if(!shLegal(h,S.trick).includes(a.c))bad('最初と同じマークを出してください');
    take(h,a.c);S.trick.push({s:p,c:a.c});ev(S,'play',p);if(S.trick.length===3){S.win=shWin(S.trick,S.tr);S.phase='trick'}else S.turn=(p+1)%3},
  end(S){const d=shPts(S.got,S.role,S.o.alt);d.forEach((x,q)=>S.tot[q]+=x);S.sum={d,role:S.role.slice(),k:S.got.map(g=>g.filter(c=>rank(c)===13).length),qj:S.got.map(g=>g.filter(c=>rank(c)===11||rank(c)===12).length),t:S.got.map(g=>g.filter(c=>rank(c)===10).length)};S.phase='end';ev(S,'win',d.indexOf(Math.max(...d)));if(Math.max(...S.tot)>=S.o.goal)FD.finish(S,S.tot)},
  next,
  view(S,p){const V=clone(S);V.rs=0;const E=S.phase==='end';V.hand=S.hand.map((h,q)=>q===p||E?h:h.length);return V},
  cpu(V,p,r,lv){const h=V.hand[p],n=f=>h.filter(f).length,A=n(c=>rank(c)===1),ln=range(4,s=>n(c=>!shJ(c)&&suit(c)===s));
    if(V.phase==='role'){const w=[n(c=>rank(c)===11||rank(c)===12)*.55+A*.9+Math.max(...ln)*.25-n(c=>rank(c)===10)*.1,n(c=>rank(c)===13)*1.1+A*.8-(V.o.alt?.1:1.6),n(c=>rank(c)===10)*.9+A*.7+(h.includes(52)?.2:0)],o=[0,1,2].filter(x=>!V.role.includes(x)).sort((a,b)=>w[b]-w[a]);return{t:'role',r:o[!lv&&r()<.3&&o.length>1?1:0]}}
    if(V.phase==='trump'){const w=range(4,s=>ln[s]+n(c=>!shJ(c)&&suit(c)===s&&hi(c)>=13)*.8),b=range(4).sort((a,c)=>w[c]-w[a])[0];return{t:'trump',s:A>=3&&w[b]<4?4:b}}
    const L=shLegal(h,V.trick);if(L.length===1)return{t:'play',c:L[0]};if(!lv&&r()<.25)return{t:'play',c:L[r()*L.length|0]};
    if(lv)return{t:'play',c:shThink(V,p,lv>1?70:16,r)};return{t:'play',c:shFast({hand:V.hand,trick:V.trick,tr:V.tr,role:V.role},p,r)}}
});
})();
