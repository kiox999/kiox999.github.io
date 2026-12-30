/* 六百間・スコパ */
(function(){
'use strict';
const FD=globalThis.FD,{ev,bad,take,rnd,shuffle,range,month,suit,rank,clone,sum}=FD,{flow,dealHana,best,pickBest,kind}=FD.hana;

/* ================= 六百間 ================= 花札。柳のカスが鬼札。光と「梅に鶯」が50点、タネと短冊が10点、カスは0点 */
const RP=c=>c===4||kind(c)===0?50:kind(c)<3?10:0,ONI=43;
const RY=[['四光',600,[0,8,28,44]],['猪鹿蝶',300,[24,36,20]],['鉄砲',300,[8,28,32]],['松桐坊主',150,[0,28,44]],['表菅原',150,[0,4,8]],['花見酒',100,[8,32]],['月見酒',100,[28,32]],['赤短',100,[1,5,9]],['青短',100,[21,33,37]],['草短',100,[13,17,25]]];
const SHIMA=[0,1,2,3,7,9,11],RAIN=['鉄砲','花見酒','月見酒'];
/* 取った札の役。柳を1枚でも取っていると、酒の役（鉄砲・花見酒・月見酒）は流れる */
function rpYaku(cap){const h=c=>cap.includes(c),rain=cap.some(c=>month(c)===10);let L=[],lost=[];
  RY.forEach(([t,p,a])=>{if(!a.every(h))return;if(rain&&RAIN.includes(t)){lost.push(t);return}L.push([t,p])});
  if(L.some(y=>y[0]==='鉄砲'))L=L.filter(y=>y[0]!=='花見酒'&&y[0]!=='月見酒');if(lost.includes('鉄砲'))lost=['鉄砲'];
  if(L.some(y=>y[0]==='四光'))L=L.filter(y=>y[0]!=='松桐坊主');
  if(cap.filter(c=>kind(c)===2).length>=7)L.push(['七短',600]);
  SHIMA.forEach(m=>{if(range(4,i=>m*4+i).every(h))L.push([FD.hana.MN[m]+'シマ',50])});if(range(4,i=>40+i).every(h))L.push(['雨シマ',200]);
  return{L,lost,p:sum(L.map(y=>y[1])),win:L.some(y=>y[1]===600)}}
FD.rp={PT:RP,RY,yaku:rpYaku,RAIN};
/* CPUが札につける値打ち */
FD.rpVal=(V,p,c,h,gone,opp)=>{let v=RP(c)*.09+.4;const me=V.cap[p],rain=me.some(x=>month(x)===10);if(c===ONI)v=3;
  RY.forEach(([t,pt,s])=>{if(!s.includes(c))return;const w=pt/100;if(!s.some(gone)&&!(rain&&RAIN.includes(t)))v+=w*(.5+1.3*s.filter(h).length);V.cap.forEach((q,i)=>{if(i!==p&&s.every(x=>x===c||q.includes(x)))v+=w*3})});
  if(kind(c)===2)v+=me.filter(x=>kind(x)===2).length*.35;
  /* 柳を取ると酒の役が流れる。盃や幕・月を持っているときは、柳を避ける */
  if(month(c)===10&&!rain){const k=[8,28,32].filter(h).length;v-=k*1.6}
  return v};
FD.reg(Object.assign({},flow,{
  id:'roppyaku',cat:'hana',name:'六百間',min:2,max:3,n:2,sub:'2〜3人',lv:true,
  opts:[{k:'goal',l:'終わり',c:[[300,'300点'],[600,'600点']],d:600}],
  init(S){S.dealer=rnd(S)*S.n|0;this.deal(S)},
  deal(S){S.round++;S.sum=null;S.wild=-1;S.turn=S.dealer;S.phase='play';dealHana(S,S.n===2?8:7,S.n===2?8:6,null,ONI);ev(S,'deal')},
  act(S,p,a){if(!flow.play(S,p,a))bad()},
  after(S){S.turn=(S.turn+1)%S.n;S.phase='play';if(S.hand[S.turn].length)return;
    let rest=[];if(S.field.length&&S.wild>=0){rest=S.field;S.cap[S.wild].push(...rest);S.field=[]}
    const pt=S.cap.map(c=>sum(c.map(RP))),y=S.cap.map(rpYaku),d=pt.map((x,q)=>x+y[q].p);d.forEach((x,q)=>S.tot[q]+=x);
    const top=Math.max(...d),w=d.indexOf(top),inst=y.findIndex(v=>v.win);S.dealer=w;S.sum={w,pt,y:y.map(v=>v.L),lost:y.map(v=>v.lost),d,rest,by:S.wild,inst};S.phase='end';
    ev(S,'win',inst>=0?inst:w,inst>=0?y[inst].L.find(v=>v[1]===600)[0]+'！':'');
    /* 四光と七短は、その場で勝ち。そうでなければ、誰かが目標の点に届いたら終わり */
    if(inst>=0)FD.finish(S,S.tot.map((t,q)=>q===inst?t+1e6:t),false,q=>S.tot[q]+'点');else if(Math.max(...S.tot)>=S.o.goal)FD.finish(S,S.tot)},
  next(S){if(S.phase==='end'&&!S.over)this.deal(S)},
  cpu(V,p,r,lv){return V.phase==='pick'?pickBest(V,p):best(V,p,r,lv===0?9:lv===1?2:.3)}
}));

/* ================= スコパ ================= イタリアの定番。40枚（8・9・10を抜く）。Jは8、Qは9、Kは10と数える */
const SD=range(52).filter(c=>rank(c)<=7||rank(c)>=11),sv=c=>rank(c)<=7?rank(c):rank(c)-3,D7=2*13+6,PV=[0,16,12,13,14,15,18,21,10,10,10];
/* 札 c で取れる組。同じ数の札が1枚あれば、それを取らないといけない（足し算では取れない） */
function caps(T,c){const v=sv(c),one=T.filter(x=>sv(x)===v);if(one.length)return one.map(x=>[x]);const o=[],n=T.length;
  for(let m=1;m<1<<n;m++){let s=0;const a=[];for(let i=0;i<n&&s<=v;i++)if(m>>i&1){s+=sv(T[i]);a.push(T[i])}if(s===v)o.push(a)}return o}
const prime=cap=>sum(range(4,s=>Math.max(0,...cap.filter(c=>suit(c)===s).map(c=>PV[sv(c)]))));
/* 回の終わりの点。枚数・ダイヤ・プリミエラは、単独でいちばんの人だけ */
function scScore(S){const n=S.n,one=a=>{const m=Math.max(...a);return a.filter(x=>x===m).length===1?a.indexOf(m):-1};
  const cards=S.cap.map(c=>c.length),ori=S.cap.map(c=>c.filter(x=>suit(x)===2).length),pr=S.cap.map(prime),w=[one(cards),one(ori),S.cap.findIndex(c=>c.includes(D7)),one(pr)];
  return{cards,ori,pr,w,sw:S.sw.slice(),d:range(n,q=>w.filter(x=>x===q).length+S.sw[q])}}
const same=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));
FD.scopa={sv,caps,prime,PV,D7};
FD.reg({
  id:'scopa',cat:'trump',name:'スコパ',min:2,max:4,n:2,sub:'2〜4人',lv:true,
  opts:[{k:'goal',l:'終わり',c:[[11,'11点'],[21,'21点']],d:11}],
  all:S=>[S.hand,S.table,S.deck,S.cap,S.out?[S.out.c]:[]],
  init(S){S.dealer=rnd(S)*S.n|0;this.deal(S)},
  deal(S){S.round++;S.sum=null;let d;do d=shuffle(S,SD.slice());while(d.slice(0,4).filter(c=>sv(c)===10).length>2);S.table=d.splice(0,4);S.deck=d;S.cap=range(S.n,()=>[]);S.sw=Array(S.n).fill(0);S.lastCap=-1;S.out=null;S.hot=[];S.turn=(S.dealer+1)%S.n;this.hands(S);S.phase='play';ev(S,'deal')},
  hands(S){S.hand=range(S.n,()=>S.deck.splice(0,3).sort((a,b)=>sv(a)-sv(b)||a-b))},
  actors(S){return S.phase==='play'?[S.turn]:[]},
  auto(S){return S.phase==='lay'?(S.hm&&S.hm[S.out.s]?(S.out.t.length?750:350):S.out.t.length?1250:800):S.phase==='redeal'?700:0},
  act(S,p,a){if(S.phase!=='play'||p!==S.turn||a.t!=='play')bad();const c=a.c;if(!S.hand[p].includes(c))bad();const O=caps(S.table,c),t=a.take||[];
    if(O.length){if(!O.some(o=>same(o,t)))bad(O[0].length===1&&O.some(o=>o.length===1)?'同じ数の札があるときは、それを取ります':'足して同じ数になる札を選んでください')}else if(t.length)bad();
    take(S.hand[p],c);S.out={s:p,c,t:t.slice()};S.hot=[c,...t];S.phase='lay';ev(S,O.length?'take':'play',p);if(S.fast)this.step(S)},
  step(S){
    if(S.phase==='redeal'){this.hands(S);S.phase='play';ev(S,'deal');return}
    if(S.phase!=='lay')return;const{s:p,c,t}=S.out;S.out=null;const last=!S.deck.length&&S.hand.every(h=>!h.length);
    if(t.length){t.forEach(x=>take(S.table,x));S.cap[p].push(c,...t);S.lastCap=p;if(!S.table.length&&!last){S.sw[p]++;ev(S,'rev',p,'スコパ！')}}else S.table.push(c);
    S.turn=(S.turn+1)%S.n;S.phase='play';if(S.hand.some(h=>h.length))return;
    if(S.deck.length){S.phase='redeal';return}
    /* 場に残った札は、最後に取った人のもの */
    const rest=S.table.slice();if(rest.length&&S.lastCap>=0){S.cap[S.lastCap].push(...rest);S.table=[]}
    const R=scScore(S);R.rest=rest;R.by=S.lastCap;R.d.forEach((x,q)=>S.tot[q]+=x);S.sum=R;S.dealer=(S.dealer+1)%S.n;S.phase='end';const m=Math.max(...S.tot),lead=S.tot.filter(x=>x===m).length===1;ev(S,'win',R.d.indexOf(Math.max(...R.d)));
    if(m>=S.o.goal&&lead)FD.finish(S,S.tot)},
  next(S){if(S.phase==='end'&&!S.over)this.deal(S)},
  view(S,p){const V=clone(S);V.hand=S.hand.map((h,i)=>i===p||S.phase==='end'?h:h.length);V.deck=S.deck.length;V.rs=0;return V},
  moves(V,p){const o=[];V.hand[p].forEach(c=>{const O=caps(V.table,c);if(O.length)O.forEach(t=>o.push({t:'play',c,take:t}));else o.push({t:'play',c,take:[]})});return o},
  cpu(V,p,r,lv){const M=this.moves(V,p),seen=V.table.concat(...V.cap,V.hand[p]),left=v=>4-seen.filter(c=>sv(c)===v).length,un=40-seen.length;
    /* 場の合計が10以下で残ると、次の人にスコパされる。その数の札がまだ何枚残っているかで危なさを測る */
    const risk=T=>{if(!T.length)return 0;const s=sum(T.map(sv));if(s>10)return 0;return lv>1?Math.min(1,left(s)/Math.max(1,un)*3*(V.n-1))*1.2:.5};
    const worth=c=>.12+(suit(c)===2?.2:0)+(c===D7?1.3:0)+(sv(c)===7?.4:sv(c)===6?.18:sv(c)===1?.1:0);
    let b=M[0],bs=-1e9;M.forEach(m=>{let v;if(m.take.length){const T=V.table.filter(x=>!m.take.includes(x)),sc=!T.length&&(V.deck>0||V.hand.some((h,i)=>i!==p&&(typeof h==='number'?h:h.length)));v=sum([m.c,...m.take].map(worth))+(sc?1.2:0)-(sc?0:risk(T))}
      else{const T=V.table.concat(m.c);v=-worth(m.c)*1.1-risk(T)+(V.hand[p].filter(c=>sv(c)===sv(m.c)).length>1?.2:0)-(sv(m.c)===7?.3:0)}
      v+=r()*(lv===0?1.6:lv===1?.35:.04);if(v>bs){bs=v;b=m}});return b}
});
})();
