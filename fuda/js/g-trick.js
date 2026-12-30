/* ナポレオン（5人・ジョーカー1枚・場札3枚） */
(function(){
'use strict';
const FD=globalThis.FD,{ev,bad,take,rnd,shuffle,range,suit,rank,clone}=FD;
const JK=52,SA=0,HQ=24,hi=c=>rank(c)===1?14:rank(c),pic=c=>c!==JK&&(rank(c)===1||rank(c)>=10);
const URA=[3,2,1,0],J=s=>s*13+10; // 同じ色のスート：♠-♣、♥-♦
const spec=(c,t)=>c===SA||c===J(t)||c===J(URA[t])||c===JK;
const above=(n,s,h)=>!h||n>h.n||(n===h.n&&s<h.su); // ♠>♥>♦>♣
function winner(T,t,first,o){
  const cs=T.map(x=>x.c),L=cs[0]===JK?t:suit(cs[0]),at=c=>T[cs.indexOf(c)].s,top=s=>{const a=cs.filter(c=>c!==JK&&suit(c)===s);return a.length?a.reduce((x,y)=>hi(y)>hi(x)?y:x):-1};
  if(first)return at(top(L));
  if(cs.includes(SA)){if(o.yoro&&cs.includes(HQ))return at(HQ);return at(SA)}
  if(cs.includes(J(t)))return at(J(t));if(cs.includes(J(URA[t])))return at(J(URA[t]));
  if(cs[0]===JK)return at(JK);
  if(o.same2&&T.length===5&&cs.every(c=>c!==JK&&suit(c)===L)){const w=L*13+1;if(cs.includes(w))return at(w)}
  const x=top(t);if(x>=0)return at(x);const y=top(L);return y>=0?at(y):T[0].s;
}
/* 特別な勝ち方の名前（ふつうの勝ち方なら空） */
function waza(T,t,first,o){
  const cs=T.map(x=>x.c),w=T.find(x=>x.s===winner(T,t,first,o)).c;if(first)return'';
  if(w===HQ&&cs.includes(SA)&&o.yoro)return'よろめき！';if(w===SA)return'オールマイティ！';if(w===J(t))return'正ジャック！';if(w===J(URA[t]))return'裏ジャック！';if(w===JK)return'ジョーカー！';
  if(o.same2&&rank(w)===2&&cs.every(c=>c!==JK&&suit(c)===suit(w)))return'セイムツー！';return'';
}
function legal(S,p){const h=S.hand[p],T=S.trick;if(!T.length)return S.tn===0&&h.length>1?h.filter(c=>c!==JK):h;const L=T[0].c===JK?S.high.su:suit(T[0].c),f=h.filter(c=>c!==JK&&suit(c)===L);return f.length?f.concat(h.filter(c=>c===JK)):h}
FD.napLegal=legal;FD.napWin=winner;FD.napWaza=waza;
const srt=h=>h.sort((a,b)=>suit(a)-suit(b)||hi(b)-hi(a));

function est(h,su){let v=0;h.forEach(c=>{if(c===SA)v+=1.7;else if(c===J(su))v+=1.7;else if(c===J(URA[su]))v+=1.4;else if(c===JK)v+=.7;else if(suit(c)===su)v+=[0,0,.5,.5,.5,.5,.5,.55,.6,.6,.7,0,.95,1.1,1.3][hi(c)];else if(rank(c)===1)v+=.7;else if(rank(c)===13)v+=.25});return v}
/* 味方かどうか：1味方 -1敵 0わからない */
function side(V,p,q){if(p===q)return 1;const N=V.high.s,ad=V.adjS,me=p===N||V.imAdj;if(p===N)return ad<0?0:q===ad?1:-1;if(V.imAdj)return q===N?1:-1;if(q===N)return -1;return ad<0?0:q===ad?-1:1}
function choose(V,p,r,noise){
  const L=legal(V,p),t=V.high.su,T=V.trick,first=V.tn===0;if(L.length===1)return L[0];
  const pw=c=>c===JK?0:first?hi(c):c===SA?40:c===J(t)?39:c===J(URA[t])?38:suit(c)===t?20+hi(c):hi(c);
  const cost=c=>(pic(c)?6:0)+pw(c)*.35+(spec(c,t)&&!first?8:0)+(first&&spec(c,t)?30:0)+(c===JK?5:0);
  let b=null,bs=-1e9;const mine=p===V.high.s||V.imAdj;
  L.forEach(c=>{let s;
    if(!T.length){const boss=!first&&pw(c)>=38||(rank(c)===1&&(suit(c)===t||V.tn<4));
      if(p===V.high.s)s=(boss&&!first?9:0)+(suit(c)===t&&!first?3+hi(c)*.15:0)-(boss?0:cost(c));else s=(rank(c)===1&&c!==SA?6:0)-(rank(c)===1&&c!==SA?0:cost(c));
      if(c===JK)s=mine&&V.tn>1?3:-9;
    }else{const N=T.concat({s:p,c}),w=winner(N,t,first,V.o),was=winner(T,t,first,V.o),pts=N.filter(x=>pic(x.c)).length,last=N.length===5,rest=5-N.length;
      if(w===p){const sure=last||pw(c)>=38?1:Math.min(.92,(pw(c)>20?.55+(pw(c)-22)*.03:hi(c)>=13?.6:.2)-.06*rest);const fr=side(V,p,was)===1?.35:1;s=(pts+(last?0:rest*.35))*sure*3*fr-(1-sure)*(pic(c)?4:0)-cost(c)*.42+(pic(c)&&sure>.7?2:0)}
      else{const f=side(V,p,w);const cf=last?1:.55;s=(pic(c)?(f===1?5*cf:f===-1?-5:-2.2):0)-(spec(c,t)&&!first?6:0)-pw(c)*.12-(c===JK?0:0)}}
    s+=r()*noise;if(s>bs){bs=s;b=c}});
  return b;
}
/* 見えない札を配りなおして最後まで打つ */
function sim(V,p,c,r){
  const S=clone(V),seen=new Set(V.hand[p].concat(V.trick.map(x=>x.c),V.used,V.buried||[]));let un=range(53).filter(x=>!seen.has(x));S.rs=(r()*2**31)|0;S.ev=[];shuffle(S,un);
  const N=V.high.s;S.hand=V.hand.map((h,q)=>q===p?h.slice():un.splice(0,h));
  const as=S.hand.findIndex(h=>h.includes(V.adj));const tm=q=>q===N||q===(V.adjS>=0?V.adjS:as);
  const pts=Array(5).fill(0);let k=0;S.imAdj=false;const real=V.adjS;
  const G=(q)=>{S.imAdj=V.adjS<0?q===as&&q!==N:q===V.adjS;S.adjS=real>=0?real:-1;return choose(S,q,()=>rnd(S),2)};
  let q=p,cc=c;
  for(let i=0;i<55;i++){take(S.hand[q],cc);S.trick.push({s:q,c:cc});if(S.trick.length===5){const w=winner(S.trick,S.high.su,S.tn===0,S.o);pts[w]+=S.trick.filter(x=>pic(x.c)).length;S.trick=[];S.tn++;q=w}else q=(q+1)%5;if(!S.hand[q].length)break;cc=G(q)}
  let a=0;pts.forEach((v,s)=>{if(tm(s))a+=v});V.got.forEach((g,s)=>{if(tm(s))a+=g.length});const win=a>=V.high.n;return (tm(p)?1:-1)*((win?1:-1)*3+(a-V.high.n)*.25);
}
FD.reg({
  id:'napoleon',cat:'trump',name:'ナポレオン',min:5,max:5,n:5,sub:'5人',lv:true,
  opts:[{k:'len',l:'回数',c:[[1,'1回'],[5,'5回'],[10,'10回']],d:5},{k:'low',l:'立札',c:[[11,'11枚から'],[13,'13枚から']],d:13},{k:'yoro',l:'よろめき',b:1,d:true},{k:'same2',l:'セイムツー',b:1,d:true}],
  all:S=>[S.hand,S.blind,S.trick.map(x=>x.c),S.used,S.buried||[]],
  init(S){S.dealer=rnd(S)*5|0;this.deal(S)},
  deal(S){S.round++;const d=shuffle(S,range(53));S.hand=range(5,()=>srt(d.splice(0,10)));S.blind=d;S.high=null;S.no=Array(5).fill(false);S.adj=null;S.adjS=-1;S.buried=null;S.trick=[];S.used=[];S.tn=0;S.got=range(5,()=>[]);S.sum=null;S.lastT=null;S.rv=-1;S.wz='';S.turn=(S.dealer+1)%5;S.phase='bid';ev(S,'deal')},
  actors(S){return ['bid','call','bury','play'].includes(S.phase)?[S.turn]:[]},
  /* 名前や「副官発覚」を見せているあいだは、進行を待たせる */
  wait(S){return S.rv===S.tn*5+S.trick.length?1500:0},
  auto(S){return S.phase==='trick'?1500+(S.wz?1000:0)+(S.rv===S.tn*5+5?1400:0):S.phase==='redeal'?1300:0},
  step(S){if(S.phase==='redeal'){S.round--;this.deal(S);return}if(S.phase!=='trick')return;const w=S.win,g=S.trick.map(x=>x.c);S.got[w].push(...g.filter(pic));S.used.push(...g);S.lastT=S.trick;S.trick=[];S.tn++;S.turn=w;ev(S,'take',w);S.phase='play';if(!S.hand[w].length)this.end(S)},
  act(S,p,a){
    if(p!==S.turn)bad();
    if(S.phase==='bid'){
      if(a.t==='bid'){if(!(a.n>=S.o.low&&a.n<=20&&a.su>=0&&a.su<4)||!above(a.n,a.su,S.high))bad('今より上を宣言してください');S.high={s:p,n:a.n,su:a.su};ev(S,'bid',p,FD.SU[a.su]+a.n+'枚')}
      else if(a.t==='pass'){S.no[p]=true;ev(S,'pass',p,'パス')}else bad();
      const L=range(5).filter(q=>!S.no[q]);if(!L.length){ev(S,'say',-1,'全員パス');S.phase='redeal';return}
      if(S.high&&L.length===1&&L[0]===S.high.s||S.high&&S.high.n===20&&S.high.su===0){S.turn=S.high.s;S.phase='call';ev(S,'rev',S.turn,'ナポレオン！');return}
      for(let k=1;k<=5;k++){const q=(p+k)%5;if(!S.no[q]){S.turn=q;break}}return}
    if(S.phase==='call'&&a.t==='call'){if(!(a.c>=0&&a.c<=52))bad();S.adj=a.c;S.hand[p].push(...S.blind);S.fresh=S.blind;S.blind=[];srt(S.hand[p]);S.phase='bury';ev(S,'say',p,'副官は '+FD.cname(a.c));return}
    if(S.phase==='bury'&&a.t==='bury'){if(a.c.length!==3||new Set(a.c).size!==3)bad('3枚選んでください');a.c.forEach(c=>take(S.hand[p],c));S.buried=a.c;S.fresh=null;S.up=a.c.filter(pic);S.solo=S.hand[p].includes(S.adj)||S.buried.includes(S.adj);S.holder=S.hand.findIndex(h=>h.includes(S.adj));S.phase='play';ev(S,'put',p);return}
    if(S.phase==='play'&&a.t==='play'){if(!legal(S,p).includes(a.c)){bad(S.trick.length?'台札と同じマークを出してください':'1回目はジョーカーから出せません')}
      take(S.hand[p],a.c);S.trick.push({s:p,c:a.c});ev(S,'play',p);if(a.c===S.adj){S.rv=S.tn*5+S.trick.length;if(p!==S.high.s){S.adjS=p;ev(S,'adj',p,'副官発覚！！')}else ev(S,'adj',p,'副官は本人！！')}
      if(S.trick.length===1&&a.c===JK)ev(S,'say',p,'切り札請求');
      if(S.trick.length===5){S.win=winner(S.trick,S.high.su,S.tn===0,S.o);S.phase='trick';S.wz=waza(S.trick,S.high.su,S.tn===0,S.o);if(S.wz)ev(S,'waza',S.win,S.wz)}else S.turn=(p+1)%5;return}
    bad()},
  end(S){const N=S.high.s,A=S.solo?-1:S.holder,T=q=>q===N||q===A,n=FD.sum(S.got.map((g,q)=>T(q)?g.length:0)),win=n>=S.high.n,k=(S.high.n===20?2:1)*(win?1:-1),d=range(5,q=>q===N?k*(A<0?4:2):q===A?k:-k);
    d.forEach((x,q)=>S.tot[q]+=x);S.sum={win,n,d,N,A,bid:S.high};S.phase='end';S.dealer=(S.dealer+1)%5;ev(S,'win',win?N:-1,win?'ナポレオン軍の勝ち':'連合軍の勝ち');if(S.round>=S.o.len)FD.finish(S,S.tot)},
  next(S){if(S.phase==='end'&&!S.over)this.deal(S)},
  view(S,p){const V=clone(S);V.rs=0;const E=S.phase==='end';V.imAdj=!!(S.adj!=null&&S.high&&p!==S.high.s&&(S.holder===p||S.hand[p].includes(S.adj)));if(!E){V.hand=S.hand.map((h,i)=>i===p?h:h.length);V.blind=S.blind.length;if(!S.high||p!==S.high.s){V.buried=null;V.fresh=null;V.solo=null}V.holder=S.adjS}return V},
  cpu(V,p,r,lv){const h=V.hand[p];
    if(V.phase==='bid'){let b=null;for(let su=0;su<4;su++){const e=8.6+est(h,su)+(r()-.5)*[2.4,1,.5][lv];if(!b||e>b.e)b={e,su}}
      const n=V.high?(above(V.high.n,b.su,V.high)?V.high.n:V.high.n+1):V.o.low;if(V.high&&V.high.s===p)return{t:'pass'};return n<=Math.min(20,b.e)?{t:'bid',n,su:b.su}:{t:'pass'}}
    const t=V.high&&V.high.su;
    if(V.phase==='call'){const w=[SA,J(t),J(URA[t]),t*13,t*13+12,JK].concat([0,1,2,3].map(s=>s*13),t*13+11,t*13+9);return{t:'call',c:w.find(c=>!h.includes(c))}}
    if(V.phase==='bury'){const k=c=>{if(spec(c,t)||c===V.adj)return 90;if(suit(c)===t)return 40+hi(c);const n=h.filter(x=>x!==JK&&suit(x)===suit(c)).length;return(rank(c)===1?28:pic(c)?14:0)+n*2.2+hi(c)*.3};return{t:'bury',c:h.slice().sort((a,b)=>k(a)-k(b)).slice(0,3)}}
    if(lv===0)return{t:'play',c:choose(V,p,r,9)};if(lv===1)return{t:'play',c:choose(V,p,r,1)};
    const L=legal(V,p);if(L.length===1)return{t:'play',c:L[0]};let b=null,bs=-1e9;const g=choose(V,p,r,.2);
    L.forEach(c=>{let s=c===g?.35:0;for(let i=0;i<26;i++)s+=sim(V,p,c,r)/26;if(s>bs){bs=s;b=c}});return{t:'play',c:b}}
});
})();
