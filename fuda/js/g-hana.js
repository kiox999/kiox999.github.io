/* 花札：こいこい・花合わせ・おいちょかぶ */
(function(){
'use strict';
const FD=globalThis.FD,{ev,bad,take,rnd,shuffle,range,month,clone}=FD;
/* 0光 1タネ 2短 3カス */
const KIND={0:0,8:0,28:0,40:0,44:0,4:1,12:1,16:1,20:1,24:1,29:1,32:1,36:1,41:1,1:2,5:2,9:2,13:2,17:2,21:2,25:2,33:2,37:2,42:2};
const kind=c=>KIND[c]===undefined?3:KIND[c],PT=[20,10,5,1],SAKE=32;
const MN=['松','梅','桜','藤','菖蒲','牡丹','萩','芒','菊','紅葉','柳','桐'];
const NM={0:'松に鶴',8:'桜に幕',28:'芒に月',40:'柳に小野道風',44:'桐に鳳凰',4:'梅に鶯',12:'藤に時鳥',16:'菖蒲に八橋',20:'牡丹に蝶',24:'萩に猪',29:'芒に雁',32:'菊に盃',36:'紅葉に鹿',41:'柳に燕'};
FD.hana={kind,PT,MN,name:c=>NM[c]||MN[month(c)]+(kind(c)===2?'に短冊':'のカス')};

function yaku(cap,o){
  const h=c=>cap.includes(c),k=[0,1,2,3].map(q=>cap.filter(c=>kind(c)===q)),L=[],hi=k[0].length,rain=h(40);
  if(hi===5)L.push(['五光',10]);else if(hi===4)L.push(rain?['雨四光',7]:['四光',8]);else if(hi===3&&!rain)L.push(['三光',5]);
  if(o.sake){if(h(8)&&h(SAKE))L.push(['花見で一杯',5]);if(h(28)&&h(SAKE))L.push(['月見で一杯',5])}
  if(h(24)&&h(36)&&h(20))L.push(['猪鹿蝶',5]);
  if(h(1)&&h(5)&&h(9))L.push(['赤短',5]);if(h(21)&&h(33)&&h(37))L.push(['青短',5]);
  if(k[1].length>=5)L.push(['タネ',k[1].length-4]);if(k[2].length>=5)L.push(['タン',k[2].length-4]);
  const ks=k[3].length+(h(SAKE)?1:0);if(ks>=10)L.push(['カス',ks-9]);
  return {L,p:FD.sum(L.map(x=>x[1]))};
}
FD.koiYaku=yaku;
/* むしの鬼札（柳のカス）は、柳のほかのどの札とも合う */
const ONI=43,oni=(S,c)=>(S.g==='mushi'||S.g==='roppyaku')&&c===ONI&&S.field.some(x=>month(x)!==10);
const same=(S,c)=>oni(S,c)?S.field.filter(x=>month(x)!==10):S.field.filter(x=>month(x)===month(c));
const need=(S,c)=>{const n=same(S,c).length;return oni(S,c)?n>1:n===2}; // 取る札を選ぶ場面か
Object.assign(FD.hana,{same,need,oni});
/* 札 c を場に出す。取れたら S.cap へ */
function put(S,p,c,to){
  const m=same(S,c);S.hot=[c];
  if(!m.length){S.field.push(c);ev(S,'put',p);return}
  const w=oni(S,c);let t=m;if(need(S,c)){if(!m.includes(to))bad('取る札を選んでください');t=[to]}if(w){S.wild=p;ev(S,'say',p,'鬼札！')}
  t.forEach(x=>take(S.field,x));S.cap[p].push(c,...t);S.hot=[c,...t];const big=S.hot.filter(x=>kind(x)<3).sort((x,y)=>kind(x)-kind(y))[0];ev(S,'get',p,big===undefined?'':FD.hana.name(big),{k:kind(c)===0||t.some(x=>kind(x)===0)?1:0});
}
function dealHana(S,h,f,cs,ng){
  for(;;){const d=shuffle(S,cs?cs.slice():range(48));S.hand=range(S.n,()=>d.splice(0,h).sort((a,b)=>a-b));S.field=d.splice(0,f);S.deck=d;
    const m=Array(12).fill(0);S.field.forEach(c=>m[month(c)]++);if(m.every(x=>x<4)&&!(ng&&S.field.includes(ng)))break}
  S.cap=range(S.n,()=>[]);S.hot=[];S.drawn=null;
}
/* 札を場に出して見せる（S.out）。少し待ってから put で取る。先読みの計算中（S.fast）は待たない */
function show(S,p,c,to,by){const m=same(S,c),t=!m.length?[]:need(S,c)?[to]:m;S.out={s:p,c,t,to,by};S.hot=[c,...t];S.phase=by==='hand'?'lay':'open';ev(S,by==='hand'?'play':'flip',p)}
const flow={all:S=>[S.hand,S.field,S.deck,S.cap,S.drawn==null?[]:S.drawn,S.out?S.out.c:[]], // 出す→めくる の流れ（こいこい・花合わせ共通）
  actors(S){return S.phase==='play'||S.phase==='pick'||S.phase==='koi'?[S.turn]:[]},
  auto(S){const me=S.hm&&S.hm[S.turn];return S.phase==='draw'?420:S.phase==='lay'?(me?650:1250):S.phase==='open'?(me?1000:1250):0},
  step(S){
    if(S.phase==='lay'||S.phase==='open'){const o=S.out,k=S.phase;S.out=null;put(S,o.s,o.c,o.to);if(k==='lay')S.phase='draw';else FD.games[S.g].after(S);return}
    if(S.phase!=='draw')return;
    if(!S.deck.length){FD.games[S.g].after(S);return}
    const c=S.deck.pop();
    if(need(S,c)){S.drawn=c;S.phase='pick';ev(S,'flip',S.turn);return}
    if(!S.fast){show(S,S.turn,c,null,'deck');return}
    put(S,S.turn,c);FD.games[S.g].after(S)},
  play(S,p,a){
    if(p!==S.turn)bad();
    if(a.t==='play'&&S.phase==='play'){if(!S.hand[p].includes(a.c))bad();const m=same(S,a.c);if(need(S,a.c)&&!m.includes(a.to))bad('取る札を選んでください');
      take(S.hand[p],a.c);if(!S.fast){show(S,p,a.c,a.to,'hand');return true}put(S,p,a.c,a.to);S.phase='draw';return true}
    if(a.t==='pick'&&S.phase==='pick'){const c=S.drawn;if(!same(S,c).includes(a.to))bad();S.drawn=null;if(!S.fast){show(S,p,c,a.to,'deck');return true}put(S,p,c,a.to);FD.games[S.g].after(S);return true}
    return false},
  view(S,p){const V=clone(S);V.hand=S.hand.map((h,i)=>i===p||S.phase==='end'?h:h.length);V.deck=S.deck.length;V.rs=0;return V}
};
function cardVal(V,p,c){ // 持っている役の進みぐあいを見た札の価値
  const me=V.cap[p],h=x=>me.includes(x),opp=V.n===2?V.cap[1-p]:[],gone=x=>V.cap.some((q,i)=>i!==p&&q.includes(x));
  let v=[9,3.4,3,1][kind(c)];if(c===40)v=6;if(c===SAKE)v=V.g==='koikoi'&&V.o.sake?10:5;
  if(V.g==='hanaawase'||V.g==='mushi'||V.g==='hachi')v=PT[kind(c)]*.8;
  if(V.g==='hachi'){const T=[[[0,8,28,44],3],[[1,5,9],2],[[21,33,37],2]];T.forEach(([s,n])=>{if(!s.includes(c))return;if(!s.some(gone))v+=2+s.filter(h).length*n*2;V.cap.forEach((q,i)=>{if(i!==p&&s.every(x=>x===c||q.includes(x)))v+=14})});if(kind(c)===2&&c!==42){const t=me.filter(x=>kind(x)===2&&x!==42).length;v+=t*.8}return v}
  if(V.g==='roppyaku')return FD.rpVal(V,p,c,h,gone,opp);
  if(V.g==='mushi'){if(c===ONI)v=6;MU.forEach(([,p,s])=>{if(s.includes(c)){if(!s.some(gone))v+=p*.12+p*.2*s.filter(h).length;if(s.every(x=>x===c||opp.includes(x)))v+=p*.8}});return v}
  [[24,36,20],[1,5,9],[21,33,37]].forEach(s=>{if(s.includes(c)&&!s.some(gone))v+=1.5+3*s.filter(h).length;
    if(V.g==='koikoi'&&s.includes(c)&&s.every(x=>x===c||opp.includes(x)))v+=6});
  return v;
}
const HX=()=>Object.assign(FD.hana,{flow,dealHana,best,pickBest});
function moves(V,p){const o=[];V.hand[p].forEach(c=>{const m=same(V,c);if(need(V,c))m.forEach(to=>o.push({t:'play',c,to}));else o.push({t:'play',c})});return o}
function scoreMove(V,p,a){
  const m=same(V,a.c),g=!m.length?[]:need(V,a.c)?[a.c,a.to]:[a.c,...m];
  if(!g.length){ // 捨てる：相手に取られにくく、価値の低い札
    const left=4-V.field.concat(...V.cap,V.hand[p]).filter(x=>month(x)===month(a.c)).length;
    return -cardVal(V,p,a.c)*(.35+.22*left)-(V.hand[p].filter(x=>month(x)===month(a.c)).length>1?-.8:0)}
  let v=FD.sum(g.map(c=>cardVal(V,p,c)));if(oni(V,a.c))v-=V.hand[p].length*.9;
  if(V.g==='koikoi'){const b=yaku(V.cap[p],V.o).p,n=yaku(V.cap[p].concat(g),V.o).p;v+=(n-b)*5}
  return v;
}
function best(V,p,r,noise){let b=null,bs=-1e9;moves(V,p).forEach(a=>{const s=scoreMove(V,p,a)+r()*noise;if(s>bs){bs=s;b=a}});return b}
const pickBest=(V,p)=>{const m=same(V,V.drawn);m.sort((a,b)=>cardVal(V,p,b)-cardVal(V,p,a));return{t:'pick',to:m[0]}};

/* 見えていない札を適当に配りなおして、最後まで打ってみる（つよい CPU 用） */
function sim(V,p,a,r,goKoi){
  const seen=new Set(V.field.concat(...V.cap,V.hand[p],V.drawn==null?[]:[V.drawn])),un=range(48).filter(c=>!seen.has(c));
  const S=clone(V);S.fast=1;S.ev=[];S.rs=(r()*2**31)|0;shuffle(S,un);const q=1-p;S.hand[q]=un.splice(0,V.hand[q]);S.deck=un;
  const G=FD.games.koikoi,t0=S.tot[p]-S.tot[q],rr=()=>rnd(S);
  G.act(S,p,a);
  for(let i=0;i<90&&S.phase!=='end';i++){
    if(S.phase==='draw'){flow.step(S);continue}
    const s=S.turn;if(S.phase==='play')G.act(S,s,best(S,s,rr,2.5));else if(S.phase==='pick')G.act(S,s,pickBest(S,s));
    else{const y=yaku(S.cap[s],S.o).p;G.act(S,s,{t:'koi',go:y<5&&S.hand[s].length>=5&&!S.koi[1-s]})}
  }
  return S.tot[p]-S.tot[q]-t0;
}
const mean=(n,f)=>{let s=0;for(let i=0;i<n;i++)s+=f();return s/n};

HX();
FD.reg(Object.assign({},flow,{
  id:'koikoi',cat:'hana',name:'こいこい',min:2,max:2,n:2,sub:'2人',lv:true,
  opts:[{k:'len',l:'長さ',c:[[3,'3か月'],[6,'6か月'],[12,'12か月']],d:3},{k:'sake',l:'花見・月見で一杯',b:1,d:true},{k:'x7',l:'7文以上は2倍',b:1,d:true},{k:'kaeshi',l:'こいこい返しは2倍',b:1,d:true},{k:'te',l:'手四・くっつき',b:1,d:true}],
  init(S){S.dealer=rnd(S)*2|0;this.deal(S)},
  deal(S){S.round++;S.koi=[0,0];S.base=[0,0];S.sum=null;S.turn=S.dealer;S.phase='play';dealHana(S,8,8);ev(S,'deal');
    if(S.o.te){const t=S.hand.map(h=>{const m=Array(12).fill(0);h.forEach(c=>m[month(c)]++);return m.some(x=>x===4)?'手四':m.filter(x=>x===2).length===4?'くっつき':''});
      if(t[0]&&t[1]){S.round--;return this.deal(S)}
      const w=t[0]?0:t[1]?1:-1;if(w>=0){S.tot[w]+=6;S.dealer=w;S.sum={w,L:[[t[w],6]],p:6,x:[]};S.phase='end';ev(S,'win',w,t[w]);this.close(S)}}},
  close(S){if(S.round>=S.o.len)FD.finish(S,S.tot,false,s=>S.tot[s]+'文')},
  act(S,p,a){if(flow.play(S,p,a))return;
    if(a.t==='koi'&&S.phase==='koi'&&p===S.turn){if(a.go){S.koi[p]++;S.base[p]=yaku(S.cap[p],S.o).p;ev(S,'koi',p,'こいこい！');this.pass(S)}else this.win(S,p);return}
    bad()},
  after(S){const p=S.turn,y=yaku(S.cap[p],S.o).p;if(y>S.base[p]){if(!S.hand[p].length)this.win(S,p);else{S.phase='koi';ev(S,'yaku',p)}}else this.pass(S)},
  pass(S){S.turn=1-S.turn;S.phase='play';if(!S.hand[S.turn].length){S.phase='end';S.sum={w:-1,L:[],p:0,x:[]};ev(S,'draw');this.close(S)}},
  win(S,p){const y=yaku(S.cap[p],S.o);let v=y.p;const x=[];if(S.o.x7&&v>=7){v*=2;x.push('7文以上 ×2')}if(S.o.kaeshi&&S.koi[1-p]){v*=2;x.push('こいこい返し ×2')}
    S.tot[p]+=v;S.dealer=p;S.sum={w:p,L:y.L,p:v,x};S.phase='end';ev(S,'win',p,'あがり！');this.close(S)},
  next(S){if(S.phase==='end'&&!S.over)this.deal(S)},
  cpu(V,p,r,lv){
    if(V.phase==='koi'){const y=yaku(V.cap[p],V.o).p,h=V.hand[p].length;
      if(lv>=2){const v=y*(V.o.x7&&y>=7?2:1)*(V.o.kaeshi&&V.koi[1-p]?2:1);return{t:'koi',go:h>=2&&mean(500,()=>sim(V,p,{t:'koi',go:true},r))>v+.6}}
      const o=yaku(V.cap[1-p],V.o).p,th=V.cap[1-p].filter(c=>kind(c)===0).length>=2;return{t:'koi',go:lv===0?r()<.5&&h>2:y<7&&h>=5&&!o&&!th}}
    if(V.phase==='pick')return pickBest(V,p);
    if(lv===0)return best(V,p,r,14);
    if(lv===1)return best(V,p,r,1.2);
    const c=moves(V,p).map(a=>[scoreMove(V,p,a),a]).sort((x,y)=>y[0]-x[0]).slice(0,5);if(c.length===1)return c[0][1];
    let b=null,bs=-1e9;c.forEach(([h,a])=>{const s=mean(260,()=>sim(V,p,a,r))+h*.06;if(s>bs){bs=s;b=a}});return b}
}));

function awYaku(cap){const h=c=>cap.includes(c),hi=cap.filter(c=>kind(c)===0).length,t=cap.filter(c=>kind(c)===2&&c!==42).length,L=[];
  if(hi===5)L.push(['五光',200]);else if(hi===4&&!h(40))L.push(['四光',60]);
  if(h(1)&&h(5)&&h(9))L.push(['赤短',40]);if(h(21)&&h(33)&&h(37))L.push(['青短',40]);
  if(t>=7)L.push(['七短',40]);else if(t===6)L.push(['六短',30]);return L}
FD.awYaku=awYaku;
FD.reg(Object.assign({},flow,{
  id:'hanaawase',cat:'hana',name:'花合わせ',min:2,max:4,n:3,sub:'2〜4人',
  opts:[{k:'len',l:'長さ',c:[[1,'1か月'],[3,'3か月'],[6,'6か月'],[12,'12か月']],d:3},{k:'yaku',l:'出来役',b:1,d:true}],
  init(S){S.dealer=rnd(S)*S.n|0;this.deal(S)},
  deal(S){S.round++;S.sum=null;S.turn=S.dealer;S.phase='play';dealHana(S,{2:10,3:7,4:5}[S.n],{2:8,3:6,4:8}[S.n]);ev(S,'deal')},
  act(S,p,a){if(!flow.play(S,p,a))bad()},
  after(S){S.turn=(S.turn+1)%S.n;S.phase='play';if(S.hand[S.turn].length)return;
    const b=264/S.n,pt=S.cap.map(c=>FD.sum(c.map(x=>PT[kind(x)]))),y=S.cap.map(c=>S.o.yaku?awYaku(c):[]),yp=y.map(L=>FD.sum(L.map(x=>x[1]))),all=FD.sum(yp);
    /* 場に残った札があるときも合計が0になるよう、取った点の平均を基準にする */
    const avg=FD.sum(pt)===264?b:FD.sum(pt)/S.n,d=pt.map((x,i)=>Math.round(x-avg)+yp[i]*S.n-all);
    d.forEach((x,i)=>S.tot[i]+=x);const w=d.indexOf(Math.max(...d));S.dealer=w;S.sum={w,pt,y,d,b};S.phase='end';ev(S,'win',w);
    if(S.round>=S.o.len)FD.finish(S,S.tot)},
  next(S){if(S.phase==='end'&&!S.over)this.deal(S)},
  cpu(V,p,r,lv){return V.phase==='pick'?pickBest(V,p):best(V,p,r,lv===0?12:lv===1?3:.4)}
}));

/* ---- むし ---- 牡丹と萩を抜いた40枚。柳のカスが鬼札になる */
const MU=[['五光',30,[0,8,28,40,44]],['三光',25,[0,4,8]],['藤島',10,[12,13,14,15]],['桐島',10,[44,45,46,47]]],MD=range(48).filter(c=>month(c)!==5&&month(c)!==6);
FD.muYaku=cap=>MU.filter(y=>y[2].every(c=>cap.includes(c))).map(y=>[y[0],y[1]]);FD.muList=MU;
FD.reg(Object.assign({},flow,{
  id:'mushi',cat:'hana',name:'むし',min:2,max:2,n:2,sub:'2人',
  opts:[{k:'len',l:'長さ',c:[[3,'3回'],[6,'6回'],[12,'12回']],d:3}],
  init(S){S.dealer=rnd(S)*2|0;this.deal(S)},
  deal(S){S.round++;S.sum=null;S.wild=-1;S.turn=S.dealer;S.phase='play';dealHana(S,8,8,MD,ONI);ev(S,'deal')},
  act(S,p,a){if(!flow.play(S,p,a))bad()},
  after(S){S.turn=1-S.turn;S.phase='play';if(S.hand[S.turn].length)return;
    let rest=[];if(S.field.length&&S.wild>=0){rest=S.field;S.cap[S.wild].push(...rest);S.field=[]}
    const pt=S.cap.map(c=>FD.sum(c.map(x=>PT[kind(x)]))),y=S.cap.map(FD.muYaku),yp=y.map(L=>FD.sum(L.map(x=>x[1]))),d=[0,1].map(q=>pt[q]-115+yp[q]-yp[1-q]);if(FD.sum(pt)!==230){const g=FD.sum(pt)/2;d.forEach((_,q)=>d[q]=Math.round(pt[q]-g)+yp[q]-yp[1-q])}
    d.forEach((x,q)=>S.tot[q]+=x);const w=d[0]>=d[1]?0:1;S.dealer=w;S.sum={w,pt,y,d,rest,by:S.wild};S.phase='end';ev(S,'win',w);if(S.round>=S.o.len)FD.finish(S,S.tot)},
  next(S){if(S.phase==='end'&&!S.over)this.deal(S)},
  cpu(V,p,r,lv){return V.phase==='pick'?pickBest(V,p):best(V,p,r,lv===0?10:lv===1?2:.3)}
}));

/* ---- おいちょかぶ ---- 1〜10月の40枚。親はつねにCPUの胴元 */
const kv=c=>(month(c)+1)%10,ks=a=>FD.sum(a.map(kv))%10;
const KN=['ブタ','インケツ','ニゾウ','サンタ','ヨツヤ','ゴケ','ロッポウ','ナキ','オイチョ','カブ'];
FD.kabu={sum:ks,KN};
const ara=a=>a.length===3&&a.every(c=>month(c)===month(a[0]));
const two=(a,x,y)=>a.length===2&&[month(a[0])+1,month(a[1])+1].sort((p,q)=>p-q).join()===[x,y].sort((p,q)=>p-q).join();
const kname=(a,b)=>ara(a)?month(a[0])===2?'大アラシ':'アラシ':b&&two(a,9,1)?'クッピン':!b&&two(a,4,1)?'シッピン':KN[ks(a)];
FD.kabu.name=kname;
const canDraw=a=>a.length===2&&(ks(a)<7||(month(a[0])===8&&month(a[1])===8))&&!two(a,4,1),mustDraw=a=>a.length===2&&ks(a)<=3;
FD.kabu.can=canDraw;FD.kabu.must=mustDraw;
FD.reg({
  id:'oicho',cat:'hana',name:'おいちょかぶ',min:1,max:4,n:1,sub:'1〜4人',cash:true,
  opts:[{k:'buy',l:'持ちこみ',c:[[50,'50'],[100,'100'],[300,'300'],[500,'500']],d:100},{k:'stake',l:'カシスを賭ける',b:1,d:true}],
  init(S){S.chip=Array(S.n).fill(S.o.buy);S.out=Array(S.n).fill(false);this.deal(S)},
  deal(S){S.round++;S.deck=shuffle(S,range(40));S.col=range(4,()=>[S.deck.pop()]);S.bank=[S.deck.pop()];S.bets=Array(S.n).fill(null);S.phase='bet';S.at=-1;S.sum=null;S.who=[-1,-1,-1,-1];ev(S,'deal')},
  all:S=>[S.deck,S.col,S.bank],
  live(S){return range(S.n).filter(s=>!S.out[s])},
  actors(S){return S.phase==='bet'?this.live(S).filter(s=>!S.bets[s]):S.phase==='ask'?[S.who[S.at]]:[]},
  auto(S){return S.phase==='go'?S.at<0?600:700:S.phase==='bank'?950:0},
  def(S,p){return S.phase==='bet'?{t:'skip'}:{t:'hit',d:false}},
  act(S,p,a){
    if(S.phase==='bet'&&a.t==='skip'&&!S.bets[p]&&!S.out[p]){S.bets[p]=[0,0,0,0];ev(S,'pass',p,'見送り');this.ready(S);return}
    if(S.phase==='bet'&&a.t==='bet'&&!S.bets[p]&&!S.out[p]){const b=a.b.map(x=>x|0),t=FD.sum(b);if(b.length!==4||b.some(x=>x<0)||t<1||t>S.chip[p])bad('賭ける数を確かめてください');S.bets[p]=b;S.chip[p]-=t;ev(S,'chip',p);this.ready(S);return}
    if(S.phase==='ask'&&a.t==='hit'&&S.who[S.at]===p){if(a.d){S.col[S.at].push(S.deck.pop());ev(S,'flip',p)}S.phase='go';return}
    bad()},
  ready(S){if(this.live(S).some(s=>!S.bets[s]))return;S.phase='go';S.at=-1;
    for(let c=0;c<4;c++){let m=0;S.bets.forEach((b,s)=>{if(b&&b[c]>m){m=b[c];S.who[c]=s}})}},
  step(S){
    if(S.phase==='go'){
      if(S.at<0&&S.col[0].length===1){S.col.forEach((c,i)=>c.push(S.deck.pop()));ev(S,'flip');return}
      S.at++;if(S.at>3){S.phase='bank';return}
      const c=S.col[S.at];if(S.who[S.at]<0)return this.step(S);
      if(mustDraw(c)){c.push(S.deck.pop());ev(S,'flip',S.who[S.at])}else if(canDraw(c))S.phase='ask';else return this.step(S);
      return}
    if(S.phase==='bank'){const b=S.bank;if(b.length===1){b.push(S.deck.pop());ev(S,'flip');return}
      if(b.length===2&&!two(b,9,1)&&!S.bs){S.bs=1;if(ks(b)<=5){b.push(S.deck.pop());ev(S,'flip');return}}
      S.bs=0;this.settle(S)}},
  settle(S){const b=S.bank,K=two(b,9,1),A=ara(b);
    const r=S.col.map(c=>{if(ara(c))return A?ks(c)>ks(b)?1:ks(c)<ks(b)?-1:0:month(c[0])===2?5:3;if(A)return -1;if(K)return -1;if(two(c,4,1))return 1;return Math.sign(ks(c)-ks(b))});
    const d=S.bets.map((q,s)=>{if(!q)return 0;let t=0,g=0;q.forEach((x,i)=>{t+=x;g+=r[i]<0?0:x*(1+r[i])});S.chip[s]+=g;return g-t});
    S.sum={r,d,names:S.col.map(c=>kname(c)),bank:kname(b,1)};S.phase='end';ev(S,'settle',-1,'',{d});
    S.chip.forEach((c,s)=>{if(c<1)S.out[s]=true});if(!this.live(S).length)this.quit(S)},
  quit(S){FD.finish(S,S.chip.map(c=>c-S.o.buy),false,s=>(S.chip[s]>=S.o.buy?'+':'')+(S.chip[s]-S.o.buy))},
  leave(S,p){S.out[p]=true;if(S.phase==='bet')this.live(S).length?this.ready(S):0},
  next(S){if(S.phase==='end'&&!S.over)this.deal(S)},
  view(S){const V=clone(S);V.deck=0;V.rs=0;if(S.phase!=='bank'&&S.phase!=='end')V.bank=S.bank.map(()=>null);return V},
  cpu(V,p,r){if(V.phase==='bet'){const b=[0,0,0,0],u=Math.max(1,Math.min(V.chip[p],Math.ceil(V.o.buy/20)*(1+(r()*3|0)))),o=V.col.map((c,i)=>[r()*4+[0,1,2,3,3,2,2,3,4,3][kv(c[0])]*.6,i]).sort((x,y)=>y[0]-x[0]);b[o[0][1]]=u;return{t:'bet',b}}
    const s=ks(V.col[V.at]);return{t:'hit',d:s<=4||(s===5&&r()<.6)}}
});
})();
