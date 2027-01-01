/* たこ焼き・99・競馬・ゴルフ・ホイスト・オー・ヘル・ぶたのしっぽ */
(function(){
'use strict';
const FD=globalThis.FD,{ev,bad,take,rnd,shuffle,range,suit,rank,clone,sum}=FD;
const LEN={k:'len',l:'回数',c:[[1,'1回'],[3,'3回'],[5,'5回']],d:3},hi=c=>rank(c)===1?14:rank(c);
const next=function(S){if(S.phase==='end'&&!S.over)this.deal(S)};
const srt=h=>h.sort((a,b)=>[3,2,0,1].indexOf(suit(a))-[3,2,0,1].indexOf(suit(b))||hi(b)-hi(a));

/* ================= たこ焼き ================= 裏向きの10枚を、A〜10の場所に返していく */
/* どの場所にも使える札：ジョーカーと、設定によってはJ */
const wl=(S,c)=>c>=52||!!S.o.jw&&rank(c)===11;
FD.reg({
  id:'tako',cat:'trump',name:'たこ焼き',min:2,max:4,n:3,sub:'2〜4人',
  opts:[{k:'jk',l:'ジョーカー',c:[[0,'なし'],[1,'1枚'],[2,'2枚']],d:2},Object.assign({},LEN,{d:1,c:LEN.c.concat([[-10,'勝ち抜け'],[-5,'短い勝ち抜け']])}),{k:'jw',l:'Jも好きな場所に使える',b:1,d:false}],
  all:S=>[S.bd,S.deck,S.dis,S.cur==null?[]:[S.cur]],
  /* m＝それぞれの場所の数。勝ち抜け（len −10 は10か所から、−5 は5か所から）では、全部返した人の場所が1つずつ減る */
  init(S){S.first=rnd(S)*S.n|0;S.m=Array(S.n).fill(S.o.len<0?-S.o.len:10);this.deal(S)},
  deal(S){S.round++;S.m=S.m||Array(S.n).fill(10);const d=shuffle(S,range(52+S.o.jk));S.bd=S.m.map(k=>d.splice(0,k));S.u=S.m.map(k=>Array(k).fill(false));S.deck=d;S.dis=[];S.cur=null;S.at=-1;S.run=0;S.sum=null;S.turn=S.first;S.first=(S.first+1)%S.n;S.phase='draw';ev(S,'deal')},
  actors(S){return S.phase==='draw'||S.phase==='joker'?[S.turn]:[]},
  auto(S){return S.phase==='flip'?850:S.phase==='miss'?1150:0},
  /* 山札のどの札でも、もう誰も返せない（要る札が全部、裏に埋まっている） */
  dead(S){const A=S.deck.concat(S.dis),h=new Set(A.map(c=>wl(S,c)?0:rank(c)));return!h.has(0)&&S.u.every(u=>u.every((x,i)=>x||!h.has(i+1)))},
  look(S){const c=S.cur,p=S.turn;if(wl(S,c)){S.phase='joker';return}const r=rank(c);S.phase=r<=S.u[p].length&&!S.u[p][r-1]?'flip':'miss'},
  put(S,i){const p=S.turn,o=S.bd[p][i];S.bd[p][i]=S.cur;S.u[p][i]=true;S.at=i;S.cur=o;S.run++;ev(S,'put',p,S.run>2?S.run+'連続！':'');if(S.u[p].every(x=>x)){S.dis.push(S.cur);S.cur=null;this.end(S,p);return}this.look(S)},
  act(S,p,a){if(p!==S.turn)bad();
    if(S.phase==='draw'&&a.t==='draw'){if(!S.deck.length){S.deck=shuffle(S,S.dis);S.dis=[];ev(S,'say',-1,'山札を切りなおし')}S.cur=S.deck.pop();S.run=0;S.at=-1;ev(S,'draw',p);this.look(S);return}
    if(S.phase==='joker'&&a.t==='put'){if(!(a.i>=0&&a.i<S.u[p].length)||S.u[p][a.i])bad('裏の札を選んでください');this.put(S,a.i);return}bad()},
  step(S){if(S.phase==='flip'){this.put(S,rank(S.cur)-1);return}if(S.phase==='miss'){S.dis.push(S.cur);S.cur=null;S.turn=(S.turn+1)%S.n;S.at=-1;S.run=0;S.phase='draw';if(this.dead(S))this.end(S,-1)}},
  end(S,w){const k=S.u.map(u=>u.filter(x=>x).length);if(S.o.len<0){if(w>=0){S.m[w]--;S.tot[w]++}S.sum={w,k,m:S.m.slice()};S.phase='end';ev(S,'win',w,w>=0?'全部焼けた！':'もう誰も返せません');if(w>=0&&!S.m[w])FD.finish(S,S.tot,false,q=>S.m[q]?`あと${S.m[q]}か所`:'全部なくした');return}if(w<0){const m=Math.max(...k);w=k.filter(x=>x===m).length===1?k.indexOf(m):-1}k.forEach((x,q)=>S.tot[q]+=x);S.sum={w,k};S.phase='end';ev(S,'win',w,S.sum.k[w]===10?'全部焼けた！':'もう誰も返せません');if(S.round>=S.o.len)FD.finish(S,S.tot)},next,
  view(S){const V=clone(S);V.rs=0;V.deck=S.deck.length;V.bd=S.bd.map((g,q)=>g.map((c,i)=>S.u[q][i]||S.phase==='end'?c:null));V.dis=S.dis.slice(-1);V.seen=S.dis.slice();return V},
  cpu(V,p,r){if(V.phase==='draw')return{t:'draw'};/* もう見えている数字が多い所ほど、あとで引きにくいのでジョーカーを使う */
    const vis=V.seen.concat(V.bd.flat().filter(c=>c!=null&&c<52)),L=range(V.u[p].length).filter(i=>!V.u[p][i]).map(i=>[vis.filter(c=>rank(c)===i+1).length+r()*.5,i]).sort((a,b)=>b[0]-a[0]);return{t:'put',i:L[0][1]}}
});

/* ================= 99 ================= 合計が99を超えたら負け */
/* 1枚の出し方の一覧。x:足す数、top:99にする */
const nv=(c,o)=>{const r=rank(c);if(r===1)return[{v:1,x:1},{v:11,x:11}];if(r===11)return[{x:0}];if(r===12)return[{x:10}];if(r===13)return[{top:1}];if(o.r==='a'){if(r===4)return[{x:0}];if(r===9)return[{top:1}];if(r===10)return[{x:-10}]}return[{x:r}]};
const nt=(t,m)=>m.top?99:Math.max(0,t+m.x);
const nOk=(S,c)=>nv(c,S.o).filter(m=>nt(S.t,m)<=99);
FD.nn={v:nv,t:nt,ok:nOk};
FD.reg({
  id:'n99',cat:'trump',name:'99',min:2,max:6,n:4,sub:'2〜6人',lv:true,
  opts:[{k:'r',l:'特別な札',c:[['b','絵札とAだけ'],['a','4・9・10も']],d:'a'},{k:'life',l:'ライフ',c:[[1,'1つ'],[2,'2つ'],[3,'3つ'],[5,'5つ']],d:2}],
  all:S=>[S.hand,S.deck,S.pile],
  init(S){S.life=Array(S.n).fill(S.o.life);S.ko=[];S.turn=rnd(S)*S.n|0;this.deal(S)},
  deal(S){S.round++;const d=shuffle(S,range(52));S.hand=range(S.n,q=>S.life[q]?d.splice(0,3):[]);S.deck=d;S.pile=[];S.t=0;S.last='';S.phase='play';ev(S,'deal');this.chk(S)},
  chk(S){if(!S.hand[S.turn].some(c=>nOk(S,c).length))S.phase='bust'},
  actors(S){return S.phase==='play'?[S.turn]:[]},auto(S){return S.phase==='bust'?1900:0},
  go(S){do S.turn=(S.turn+1)%S.n;while(!S.life[S.turn])},
  act(S,p,a){if(S.phase!=='play'||p!==S.turn||a.t!=='play'||!S.hand[p].includes(a.c))bad();const L=nOk(S,a.c),m=L.length===1?L[0]:L.find(x=>x.v===a.v);if(!L.length)bad('99を超えてしまいます');if(!m)bad('1か11かを選んでください');
    take(S.hand[p],a.c);S.pile.push(a.c);S.t=nt(S.t,m);S.last=m.top?'＝99':m.x>0?'＋'+m.x:m.x<0?'−'+-m.x:'そのまま';ev(S,'play',p,S.last);
    if(!S.deck.length){const t=S.pile.pop();S.deck=shuffle(S,S.pile);S.pile=[t]}S.hand[p].push(S.deck.pop());this.go(S);this.chk(S)},
  step(S){if(S.phase!=='bust')return;const p=S.turn;S.life[p]--;if(!S.life[p])S.ko.push(p);ev(S,'doubt',p,S.life[p]?'アウト！':'脱落！');const L=range(S.n).filter(q=>S.life[q]);
    if(L.length===1){S.phase='end';ev(S,'win',L[0]);const k=S.ko;FD.finish(S,range(S.n,q=>S.life[q]?99:k.indexOf(q)),false,q=>S.life[q]?`ライフ${S.life[q]}つ`:k.length-k.indexOf(q)+1+'位');return}
    if(!S.life[p])this.go(S);this.deal(S)},next(){},
  view(S,p){const V=clone(S);V.rs=0;V.deck=S.deck.length;V.hand=S.hand.map((h,q)=>q===p||S.phase==='bust'&&q===S.turn?h:h.length);V.pile=S.pile.slice(-3);return V},
  cpu(V,p,r,lv){const h=V.hand[p],sp=c=>nv(c,V.o).some(m=>m.top||m.x<=0),M=h.flatMap(c=>nOk(V,c).map(m=>({c,m})));let b=null,bs=-1e9;
    M.forEach(({c,m})=>{const t=nt(V.t,m),left=h.filter(x=>x!==c),sf=left.filter(x=>nv(x,V.o).some(k=>nt(t,k)<=99&&(k.top||k.x<=0))).length,fit=left.filter(x=>nv(x,V.o).some(k=>nt(t,k)<=99)).length;
      let g=-(sp(c)?(m.x===-10&&V.t<80?9:7):0)+fit*1.5+sf*(t>=80?3:1);if(!sp(c)&&!m.top)g+=t<=88?m.x*.12:t>=95?2.5:0;if(m.top&&V.t<60)g-=2;if(m.v===1&&V.t<85)g-=2;if(t===99&&!sf)g-=5;g+=r()*[12,1.2,.3][lv];if(g>bs){bs=g;b={t:'play',c}
;if(m.v)b.v=m.v}});return b}
});

/* ================= 競馬 ================= 4枚のAが走る。めくった札のマークの馬が1つ進む */
const GOAL=7,PERM=[];range(4).forEach(a=>range(4).forEach(b=>range(4).forEach(c=>{if(a!==b&&b!==c&&a!==c)PERM.push([a,b,c])})));
const BUY=[{k:'buy',l:'持ちこみ',c:[[50,'50'],[100,'100'],[300,'300'],[500,'500']],d:100},{k:'stake',l:'カシスを賭ける',b:1,d:true}];
const quit=S=>FD.finish(S,S.chip.map(c=>c-S.o.buy),false,s=>(S.chip[s]>=S.o.buy?'+':'')+(S.chip[s]-S.o.buy));
/* 山札 d（マークの並び）と関門の札 tr で、3着までの順を出す */
function race(d,tr){const pos=[0,0,0,0],fin=[];let op=0;for(let i=0;fin.length<3;i++){const s=d[i%d.length];if(pos[s]>=GOAL)continue;if(++pos[s]>=GOAL)fin.push(s);while(op<GOAL-1&&pos.every(x=>x>op)){const t=tr[op++];if(pos[t]<GOAL&&pos[t]>0)pos[t]--}if(i>400)break}return fin}
/* 倍率：同じ配り方で何度も走らせて、当たる割合から決める（1割は胴元の取り分） */
function odds(rest,R){const N=7000,ct={},d=rest.slice();for(let k=0;k<N;k++){for(let i=d.length-1;i>0;i--){const j=rnd(R)*(i+1)|0,x=d[i];d[i]=d[j];d[j]=x}const f=race(d.slice(GOAL-1),d);const key=f.join('');ct[key]=(ct[key]||0)+1}
  const p=f=>{let n=0;PERM.forEach(x=>{if(f(x))n+=ct[x.join('')]||0});return Math.min(300,Math.max(1.1,Math.floor(9*N/Math.max(8,n))/10))};
  const o={1:{},2:{},3:{}};range(4).forEach(a=>{o[1][a]=p(x=>x[0]===a);for(let b=a+1;b<4;b++)o[2][a+''+b]=p(x=>x[0]===a&&x[1]===b||x[0]===b&&x[1]===a)});PERM.forEach(x=>o[3][x.join('')]=p(y=>y.join('')===x.join('')));return o}
const KN=['','単勝','馬連','3連単'],kk=b=>(b.k===2?b.p.slice().sort():b.p).join('');
FD.keiba={GOAL,KN,kk,race};
FD.reg({
  id:'keiba',cat:'trump',name:'競馬',min:1,max:4,n:1,sub:'1〜4人',cash:true,opts:BUY,
  all:S=>[S.gone,S.tr,S.deck,S.used,range(4,i=>i*13)],
  init(S){S.chip=Array(S.n).fill(S.o.buy);S.out=Array(S.n).fill(false);S.log=[];this.deal(S)},
  deal(S){S.round++;const d=shuffle(S,range(52).filter(c=>rank(c)!==1));while(range(4).some(s=>d.slice(0,8).filter(c=>suit(c)===s).length>4))shuffle(S,d);S.gone=d.splice(0,8).sort((a,b)=>a-b);S.odds=odds(d.map(suit),{rs:rnd(S)*2**31|0});S.tr=d.splice(0,GOAL-1);S.deck=d;S.used=[];S.pos=[0,0,0,0];S.op=0;S.fin=[];S.now=null;S.bk=-1;S.bets=Array(S.n).fill(null);S.sum=null;S.phase='bet';ev(S,'deal')},
  live:S=>range(S.n).filter(s=>!S.out[s]),
  actors(S){return S.phase==='bet'?this.live(S).filter(s=>!S.bets[s]):[]},
  auto(S){return S.phase==='run'?S.now==null?900:S.fin.length?540:650:S.phase==='back'?1250:S.phase==='goal'?1500:0},
  def:S=>S.phase==='bet'?{t:'skip'}:null,
  act(S,p,a){if(S.phase!=='bet'||S.bets[p]||S.out[p])bad();
    if(a.t==='skip'){S.bets[p]=[];ev(S,'pass',p,'見送り')}
    else if(a.t==='bet'){const B=(a.b||[]).map(b=>({k:b.k|0,p:(b.p||[]).map(x=>x|0),x:b.x|0})),t=sum(B.map(b=>b.x));if(!B.length||B.length>12||B.some(b=>!(b.k>=1&&b.k<=3)||b.p.length!==b.k||new Set(b.p).size!==b.k||b.p.some(x=>x<0||x>3)||b.x<1)||t>S.chip[p])bad('賭ける数を確かめてください');S.bets[p]=B;S.chip[p]-=t;ev(S,'chip',p)}else bad();this.ready(S)},
  ready(S){if(this.live(S).every(s=>S.bets[s])){S.need=Math.max(1,...S.bets.map(b=>b?Math.max(0,...b.map(x=>x.k)):0));S.phase='run'}},
  step(S){
    if(S.phase==='goal'){this.settle(S);return}
    if(S.phase==='back'){const t=suit(S.tr[S.op]);S.op++;S.bk=-1;S.phase='run';this.gate(S);return}
    if(S.phase!=='run')return;let c;do{if(!S.deck.length){S.deck=shuffle(S,S.used);S.used=[]}c=S.deck.pop();S.used.push(c)}while(S.pos[suit(c)]>=GOAL);
    const s=suit(c);S.now=c;S.pos[s]++;const g=S.pos[s]>=GOAL;ev(S,g?'yaku':'flip',-1);if(g){S.fin.push(s);if(S.fin.length>=S.need){S.phase='goal';return}}this.gate(S)},
  /* 全部の馬が関門を過ぎたら、関門の札をめくる。そのマークの馬は1つ下がる */
  gate(S){if(S.op<GOAL-1&&S.pos.every(x=>x>S.op)){const t=suit(S.tr[S.op]);S.bk=S.pos[t]<GOAL&&S.pos[t]>0?t:-1;if(S.bk>=0)S.pos[t]--;S.phase='back';ev(S,'cut',-1)}},
  settle(S){const f=S.fin,hit=b=>b.k===1?f[0]===b.p[0]:b.k===2?f.length>1&&kk(b)===f.slice(0,2).sort().join(''):f.length>2&&kk(b)===f.join('');
    const d=S.bets.map((B,s)=>{if(!B)return 0;let g=0;B.forEach(b=>{b.w=hit(b)?Math.floor(b.x*S.odds[b.k][kk(b)]+1e-6):0;g+=b.w});S.chip[s]+=g;return g-sum(B.map(b=>b.x))});
    S.log=S.log.concat(f[0]).slice(-20);S.sum={d,f:f.slice()};S.phase='end';ev(S,'settle',-1,'',{d});S.chip.forEach((c,s)=>{if(c<1)S.out[s]=true});if(!this.live(S).length)quit(S)},
  quit,leave(S,p){S.out[p]=true;if(S.phase==='bet'&&this.live(S).length)this.ready(S)},next,
  view(S){const V=clone(S);V.rs=0;V.deck=S.deck.length;V.used=S.used.length;V.tr=S.tr.map((c,i)=>i<S.op||S.phase==='back'&&i===S.op?c:null);return V},
  cpu(V,p,r){const k=1+(r()*3|0),L=Object.entries(V.odds[k]),W=L.map(([,o])=>1/o);let x=r()*sum(W),i=0;while(i<L.length-1&&(x-=W[i])>0)i++;const u=Math.max(1,Math.min(V.chip[p],Math.ceil(V.o.buy/20)*(k>1?1:1+(r()*3|0))));return{t:'bet',b:[{k,p:[...L[i][0]].map(Number),x:u}]}}
});

/* ================= オール ================= 2枚の間の数字を引けば勝ち。場にたまった分だけ賭けられる */
const btw=h=>{const a=h.map(rank).sort((x,y)=>x-y);return{lo:a[0],hi:a[1],k:a[1]-a[0]-1,pair:a[0]===a[1]}};
const aHit=(h,c)=>{const b=btw(h),r=rank(c);return b.pair?r===b.lo:r>b.lo&&r<b.hi};
const aMul=(h,o)=>{const b=btw(h);return o.x10&&(b.pair||b.k===1)?10:1};
const aOk=(h,o)=>{const b=btw(h);return b.k>0||b.pair&&o.x10};
FD.oru={btw,hit:aHit,mul:aMul,ok:aOk};
FD.reg({
  id:'ooru',cat:'trump',name:'オール',min:2,max:6,n:4,sub:'2〜6人',cash:true,lv:true,
  opts:[BUY[0],{k:'an',l:'参加料',c:[[1,'1'],[2,'2'],[5,'5'],[10,'10']],d:2},{k:'len',l:'回数',c:[[3,'3回'],[5,'5回'],[10,'10回']],d:5},{k:'x10',l:'間が1つ・同じ数字2枚は10倍',b:1,d:true},BUY[1]],
  all:S=>[S.hand,S.deck,S.dis,S.dr==null?[]:[S.dr]],
  init(S){S.chip=Array(S.n).fill(S.o.buy);S.out=Array(S.n).fill(false);S.pot=0;S.dl=rnd(S)*S.n|0;this.deal(S)},
  live:S=>range(S.n).filter(q=>!S.out[q]),
  /* 参加料。足りない人は、あるだけ出す */
  ante(S){this.live(S).forEach(q=>{const x=Math.min(S.o.an,S.chip[q]);S.chip[q]-=x;S.pot+=x});ev(S,'chip',-1)},
  deal(S){S.round++;S.c0=S.chip.slice();do S.dl=(S.dl+1)%S.n;while(S.out[S.dl]);const d=shuffle(S,range(52));S.hand=range(S.n,q=>S.out[q]?[]:[d.pop(),d.pop()].sort((a,b)=>rank(a)-rank(b)));S.deck=d;S.dis=[];S.sh=Array(S.n).fill(false);S.did=Array(S.n).fill('');S.bets=Array(S.n).fill(null);S.dr=null;S.sum=null;S.left=this.live(S).length;S.turn=S.dl;S.phase='play';ev(S,'deal');this.ante(S);this.go(S)},
  go(S){if(!S.left){this.end(S);return}do S.turn=(S.turn+1)%S.n;while(S.out[S.turn]||S.did[S.turn]);S.phase='play'},
  actors(S){return S.phase==='play'?[S.turn]:[]},auto(S){return S.phase==='show'?S.dr==null?1000:2100:0},def:()=>({t:'fold'}),
  act(S,p,a){if(S.phase!=='play'||p!==S.turn)bad();
    if(a.t==='fold'){S.did[p]='降り';S.left--;ev(S,'pass',p,'降りる');this.go(S);return}
    if(a.t!=='bet')bad();const x=a.x|0;if(!aOk(S.hand[p],S.o))bad('間の数字がありません');if(x<1||x>Math.min(S.pot,S.chip[p]))bad('賭ける数を確かめてください');
    S.chip[p]-=x;S.bets[p]=[x];S.x=x;S.al=x===S.pot;S.sh[p]=true;S.did[p]='勝負';S.dr=null;S.w=0;S.phase='show';ev(S,'chip',p);ev(S,S.al?'rev':'say',p,S.al?'オール！':x+'で勝負')},
  step(S){if(S.phase!=='show')return;const p=S.turn;if(S.dr==null){S.dr=S.deck.pop();S.hitn=aHit(S.hand[p],S.dr);S.w=S.hitn?Math.min(S.pot,S.x*aMul(S.hand[p],S.o)):-S.x;ev(S,S.hitn?'yaku':'flip',p,S.hitn?'当たり！':'はずれ');return}
    if(S.hitn){S.chip[p]+=S.x+S.w;S.pot-=S.w}else S.pot+=S.x;S.did[p]=(S.w>0?'＋':'−')+Math.abs(S.w);S.bets[p]=null;S.dis.push(S.dr);S.dr=null;S.left--;ev(S,'settle',p);if(S.pot<1&&S.left){ev(S,'say',-1,'場が空になったので、参加料を出しなおします');this.ante(S)}this.go(S)},
  end(S){S.chip.forEach((c,q)=>{if(c<1)S.out[q]=true});const L=this.live(S),fin=S.round>=S.o.len||L.length<2;S.sh=S.sh.map(()=>true);
    if(fin&&S.pot>0){const A=L.length?L:range(S.n),k=Math.floor(S.pot/A.length);A.forEach((q,i)=>S.chip[q]+=k+(i<S.pot%A.length?1:0));S.spl=k;S.pot=0}
    S.sum={d:S.chip.map((c,q)=>c-S.c0[q]),fin};S.phase='end';ev(S,'settle',-1,'',{d:S.sum.d});if(fin)quit(S)},
  quit,leave(S,p){S.out[p]=true;if(S.phase==='end')return;if(!S.did[p]){S.did[p]='降り';S.left--;if(S.phase==='play'&&S.turn===p)this.go(S)}},next,
  view(S,p){const V=clone(S);V.rs=0;V.deck=S.deck.length;V.hand=S.hand.map((h,q)=>q===p||S.sh[q]?h:h.map(()=>null));return V},
  cpu(V,p,r,lv){const h=V.hand[p],b=btw(h),mx=Math.min(V.pot,V.chip[p]);if(!aOk(h,V.o)||mx<1)return{t:'fold'};const seen=h.concat(V.dis,V.hand.flatMap((x,q)=>q!==p&&V.sh[q]?x:[])),un=range(52).filter(c=>!seen.includes(c)),q=un.filter(c=>aHit(h,c)).length/un.length,m=aMul(h,V.o);
    if(m>1)return r()<[.5,.3,.12][lv]?{t:'bet',x:Math.max(1,Math.min(mx,Math.ceil(V.pot/10)))}:{t:'fold'};
    const e=2*q-1+(lv?0:(r()-.35)*.5);if(e<=(lv>1?.02:-.06))return{t:'fold'};const x=lv>1?V.chip[p]*e*.9:V.chip[p]*(.06+Math.max(0,e)*.55)*(.7+r()*.6);return{t:'bet',x:Math.max(1,Math.min(mx,Math.round(x)))}}
});

/* ================= ゴルフ ================= 6枚の合計を小さくする */
const gv=c=>{const r=rank(c);return r===13?0:r===2?-2:r>10?10:r};
/* 縦に同じ数字がそろうと0点（2だけは、そろってもマイナスのまま） */
const gs=g=>sum(range(3,j=>rank(g[j])===rank(g[j+3])&&rank(g[j])!==2?0:gv(g[j])+gv(g[j+3])));
const EU=5.2,ge=(g,u)=>sum(range(3,j=>{const a=u[j]?g[j]:null,b=u[j+3]?g[j+3]:null;if(a!=null&&b!=null)return rank(a)===rank(b)&&rank(a)!==2?0:gv(a)+gv(b);if(a==null&&b==null)return EU*2;const k=a!=null?a:b;return gv(k)+EU-(gv(k)>0?(gv(k)+EU)*.09:0)}));
FD.golf={v:gv,s:gs,e:(g,u)=>sum(range(3,j=>{const a=u[j]?g[j]:null,b=u[j+3]?g[j+3]:null;return a!=null&&b!=null&&rank(a)===rank(b)&&rank(a)!==2?0:(a!=null?gv(a):0)+(b!=null?gv(b):0)}))};
FD.reg({
  id:'golf',cat:'trump',name:'ゴルフ',min:2,max:4,n:3,sub:'2〜4人',lv:true,
  opts:[{k:'len',l:'長さ',c:[[1,'1ホール'],[3,'3ホール'],[9,'9ホール']],d:3}],
  all:S=>[S.bd,S.deck,S.dis,S.cur==null?[]:[S.cur]],
  init(S){S.first=rnd(S)*S.n|0;this.deal(S)},
  deal(S){S.round++;const d=shuffle(S,range(52));S.bd=range(S.n,()=>d.splice(0,6));S.u=range(S.n,()=>{const a=rnd(S)*3|0,b=3+(a+1+(rnd(S)*2|0))%3;return range(6,i=>i===a||i===b)});S.dis=[d.pop()];S.deck=d;S.cur=null;S.fr='';S.last=-1;S.at=null;S.sum=null;S.turn=S.first;S.first=(S.first+1)%S.n;S.phase='draw';ev(S,'deal')},
  actors(S){return S.phase==='draw'||S.phase==='put'?[S.turn]:[]},auto(){return 0},step(){},
  act(S,p,a){if(p!==S.turn)bad();
    if(S.phase==='draw'&&a.t==='deck'){if(!S.deck.length){const t=S.dis.pop();S.deck=shuffle(S,S.dis);S.dis=[t]}S.cur=S.deck.pop();S.fr='deck';S.phase='put';ev(S,'draw',p);return}
    if(S.phase==='draw'&&a.t==='dis'){S.cur=S.dis.pop();S.fr='dis';S.phase='put';ev(S,'get',p);return}
    if(S.phase==='put'&&a.t==='swap'){if(!(a.i>=0&&a.i<6))bad();S.dis.push(S.bd[p][a.i]);S.bd[p][a.i]=S.cur;S.u[p][a.i]=true;S.cur=null;S.at=[p,a.i];ev(S,'put',p);this.nx(S);return}
    if(S.phase==='put'&&a.t==='toss'){if(S.fr!=='deck')bad('捨て札から取ったときは、必ず入れ替えます');S.dis.push(S.cur);S.cur=null;S.at=null;ev(S,'play',p,'捨てる');this.nx(S);return}bad()},
  nx(S){const p=S.turn;if(S.last<0&&S.u[p].every(x=>x)){S.last=p;ev(S,'rev',p,'全部オープン！')}S.turn=(p+1)%S.n;S.phase='draw';if(S.turn===S.last)this.end(S)},
  end(S){const d=S.bd.map(gs);d.forEach((x,q)=>S.tot[q]+=x);S.sum={d,was:S.u.map(u=>u.slice())};S.u=S.u.map(()=>Array(6).fill(true));S.phase='end';const m=Math.min(...d);ev(S,'win',d.filter(x=>x===m).length===1?d.indexOf(m):-1);if(S.round>=S.o.len)FD.finish(S,S.tot,true)},next,
  view(S,p){const V=clone(S);V.rs=0;V.deck=S.deck.length;V.bd=S.bd.map((g,q)=>g.map((c,i)=>S.u[q][i]?c:null));V.dis=S.dis.slice(-2);if(p!==S.turn&&S.fr==='deck'&&S.cur!=null)V.cur=-1;return V},
  cpu(V,p,r,lv){const g=V.bd[p],u=V.u[p],now=ge(g,u),nz=[5,.6,.15][lv],best=c=>{let b=null,bs=-1e9;range(6).forEach(i=>{const G=g.slice(),U=u.slice();G[i]=c;U[i]=true;let v=now-ge(G,U);const all=U.every(x=>x);
        if(lv&&V.last<0&&all){const mine=gs(G),oth=Math.min(...range(V.n).filter(q=>q!==p).map(q=>ge(V.bd[q],V.u[q])));v+=mine<=oth-2.5?4:mine<=oth?0:-6}else if(!u[i]&&V.last<0)v+=.45;v+=(r()-.5)*nz;if(v>bs){bs=v;b=i}});return[bs,b]};
    if(V.phase==='draw'){const[x]=best(V.dis[V.dis.length-1]);return{t:x>(V.last>=0?1.6:2.4)?'dis':'deck'}}
    const[x,i]=best(V.cur);if(V.fr==='dis')return{t:'swap',i};return x>0?{t:'swap',i}:{t:'toss'}}
});

/* ================= 札の取り合い（ホイストとオー・ヘルの共通部分） ================= */
const tw=(T,su)=>T.reduce((b,x)=>suit(x.c)===su?(suit(b.c)!==su||hi(x.c)>hi(b.c)?x:b):suit(x.c)===suit(b.c)&&hi(x.c)>hi(b.c)?x:b);
/* brk===false：切り札がまだ出ていないので、切り札からは始められない（スペード） */
const tl=(S,p)=>{const h=S.hand[p];if(!S.trick.length){if(S.brk!==false)return h;const o=h.filter(c=>suit(c)!==S.su);return o.length?o:h}const f=h.filter(c=>suit(c)===suit(S.trick[0].c));return f.length?f:h};
FD.trk={win:tw,legal:tl,hi};/* 打ち方は下で足す */
/* want：1 取りたい、-1 取りたくない。pal：味方の席 */
function tp(V,p,r,nz,want,pal){const L=tl(V,p);if(L.length<2)return L[0];const T=V.trick,h=V.hand[p],su=V.su,gone=V.used.concat(T.map(x=>x.c)),out=s=>range(13).map(i=>s*13+i).filter(c=>!gone.includes(c)&&!h.includes(c)),up=c=>out(suit(c)).filter(x=>hi(x)>hi(c)).length,tr=out(su).length;let b=null,bs=-1e9;
  const cw=T.length?tw(T,su):null,last=T.length===V.n-1;
  L.forEach(c=>{const s=suit(c),v=hi(c),t=s===su,n=h.filter(x=>suit(x)===s).length;let g;
    if(want>0){
      if(!T.length){const boss=!up(c);g=boss?(t?6+(tr?2:-3):tr&&V.used.length>24?5:7)+v*.05:(t?-1:0)+n*.7-v*.12;if(t&&!boss&&n>=5&&tr>2)g+=2.5}
      else{const w=tw(T.concat({s:p,c}),su).s===p,ally=cw.s===pal,safe=ally&&(last||!up(cw.c)&&(suit(cw.c)===su||!tr));
        if(w&&ally&&safe)g=-6-v*.3-(t?5:0);else if(w&&ally)g=(t&&s!==suit(T[0].c)?-1:1)-v*.1-(up(c)?1:0);else if(w)g=last?9-v*.25-(t?1.5:0):(up(c)?t&&s!==suit(T[0].c)?6:2.2:8)-v*.05-(t?1:0);else g=-v*.35-(t?6:0)}}
    else{if(!T.length)g=up(c)*1.1-v*.3-(t?2:0)-(up(c)?0:5);else{const w=tw(T.concat({s:p,c}),su).s===p;g=w?(last?-7:-4-(up(c)?0:3))-v*.1:4+v*.4+(t?3:0)}}
    g+=r()*nz;if(g>bs){bs=g;b=c}});return b}
/* 見えない札を配りなおす。出せなかったマークは配らない */
function dl(V,p,R){const S=clone(V);S.ev=[];const seen=new Set(V.hand[p].concat(V.used,V.trick.map(x=>x.c),V.tc==null?[]:[V.tc])),un=range(52).filter(c=>!seen.has(c)),hold=V.own>=0&&V.tc!=null&&!V.used.includes(V.tc)&&!V.trick.some(x=>x.c===V.tc);
  for(let k=0;k<8;k++){const u=shuffle({rs:R()*2**31|0},un.slice()),need=V.hand.map((h,q)=>q===p?0:h),H=range(V.n,()=>[]);let ok=true;if(hold&&V.own!==p)H[V.own].push(V.tc);
    for(let i=0;i<u.length;i++){const c=u[i];let o=range(V.n).filter(q=>H[q].length<need[q]);if(!o.length)break;const f=o.filter(q=>!V.vd[q][suit(c)]);if(f.length)o=f;else ok=false;H[o[R()*o.length|0]].push(c)}
    S.hand=H.map((h,q)=>q===p?V.hand[p].slice():h);if(ok)break}return S}
/* c0 から最後まで打つ。got を返す */
function pl(S,p,c0,R,want,pal){let q=p,c=c0;for(let i=0;i<60;i++){if(c==null)c=tp(S,q,R,1.2,want(S,q),pal(q));take(S.hand[q],c);if(S.trick.length&&suit(c)!==suit(S.trick[0].c))S.vd[q][suit(S.trick[0].c)]=1;if(S.brk===false&&suit(c)===S.su)S.brk=true;S.trick.push({s:q,c});if(S.trick.length===S.n){const w=tw(S.trick,S.su).s;S.got[w]++;S.used.push(...S.trick.map(x=>x.c));S.trick=[];q=w}else q=(q+1)%S.n;if(!S.hand[q].length)break;c=null}return S.got}
Object.assign(FD.trk,{pick:tp,deal:dl,play:pl,srt});
const trickBase={
  actors(S){return S.phase==='play'||S.phase==='bid'?[S.turn]:[]},auto(S){return S.phase==='trick'?1250:0},
  play(S,p,a){if(!S.hand[p].includes(a.c))bad();if(!tl(S,p).includes(a.c))bad('最初と同じマークを出してください');take(S.hand[p],a.c);if(S.trick.length&&suit(a.c)!==suit(S.trick[0].c))S.vd[p][suit(S.trick[0].c)]=1;S.trick.push({s:p,c:a.c});ev(S,'play',p,S.trick.length>1&&suit(a.c)===S.su&&suit(S.trick[0].c)!==S.su?'切り札！':'');if(S.trick.length===S.n){S.win=tw(S.trick,S.su).s;S.phase='trick'}else S.turn=(p+1)%S.n},
  step(S){if(S.phase!=='trick')return;const w=S.win;S.got[w]++;S.used.push(...S.trick.map(x=>x.c));S.trick=[];S.turn=w;ev(S,'take',w);S.phase='play';if(!S.hand[w].length)this.end(S)},next,
  view(S,p){const V=clone(S);V.rs=0;V.deck=(S.deck||[]).length;V.hand=S.hand.map((h,q)=>q===p||S.phase==='end'?h:h.length);return V}
};
FD.trk.base=trickBase;
/* ---- ホイスト ---- */
FD.reg(Object.assign({},trickBase,{
  id:'whist',cat:'trump',name:'ホイスト',min:4,max:4,n:4,sub:'4人',lv:true,
  opts:[{k:'goal',l:'終わり',c:[[0,'1回だけ'],[5,'5点先取'],[9,'9点先取']],d:5}],
  all:S=>[S.hand,S.trick.map(x=>x.c),S.used],
  init(S){S.dl=rnd(S)*4|0;this.deal(S)},
  deal(S){S.round++;S.dl=(S.dl+1)%4;const d=shuffle(S,range(52));S.tc=d[51];S.own=S.dl;S.hand=range(4,()=>[]);d.forEach((c,i)=>S.hand[(S.dl+1+i)%4].push(c));S.hand.forEach(srt);S.su=suit(S.tc);S.trick=[];S.used=[];S.got=[0,0,0,0];S.vd=range(4,()=>[0,0,0,0]);S.sum=null;S.win=-1;S.turn=(S.dl+1)%4;S.phase='play';ev(S,'deal')},
  act(S,p,a){if(S.phase!=='play'||p!==S.turn||a.t!=='play')bad();this.play(S,p,a)},
  end(S){const a=S.got[0]+S.got[2],w=a>6?0:1,x=(w?13-a:a)-6;[w,w+2].forEach(q=>S.tot[q]+=x);S.sum={w,x,a:[a,13-a]};S.phase='end';ev(S,'win',w);if(!S.o.goal||S.tot[w]>=S.o.goal)FD.finish(S,S.tot)},
  cpu(V,p,r,lv){const L=tl(V,p);if(L.length<2)return{t:'play',c:L[0]};const pal=q=>(q+2)%4;if(!lv)return{t:'play',c:tp(V,p,r,5,1,pal(p))};
    const g=tp(V,p,r,.2,1,pal(p)),N=lv>1?26:8;let b=null,bs=-1e9;L.forEach(c=>{let s=c===g?.3:0;for(let i=0;i<N;i++){const G=pl(dl(V,p,r),p,c,r,()=>1,pal);s+=(G[p]+G[pal(p)])/N}if(s>bs){bs=s;b=c}});return{t:'play',c:b}}
}));
/* ---- オー・ヘル ---- */
const wantH=(S,q)=>{const n=S.bid[q]-S.got[q];return n>0?1:-1};
FD.reg(Object.assign({},trickBase,{
  id:'ohhell',cat:'trump',name:'オー・ヘル',min:3,max:6,n:4,sub:'3〜6人',lv:true,
  opts:[{k:'mx',l:'長さ',c:[[3,'3枚まで（5回）'],[5,'5枚まで（9回）'],[7,'7枚まで（13回）']],d:5},{k:'hk',l:'最後の人は、合計がぴったりになる数を言えない',b:1,d:true}],
  all:S=>[S.hand,S.deck,S.trick.map(x=>x.c),S.used,[S.tc]],
  init(S){S.dl=rnd(S)*S.n|0;S.len=S.o.mx*2-1;this.deal(S)},
  deal(S){S.round++;S.k=S.round<=S.o.mx?S.round:S.o.mx*2-S.round;S.dl=(S.dl+1)%S.n;const d=shuffle(S,range(52));S.hand=range(S.n,()=>srt(d.splice(0,S.k)));S.tc=d.pop();S.own=-1;S.deck=d;S.su=suit(S.tc);S.bid=Array(S.n).fill(null);S.trick=[];S.used=[];S.got=Array(S.n).fill(0);S.vd=range(S.n,()=>[0,0,0,0]);S.sum=null;S.win=-1;S.turn=(S.dl+1)%S.n;S.phase='bid';ev(S,'deal')},
  /* 言えない数（最後の人だけ） */
  ng(S){return S.o.hk&&S.turn===S.dl?S.k-sum(S.bid.filter(x=>x!=null)):-1},
  act(S,p,a){if(p!==S.turn)bad();if(S.phase==='bid'&&a.t==='bid'){if(!(a.n>=0&&a.n<=S.k))bad();if(a.n===this.ng(S))bad('合計がぴったりになる数は言えません');S.bid[p]=a.n;ev(S,'bid',p,a.n+'組');if(S.bid.every(x=>x!=null)){S.turn=(S.dl+1)%S.n;S.phase='play'}else S.turn=(p+1)%S.n;return}
    if(S.phase!=='play'||a.t!=='play')bad();this.play(S,p,a)},
  end(S){const d=S.bid.map((b,q)=>b===S.got[q]?10+b:0);d.forEach((x,q)=>S.tot[q]+=x);S.sum={d};S.phase='end';ev(S,'win',-1);if(S.round>=S.len)FD.finish(S,S.tot)},
  cpu(V,p,r,lv){const h=V.hand[p],pal=()=>-1;
    if(V.phase==='bid'){const ng=this.ng(V);let m=0;const f=(V.n-1)/3;h.forEach(c=>{const v=hi(c),t=suit(c)===V.su,few=h.length<4;m+=t?Math.min(1,Math.max(0,.3+(v-6)*.085/f+(few?.18:0))):v===14?.78/Math.pow(f,.3):v===13?.52/f:v===12?.28/f:v===11&&few?.18/f:few&&v>8?.08:0});
      let b;if(lv<1)b=Math.round(m+(r()-.5)*1.8);else{const N=lv>1?40:16,C=[Math.floor(m)-1,Math.floor(m),Math.ceil(m),Math.ceil(m)+1].filter((x,i,a)=>x>=0&&x<=V.k&&x!==ng&&a.indexOf(x)===i);let bs=-1e9;C.forEach(n=>{let s=0;for(let i=0;i<N;i++){const S=dl(V,p,r);S.bid=V.bid.map((x,q)=>q===p?n:x==null?Math.round(V.k/V.n+r()*.6-.2):x);const G=pl(S,(V.dl+1)%V.n,null,r,wantH,pal);if(G[p]===n)s+=(10+n)/N}s-=Math.abs(n-m)*.4;if(s>bs){bs=s;b=n}})}
      b=Math.max(0,Math.min(V.k,b));if(b===ng)b=b>m&&b>0||b===V.k?b-1:b+1;return{t:'bid',n:b}}
    const L=tl(V,p);if(L.length<2)return{t:'play',c:L[0]};if(!lv)return{t:'play',c:tp(V,p,r,4,wantH(V,p),-1)};
    const g=tp(V,p,r,.2,wantH(V,p),-1),N=lv>1?36:12;let b=null,bs=-1e9;L.forEach(c=>{let s=c===g?.4:0;for(let i=0;i<N;i++){const G=pl(dl(V,p,r),p,c,r,wantH,pal);if(G[p]===V.bid[p])s+=10/N;G.forEach((x,q)=>{if(q!==p&&x===V.bid[q])s-=1.2/N})}if(s>bs){bs=s;b=c}});return{t:'play',c:b}}
}));

/* ================= ぶたのしっぽ ================= 同じマークをめくったら、たまった札を全部引き取る */
FD.reg({
  id:'buta',cat:'trump',name:'ぶたのしっぽ',min:2,max:6,n:4,sub:'2〜6人',lv:true,
  opts:[{k:'h',l:'手札からも出せる',b:1,d:true},{k:'r',l:'同じ数字でも引き取り',b:1,d:false},Object.assign({},LEN,{d:1})],
  all:S=>[S.ring.filter(c=>c!=null),S.pile,S.hand],
  init(S){S.first=rnd(S)*S.n|0;this.deal(S)},
  deal(S){S.round++;S.ring=shuffle(S,range(52));S.pile=[];S.hand=range(S.n,()=>[]);S.sum=null;S.hit=0;S.turn=S.first;S.first=(S.first+1)%S.n;S.phase='play';ev(S,'deal')},
  bad(S,c){const t=S.pile[S.pile.length-1];return t!=null&&(suit(t)===suit(c)||!!S.o.r&&rank(t)===rank(c))},
  actors(S){return S.phase==='play'?[S.turn]:[]},auto(S){return S.phase==='show'?S.hit?1700:650:0},
  act(S,p,a){if(S.phase!=='play'||p!==S.turn)bad();
    if(a.t==='flip'){if(!(a.i>=0&&a.i<52)||S.ring[a.i]==null)bad();const c=S.ring[a.i];S.ring[a.i]=null;S.hit=this.bad(S,c)?1:0;S.pile.push(c);S.phase='show';ev(S,S.hit?'doubt':'flip',p,S.hit?'ブヒーッ！':'');return}
    if(a.t==='play'&&S.o.h){if(!S.hand[p].includes(a.c))bad();if(this.bad(S,a.c))bad('いちばん上と同じマークは出せません');take(S.hand[p],a.c);S.pile.push(a.c);ev(S,'play',p);S.turn=(p+1)%S.n;return}bad()},
  step(S){if(S.phase!=='show')return;const p=S.turn;if(S.hit){const n=S.pile.length;S.hand[p].push(...S.pile);S.hand[p].sort((a,b)=>a-b);S.pile=[];ev(S,'take',p,n+'枚');S.hit=0}S.turn=(p+1)%S.n;S.phase='play';if(S.ring.every(c=>c==null))this.end(S)},
  end(S){const d=S.hand.map(h=>h.length);d.forEach((x,q)=>S.tot[q]+=x);S.sum={d};S.phase='end';const m=Math.min(...d);ev(S,'win',d.filter(x=>x===m).length===1?d.indexOf(m):-1);if(S.round>=S.o.len)FD.finish(S,S.tot,true,q=>S.tot[q]+'枚')},next,
  view(S,p){const V=clone(S);V.rs=0;V.ring=S.ring.map(c=>c==null?0:1);V.pn=S.pile.length;V.pile=S.pile.slice(-3);V.hand=S.hand.map((h,q)=>q===p?h:h.length);return V},
  cpu(V,p,r,lv){const L=V.o.h?V.hand[p].filter(c=>!this.bad(V,c)):[],fl=()=>{const a=range(52).filter(i=>V.ring[i]);return{t:'flip',i:a[r()*a.length|0]}};if(!L.length||lv===0&&r()<.45)return fl();
    /* 自分がたくさん持っているマークは、輪に残りが少ない。相手が引っかかりにくいので、持っている数の少ないマークを上に出す */
    const cnt=s=>V.hand[p].filter(c=>suit(c)===s).length;return{t:'play',c:L.sort((a,b)=>cnt(suit(a))-cnt(suit(b))||r()-.5)[lv?0:r()*L.length|0]}}
});
})();
