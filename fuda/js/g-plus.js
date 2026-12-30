/* トランプクリケット・ドボン・インディアンポーカー・うすのろ・ジャーマンホイスト */
(function(){
'use strict';
const FD=globalThis.FD,{ev,bad,take,rnd,shuffle,range,suit,rank,clone,sum}=FD;
const LEN={k:'len',l:'回数',c:[[1,'1回'],[3,'3回'],[5,'5回']],d:3},hi=c=>rank(c)===1?14:rank(c);
const next=function(S){if(S.phase==='end'&&!S.over)this.deal(S)};
const BUY=[{k:'buy',l:'持ちこみ',c:[[50,'50'],[100,'100'],[300,'300'],[500,'500']],d:100},{k:'stake',l:'カシスを賭ける',b:1,d:true}];
const quit=S=>FD.finish(S,S.chip.map(c=>c-S.o.buy),false,s=>(S.chip[s]>=S.o.buy?'+':'')+(S.chip[s]-S.o.buy));

/* ================= トランプクリケット ================= カシさんの自作ゲーム。ルールとCPUは元のアプリと同じ
   札26枚：A K Q J 10 9 が4枚ずつと、ジョーカー2枚（赤=52は2マーク、もう1枚=53は1マーク） */
const CR=['A','K','Q','J','10','9','ブル'],CV=[20,13,12,11,10,9,15];
const ct=c=>c>=52?6:rank(c)===1?0:14-rank(c),ck=c=>c===52?2:1,C26=[1,13,12,11,10,9].flatMap(r=>range(4,s=>s*13+r-1)).concat(52,53);
const crank=c=>c===52?25:c===53?24:6-ct(c);
function chit(me,op,c){let t=ct(c),g=0;for(let i=ck(c);i--;)if(me[t]<3)me[t]++;else if(op[t]<3)g+=CV[t];return g}
const cwon=(m,s,p)=>m[p].every(x=>x>=3)&&s[p]>=s[1-p],bed=h=>h.length===3&&ct(h[0])===ct(h[1])&&ct(h[1])===ct(h[2]);
/* [止める,点,集中の好み,点の重み,交換1回の価値,3枚揃いの価値,迷い] */
const CP=[[.45,.9,1,1,0,1,1.3],[1,1,.4,1.2,.15,1.5,.6],[1.16,1,.2,1.07,.25,1.81,0]];
function cval(c,me,op,w){let v=0;const t=ct(c),u=Math.pow(CV[t]/13,w[3]);for(let i=0;i<ck(c);i++){const q=me[t]+i;if(q<3)v+=(op[t]>=3?w[0]:1)*((1-w[2])+w[2]*(q+1)/2)*u;else if(op[t]<3)v+=w[1]*u}return v}
function ckeep(lv,h,l,me,op,fresh,R){if(lv===0&&R()<.35)return R()<.5?h:h.filter(()=>R()<.5);
  const w=CP[lv],vs={};C26.forEach(c=>vs[c]=cval(c,me,op,w));const V=Object.values(vs),e=[0];for(let j=1;j<=l;j++)e.push(V.reduce((a,v)=>a+Math.max(v,j>1?e[j-1]:0),0)/26);
  const m=[...me],val={},sm=a=>a.reduce((x,c)=>x+val[c],0);for(const c of[...h].sort((a,b)=>vs[b]-vs[a])){val[c]=cval(c,m,op,w)*(1+(R()-.5)*w[6]);chit(m,op,c)}
  let best=sm(h)+(bed(h)?w[5]:0)+(fresh?w[4]:0),bk=h;const n={};h.forEach(c=>n[ct(c)]=(n[ct(c)]||0)+1);const pr=h.length===3?Object.keys(n).find(t=>n[t]===2&&t!=6):undefined;
  for(let j=1;j<=l;j++){const P=1-Math.pow(21/23,j),k=h.filter(c=>val[c]>=e[j]);if(k.length<h.length){const v=sm(k)+(h.length-k.length)*e[j]+(k.length===2&&ct(k[0])===ct(k[1])?w[5]*P:0);if(v>best){best=v;bk=k}}
    if(pr!==undefined){const q=h.filter(c=>ct(c)==pr),v=sm(q)+e[j]*.8+w[5]*P;if(v>best){best=v;bk=q}}}return bk}
FD.crk={R:CR,V:CV,t:ct,k:ck,hit:chit,bed};
FD.reg({
  id:'cricket',cat:'trump',name:'トランプクリケット',tn:'トランプ<br>クリケット',sn:'クリケット',min:2,max:2,n:2,sub:'2人',lv:true,opts:[],
  init(S){S.m=[Array(7).fill(0),Array(7).fill(0)];S.sc=[0,0];S.mk=[0,0];S.tk=[0,0];S.bank=[0,0];S.k=0;S.round=1;S.hand=[[],[]];S.stuck=0;S.fx=null;this.cork(S)},
  /* 先手決め：5枚から1枚ずつ引いて、大きいほうが先手 */
  cork(S){S.ck=shuffle(S,C26.slice()).slice(0,5);S.got=[-1,-1];S.turn=0;S.phase='cork';ev(S,'deal')},
  actors(S){return S.phase==='cork'||S.phase==='play'?[S.turn]:[]},
  auto(S){return S.phase==='corked'?1500:S.phase==='throw'?S.slow||560:S.phase==='tally'?S.gain?1300:60:S.phase==='fx'?2100:0},
  begin(S){const d=shuffle(S,C26.slice()),n=S.k?3:2,p=S.turn;S.hand[p]=d.splice(0,n);S.hand[1-p]=[];S.rest=d;S.sw=S.k?2+S.bank[p]:0;S.bank[p]=0;S.used=false;S.stuck=0;S.gain=0;S.last=null;S.slow=0;S.phase='play';ev(S,'draw',p)},
  act(S,p,a){if(p!==S.turn)bad();
    if(S.phase==='cork'&&a.t==='cork'){if(!(a.i>=0&&a.i<5)||S.got.includes(a.i))bad();S.got[p]=a.i;ev(S,'flip',p);if(S.got.every(x=>x>=0))S.phase='corked';else S.turn=1;return}
    if(S.phase!=='play')bad();
    if(a.t==='swap'){if(!S.sw)bad('もう交換できません');if(!a.c.length||new Set(a.c).size!==a.c.length||a.c.some(c=>!S.hand[p].includes(c)))bad();S.hand[p]=S.hand[p].map(c=>a.c.includes(c)?S.rest.shift():c);S.sw--;S.used=true;ev(S,'draw',p,a.c.length+'枚交換');return}
    if(a.t==='go'){S.bank[p]=S.k&&!S.used?1:0;S.sw=0;S.tk[p]++;S.was=S.m[p].slice();S.phase='throw';ev(S,'say',p,S.bank[p]?'次は交換3回':'');return}bad()},
  step(S){
    if(S.phase==='corked'){const[a,b]=S.got.map(i=>crank(S.ck[i]));if(a===b){this.cork(S);return}S.turn=a>b?0:1;ev(S,'rev',S.turn,'GAME ON');this.begin(S);return}
    const p=S.turn,h=S.hand[p],op=S.m[1-p];
    if(S.phase==='throw'&&S.stuck<h.length&&!S.fx){const c=h[S.stuck],t=ct(c),b=S.m[p][t],g=chit(S.m[p],op,c),live=g>0||S.m[p][t]>b;S.sc[p]+=g;S.gain+=g;if(live)S.mk[p]+=ck(c);S.stuck++;const call=b<3&&S.m[p][t]>2?(op[t]>2?'cut':'open'):'';S.slow=g?950:call?1000:live?620:560;S.last={t,p,g,live,call};ev(S,'dart',p,'',{k:!live?'dud':call||(g?'pt':t===6?'bull':'dart'),g,m:S.m[p][t],n:S.stuck,w:ck(c)});
      if(cwon(S.m,S.sc,p))S.fx={k:'shot',ts:[t]};return}
    /* 最後の1投が見えてから、合計と演出に進む */
    if(S.phase==='throw'){if(S.fx){S.phase='fx';ev(S,'cfx',p,'GAME SHOT!',{f:S.fx,sub:'勝ち'});return}
      const again=bed(h),ts=[...new Set(h.map(ct))].filter(t=>S.was[t]<3&&S.m[p][t]>2);S.again=again;S.fx=again?{k:'bed',ts:[ct(h[0])]}:ts.length===3?{k:'horse',ts}:h.includes(52)&&h.includes(53)?{k:'hat',ts:[6]}:null;S.phase='tally';return}
    if(S.phase==='tally'){if(S.fx){S.phase='fx';ev(S,'cfx',p,{bed:'THREE IN A BED',horse:'WHITE HORSE',hat:'HAT TRICK'}[S.fx.k],{f:S.fx,sub:{bed:'もう1ターン',horse:'3つ同時',hat:'ブル制覇'}[S.fx.k]})}else this.nx(S);return}
    if(S.phase==='fx'){if(S.fx.k==='shot'){S.phase='end';const f=q=>(S.mk[q]/Math.max(1,S.tk[q])).toFixed(2);FD.finish(S,[p===0?1:0,p===1?1:0],false,q=>`${S.sc[q]}点（MPR ${f(q)}）`);return}this.nx(S)}},
  nx(S){S.fx=null;if(!S.again)S.turn=1-S.turn;S.k+=S.again?2:1;S.again=false;S.round=(S.k>>1)+1;this.begin(S)},
  next(){},
  view(S,p){const V=clone(S);V.rs=0;V.rest=0;/* 相手の札は、投げた分だけ見せる */if(S.turn!==p&&['play','throw'].includes(S.phase))V.hand[1-p]=S.hand[1-p].map((c,i)=>S.phase==='throw'&&i<S.stuck?c:null);if(S.phase==='cork'||S.phase==='corked')V.ck=S.ck.map((c,i)=>S.got.includes(i)?c:null);return V},
  cpu(V,p,r,lv){if(V.phase==='cork'){const L=range(5).filter(i=>!V.got.includes(i));return{t:'cork',i:L[r()*L.length|0]}}const h=V.hand[p];if(!V.sw)return{t:'go'};const k=ckeep(lv,h,V.sw,V.m[p],V.m[1-p],!V.used,r),o=h.filter(c=>!k.includes(c));return o.length?{t:'swap',c:o}:{t:'go'}}
});

/* ================= ドボン ================= 手札の合計が、誰かの出した札と同じになったらドボン */
const dOk=(S,c)=>{const r=rank(c);if(S.pen)return r===2;return r===8||suit(c)===S.su||r===rank(S.top)},hs=h=>sum(h.map(rank));
FD.dob={ok:dOk,sum:hs};
FD.reg({
  id:'dobon',cat:'trump',name:'ドボン',min:2,max:6,n:4,sub:'2〜6人',cash:true,lv:true,
  opts:[BUY[0],{k:'rt',l:'レート',c:[[1,'1'],[2,'2'],[5,'5']],d:1},{k:'re',l:'ドボン返し',b:1,d:true},BUY[1]],
  all:S=>[S.hand,S.deck,S.pile],
  init(S){S.chip=Array(S.n).fill(S.o.buy);S.out=Array(S.n).fill(false);S.dl=rnd(S)*S.n|0;this.deal(S)},
  live:S=>range(S.n).filter(q=>!S.out[q]),
  deal(S){S.round++;S.c0=S.chip.slice();do S.dl=(S.dl+1)%S.n;while(S.out[S.dl]);let d;do d=shuffle(S,range(52));while([1,2,8,11].includes(rank(d[51])));S.pile=[d.pop()];S.top=S.pile[0];S.su=suit(S.top);S.hand=range(S.n,q=>S.out[q]?[]:d.splice(0,5).sort((a,b)=>a-b));S.deck=d;S.dir=1;S.pen=0;S.dr=null;S.stk=0;S.by=-1;S.ans=null;S.win=null;S.sum=null;S.turn=S.dl;S.phase='play';ev(S,'deal')},
  step1(S,q){do q=((q+S.dir)%S.n+S.n)%S.n;while(S.out[q]);return q},
  actors(S){return S.phase==='play'?[S.turn]:S.phase==='chance'?range(S.n).filter(q=>S.ans[q]===null):[]},
  auto(S){return S.phase==='boom'?2300:0},limit:S=>S.phase==='chance'?8000:0,
  def(S,p){return S.phase==='chance'?{t:'dobon',d:true}:null},
  draw(S,p,n){const o=[];while(n-->0){if(!S.deck.length&&S.pile.length>1){const t=S.pile.pop();S.deck=shuffle(S,S.pile);S.pile=[t]}if(!S.deck.length)break;o.push(S.deck.pop())}S.hand[p].push(...o);S.hand[p].sort((a,b)=>a-b);return o},
  go(S,k){S.dr=null;while(k-->0)S.turn=this.step1(S,S.turn);S.phase='play'},
  act(S,p,a){
    if(S.phase==='chance'&&S.ans[p]===null&&a.t==='dobon'){S.ans[p]=!!a.d;if(S.ans.some(x=>x===null))return;const W=range(S.n).filter(q=>S.ans[q]===true);if(!W.length){this.after(S);return}
      /* ドボン返し：出した人の残りの合計も同じ数なら、立場が逆になる */
      const rv=S.o.re&&S.hand[S.by].length&&hs(S.hand[S.by])===rank(S.top);S.win={k:rv?'re':'do',W:rv?[S.by]:W,L:rv?W:[S.by],x:rank(S.top)*S.o.rt*(rv?2:1)};S.phase='boom';ev(S,'boom',rv?S.by:W[0],rv?'ドボン返し！！':W.length>1?'ダブルドボン！！':'ドボン！！');return}
    if(S.phase!=='play'||p!==S.turn)bad();
    if(a.t==='play'){const c=a.c,r=rank(c);if(!S.hand[p].includes(c)||!dOk(S,c))bad('その札は重ねられません');if(r===8&&!(a.su>=0&&a.su<4))bad('マークを選んでください');
      take(S.hand[p],c);S.pile.push(c);S.top=c;S.su=r===8?a.su:suit(c);S.stk=0;S.by=p;S.k=1;let x='';if(r===8)x=FD.SU[a.su]+'にする';if(r===2){S.pen+=2;x=`＋${S.pen}枚`}if(r===1){S.k=2;x='1人とばし'}if(r===11){S.dir*=-1;if(this.live(S).length===2)S.k=2;x='逆回り'}
      const n=S.hand[p].length;ev(S,'play',p,n===1&&!x?'あと1枚':x);
      const E=range(S.n).filter(q=>q!==p&&!S.out[q]&&S.hand[q].length&&hs(S.hand[q])===r);if(E.length){S.ans=range(S.n,q=>E.includes(q)?null:false);S.phase='chance'}else this.after(S);return}
    if(a.t==='draw'&&S.dr===null){if(S.pen){const n=S.pen;S.pen=0;this.draw(S,p,n);ev(S,'draw',p,n+'枚引く');this.go(S,1);return}
      const o=this.draw(S,p,1);if(!o.length){ev(S,'pass',p,'パス');if(++S.stk>=this.live(S).length){this.end(S,null);return}this.go(S,1);return}S.dr=o[0];ev(S,'draw',p);if(!S.hand[p].some(c=>dOk(S,c))){ev(S,'pass',p,'パス');this.go(S,1)}return}
    if(a.t==='pass'&&S.dr!==null){ev(S,'pass',p,'パス');this.go(S,1);return}bad()},
  after(S){S.ans=null;if(!S.hand[S.by].length){S.win={k:'up',W:[S.by],L:this.live(S).filter(q=>q!==S.by),x:0};S.phase='boom';ev(S,'rev',S.by,'あがり！');return}this.go(S,S.k)},
  step(S){if(S.phase==='boom')this.end(S,S.win)},
  end(S,w){if(w){const pay=(q,x)=>{const y=Math.min(x,S.chip[q]);S.chip[q]-=y;return y};if(w.k==='up')w.L.forEach(q=>S.chip[w.W[0]]+=pay(q,S.hand[q].length*S.o.rt));else w.W.forEach(a=>w.L.forEach(b=>S.chip[a]+=pay(b,w.x)))}
    S.chip.forEach((c,q)=>{if(c<1)S.out[q]=true});S.sum={d:S.chip.map((c,q)=>c-S.c0[q]),w,h:S.hand.map(h=>h.slice())};S.phase='end';ev(S,'settle',-1,'',{d:S.sum.d});if(this.live(S).length<2)quit(S)},
  quit,leave(S,p){S.out[p]=true;if(S.phase==='chance'&&S.ans[p]===null)this.act(S,p,{t:'dobon',d:false});else if(S.phase==='play'&&S.turn===p&&this.live(S).length)this.go(S,1)},next,
  view(S,p){const V=clone(S);V.rs=0;V.deck=S.deck.length;V.pn=S.pile.length;V.pile=S.pile.slice(-3);V.hand=S.hand.map((h,q)=>q===p||S.phase==='end'||S.phase==='boom'&&S.win&&(S.win.W.includes(q)||S.win.k==='re')?h:h.length);if(S.phase==='chance')V.ans=S.ans.map((x,q)=>q===p?x:x===null?false:x);if(p!==S.turn)V.dr=S.dr===null?null:-1;return V},
  /* 出す札ごとに、ほかの人にドボンされる見込みをためして決める */
  cpu(V,p,r,lv){if(V.phase==='chance')return{t:'dobon',d:lv>0||r()<.75};const h=V.hand[p],L=h.filter(c=>dOk(V,c));if(!L.length)return V.dr===null?{t:'draw'}:{t:'pass'};
    const un=range(52).filter(c=>!h.includes(c)&&!V.pile.includes(c)),risk=Array(14).fill(0),N=[0,40,110][lv];for(let i=0;i<N;i++)V.hand.forEach((n,q)=>{if(q===p||typeof n!=='number'||!n||n>5)return;const g=[];while(g.length<n){const c=un[r()*un.length|0];if(!g.includes(c))g.push(c)}const s=hs(g);if(s<14)risk[s]+=1/N});
    const cnt=s=>h.filter(c=>suit(c)===s&&rank(c)!==8).length,su=[0,1,2,3].sort((a,b)=>cnt(b)-cnt(a))[0];let b=null,bs=-1e9;L.forEach(c=>{const t=rank(c),left=h.filter(x=>x!==c),s=hs(left);let v=t*.22-risk[t]*(8+t*.5)+cnt(suit(c))*.35;if(!left.length)v+=9;else if(s<=13)v+=2.4+(left.length===1?1.2:0);if(t===8)v-=1.6;if(lv&&S2(V,p)<=2&&(t===2||t===1))v+=2;v+=r()*(lv?.5:7);if(v>bs){bs=v;b=c}});
    if(V.dr===null&&lv>1&&bs<-3.2)return{t:'draw'};return{t:'play',c:b,su:rank(b)===8?su:undefined}}
});
const S2=(V,p)=>{let q=p;do q=((q+V.dir)%V.n+V.n)%V.n;while(V.out[q]);const h=V.hand[q];return typeof h==='number'?h:h.length};

/* ================= インディアンポーカー ================= 自分の札だけ見えない */
const iv=c=>hi(c)*4+3-suit(c);
FD.reg({
  id:'indian',cat:'trump',name:'インディアンポーカー',tn:'インディアン<br>ポーカー',sn:'インディアン',min:2,max:6,n:4,sub:'2〜6人',cash:true,lv:true,
  opts:[BUY[0],{k:'an',l:'参加料',c:[[1,'1'],[2,'2'],[5,'5']],d:2},{k:'pen',l:'AかKで降りたら罰金',b:1,d:true},BUY[1]],
  all:S=>[S.hand.filter(c=>c!=null),S.deck],
  init(S){S.chip=Array(S.n).fill(S.o.buy);S.out=Array(S.n).fill(false);S.dl=rnd(S)*S.n|0;this.deal(S)},
  live:S=>range(S.n).filter(q=>!S.out[q]),
  deal(S){S.round++;S.c0=S.chip.slice();do S.dl=(S.dl+1)%S.n;while(S.out[S.dl]);const d=shuffle(S,range(52)),L=this.live(S);S.hand=range(S.n,q=>S.out[q]?null:d.pop());S.deck=d;S.fold=range(S.n,q=>S.out[q]);S.bet=Array(S.n).fill(0);S.say=Array(S.n).fill('');S.ac=Array(S.n).fill(false);L.forEach(q=>{const x=Math.min(S.o.an,S.chip[q]);S.chip[q]-=x;S.bet[q]=x});S.cur=S.o.an;S.rz=0;S.pf=0;S.sum=null;S.turn=S.dl;S.phase='bet';this.nt(S);ev(S,'deal')},
  act1:S=>range(S.n).filter(q=>!S.fold[q]),
  /* 上げられるのは、残っている全員が払える分まで（分け前の計算をややこしくしない） */
  cap(S){return Math.min(...this.act1(S).map(q=>S.chip[q]+S.bet[q]))},
  nt(S){do S.turn=(S.turn+1)%S.n;while(S.fold[S.turn])},
  actors(S){return S.phase==='bet'?[S.turn]:[]},auto(S){return S.phase==='show'?2400:0},def(S,p){return S.bet[p]<S.cur?{t:'fold'}:{t:'call'}},
  act(S,p,a){if(S.phase!=='bet'||p!==S.turn)bad();
    if(a.t==='fold'){S.fold[p]=true;S.say[p]='降り';if(S.o.pen&&hi(S.hand[p])>=13){const x=Math.min(S.o.an*3,S.chip[p]);S.chip[p]-=x;S.pf+=x;S.pn=(S.pn||[]);S.say[p]='降り'}ev(S,'pass',p,'降りる')}
    else if(a.t==='call'){const x=Math.min(S.cur-S.bet[p],S.chip[p]);S.chip[p]-=x;S.bet[p]+=x;S.say[p]=x?'コール':'チェック';S.ac[p]=true;ev(S,x?'chip':'say',p,S.say[p])}
    else if(a.t==='raise'){const to=a.to|0;if(S.rz>=4)bad('これ以上は上げられません');if(to<=S.cur||to>this.cap(S))bad('賭ける数を確かめてください');S.chip[p]-=to-S.bet[p];S.bet[p]=to;S.cur=to;S.rz++;S.say[p]='レイズ';S.ac=S.ac.map((x,q)=>q===p);ev(S,'chip',p,to+'に上げる')}else bad();
    const A=this.act1(S);if(A.length===1||A.every(q=>S.ac[q]&&(S.bet[q]===S.cur||!S.chip[q]))){S.phase='show';ev(S,'cut',-1,'オープン！');return}this.nt(S)},
  step(S){if(S.phase!=='show')return;const A=this.act1(S),w=A.reduce((a,b)=>iv(S.hand[b])>iv(S.hand[a])?b:a),pot=sum(S.bet)+S.pf;S.chip[w]+=pot;S.sum={w,pot,d:S.chip.map((c,q)=>c-S.c0[q]),alone:A.length===1};S.bet=S.bet.map(()=>0);S.chip.forEach((c,q)=>{if(c<1)S.out[q]=true});S.phase='end';ev(S,'settle',-1,'',{d:S.sum.d});if(this.live(S).length<2)quit(S)},
  quit,leave(S,p){S.out[p]=true;if(S.phase==='bet'&&!S.fold[p]){if(S.turn===p)this.act(S,p,{t:'fold'});else S.fold[p]=true}},next,
  view(S,p){const V=clone(S),o=S.phase==='end'||S.phase==='show';V.rs=0;V.deck=0;if(!o){V.hand[p]=S.hand[p]==null?null:-1;/* 罰金を取られたことは、開くまで本人にも見せない */if(S.pf){V.chip=S.chip.map((c,q)=>S.fold[q]&&S.o.pen&&S.hand[q]!=null&&hi(S.hand[q])>=13?c+Math.min(S.o.an*3,S.c0[q]-S.bet[q]):c);V.pf=0}}return V},
  cpu(V,p,r,lv){const oth=range(V.n).filter(q=>q!==p&&!V.fold[q]).map(q=>iv(V.hand[q])),mx=Math.max(...oth),un=range(52).filter(c=>!V.hand.includes(c)),q=un.filter(c=>iv(c)>mx).length/un.length;
    /* ほかの人が強気なら、自分の札は弱く見えているのかもしれない */
    const heat=V.rz*.05+range(V.n).filter(x=>x!==p&&V.say[x]==='レイズ').length*.05,e=q-(lv?heat*lv*.6:0)+(r()-.5)*[.5,.16,.1][lv],pot=sum(V.bet)+V.pf,need=V.cur-V.bet[p],odds=need/(pot+need),cap=Math.min(...range(V.n).filter(x=>!V.fold[x]).map(x=>V.chip[x]+V.bet[x])),u=V.o.an*2,rz=V.rz<3&&V.cur+u<=cap;
    if(rz&&(e>.58||r()<[.12,.07,.09][lv]))return{t:'raise',to:Math.min(cap,V.cur+u*(e>.75&&r()<.5?3:1))};if(!need)return{t:'call'};return e>=odds*.95||need<=V.o.an&&e>.12?{t:'call'}:{t:'fold'}}
});

/* ================= うすのろ ================= 4枚そろったらコイン。気づいた人から取っていく */
const UL='うすのろ',four=h=>h.length===4&&h.every(c=>rank(c)===rank(h[0]));
FD.reg({
  id:'usu',reshuffles:true,cat:'trump',name:'うすのろ',min:3,max:6,n:4,sub:'3〜6人',lv:true,live:true,
  opts:[{k:'ote',l:'お手つきも1文字',b:1,d:true}],
  all:S=>[S.hand],
  init(S){S.let=Array(S.n).fill(0);S.round=0;this.deal(S)},
  deal(S){S.round++;const K=shuffle(S,range(13)).slice(0,S.n);let d;do{d=shuffle(S,K.flatMap(k=>range(4,s=>s*13+k)));S.hand=range(S.n,q=>d.slice(q*4,q*4+4).sort((a,b)=>rank(a)-rank(b)||a-b))}while(S.hand.some(four));S.sel=Array(S.n).fill(null);S.coin=S.n-1;S.tk=[];S.lose=-1;S.got=range(S.n,()=>-1);S.t0=0;S.phase='swap';ev(S,'deal')},
  actors(S){return S.phase==='swap'?range(S.n).filter(q=>S.sel[q]===null):S.phase==='race'?(S.tk.length?range(S.n).filter(q=>!S.tk.includes(q)):range(S.n).filter(q=>four(S.hand[q]))):[]},
  any:(S,q,a)=>a.t==='coin'&&!S.tk.includes(q)&&['swap','move','race'].includes(S.phase),
  auto(S){return S.phase==='move'?300:S.phase==='lost'?1900:0},
  delay(S,q,r,lv){if(S.phase==='swap')return 120+r()*420;if(!S.tk.length)return 600+r()*[2600,2000,1500][lv];return([1500,950,620][lv])*(.55+r()*.9)+S.tk.length*60},
  act(S,p,a){
    if(S.phase==='swap'&&S.sel[p]===null&&a.t==='pass'){if(!S.hand[p].includes(a.c))bad();S.sel[p]=a.c;ev(S,'put',p);if(S.sel.every(x=>x!==null))S.phase='move';return}
    if(a.t==='coin'){if(S.tk.includes(p))bad();if(S.phase==='race'&&(S.tk.length||four(S.hand[p]))){S.tk.push(p);S.coin--;ev(S,'coin',p,S.tk.length===1?'コイン！':'');if(S.tk.length===S.n-1){S.lose=range(S.n).find(q=>!S.tk.includes(q));this.mark(S,S.lose)}return}
      if(S.o.ote&&['swap','move','race'].includes(S.phase)){S.lose=p;S.ot=true;this.mark(S,p);return}bad('まだ取れません')}bad()},
  mark(S,q){S.let[q]++;S.phase='lost';ev(S,'doubt',q,S.ot?'お手つき！':UL.slice(0,S.let[q])+(S.let[q]<4?'…':'！'));S.ot=false},
  step(S){if(S.phase==='move'){const x=S.sel.slice();S.hand.forEach((h,q)=>{take(h,x[q])});S.hand.forEach((h,q)=>{const c=x[(q-1+S.n)%S.n];h.push(c);S.got[q]=c;h.sort((a,b)=>rank(a)-rank(b)||a-b)});S.sel=Array(S.n).fill(null);ev(S,'take',-1);S.phase=S.hand.some(four)?'race':'swap';return}
    if(S.phase==='lost'){if(S.let.some(x=>x>=4)){S.phase='end';FD.finish(S,S.let,true,q=>S.let[q]?UL.slice(0,S.let[q]):'0文字');return}this.deal(S)}},
  next(){},
  view(S,p){const V=clone(S);V.rs=0;const o=S.phase==='lost'||S.phase==='end';V.hand=S.hand.map((h,q)=>q===p||o&&four(h)?h:h.length);V.sel=S.sel.map((c,q)=>q===p?c:c===null?null:-1);V.got=S.got.map((c,q)=>q===p?c:-1);V.four=S.phase==='race'&&four(S.hand[p]);return V},
  cpu(V,p,r,lv){if(V.phase==='race')return{t:'coin'};const h=V.hand[p],n=c=>h.filter(x=>rank(x)===rank(c)).length;return{t:'pass',c:h.slice().sort((a,b)=>n(a)-n(b)||r()-.5)[lv?0:r()<.7?0:1]}}
});

/* ================= ジャーマンホイスト ================= 前半で手札を育てて、後半の13組で勝負 */
const TK=FD.trk;
FD.reg({
  id:'gwhist',cat:'trump',name:'ジャーマンホイスト',tn:'ジャーマン<br>ホイスト',sn:'ジャーマン',min:2,max:2,n:2,sub:'2人',lv:true,opts:[LEN],
  all:S=>[S.hand,S.deck,S.trick.map(x=>x.c),S.used,S.fc==null?[]:[S.fc]],
  init(S){S.dl=rnd(S)*2|0;this.deal(S)},
  deal(S){S.round++;S.dl=1-S.dl;const d=shuffle(S,range(52));S.hand=range(2,()=>TK.srt(d.splice(0,13)));S.fc=d.pop();S.deck=d;S.su=suit(S.fc);S.trick=[];S.used=[];S.got=[0,0];S.vd=[[0,0,0,0],[0,0,0,0]];S.half=1;S.kn=[[],[]];S.nw=null;S.win=-1;S.sum=null;S.turn=1-S.dl;S.phase='play';ev(S,'deal')},
  actors(S){return S.phase==='play'?[S.turn]:[]},auto(S){return S.phase==='trick'?1300:S.phase==='half'?1900:0},
  act(S,p,a){if(S.phase!=='play'||p!==S.turn||a.t!=='play'||!S.hand[p].includes(a.c))bad();if(!TK.legal(S,p).includes(a.c))bad('最初と同じマークを出してください');take(S.hand[p],a.c);const i=S.kn[p].indexOf(a.c);if(i>=0)S.kn[p].splice(i,1);S.trick.push({s:p,c:a.c});S.nw=null;ev(S,'play',p);if(S.trick.length===2){S.win=TK.win(S.trick,S.su).s;S.phase='trick'}else S.turn=1-p},
  step(S){if(S.phase==='half'){S.phase='play';return}if(S.phase!=='trick')return;const w=S.win;S.used.push(...S.trick.map(x=>x.c));if(S.trick.length>1&&suit(S.trick[1].c)!==suit(S.trick[0].c)&&S.half===2)S.vd[S.trick[1].s][suit(S.trick[0].c)]=1;S.trick=[];S.turn=w;
    if(S.half===1){S.hand[w].push(S.fc);S.kn[w].push(S.fc);const c=S.deck.pop();S.hand[1-w].push(c);S.nw=[null,null];S.nw[w]=S.fc;S.nw[1-w]=c;S.hand.forEach(TK.srt);S.fc=S.deck.length?S.deck.pop():null;ev(S,'take',w);S.phase='play';if(S.fc==null){S.half=2;S.phase='half';ev(S,'cut',-1,'後半戦！')}return}
    S.got[w]++;ev(S,'take',w);S.phase='play';if(!S.hand[w].length)this.end(S)},
  end(S){const w=S.got[0]>S.got[1]?0:1;S.tot[w]++;S.sum={w,g:S.got.slice()};S.phase='end';ev(S,'win',w);if(S.round>=S.o.len)FD.finish(S,S.tot,false,q=>S.tot[q]+'勝')},next,
  view(S,p){const V=clone(S);V.rs=0;V.deck=S.deck.length;V.hand=S.hand.map((h,q)=>q===p||S.phase==='end'?h:h.length);if(V.nw)V.nw=S.nw[p];return V},
  cpu(V,p,r,lv){const L=TK.legal(V,p),su=V.su,T=V.trick;if(L.length<2)return{t:'play',c:L[0]};
    if(V.half===1){const vl=c=>suit(c)===su?6+hi(c)*.55:Math.max(0,hi(c)-8)*.95,prize=vl(V.fc)-3.3,un=range(52).filter(c=>!V.hand[p].includes(c)&&!V.used.includes(c)&&c!==V.fc&&!T.some(x=>x.c===c));let b=null,bs=-1e9;L.forEach(c=>{let pw;if(T.length)pw=TK.win(T.concat({s:p,c}),su).s===p?1:0;else{const s=un.filter(x=>suit(x)===suit(c)),up=s.filter(x=>hi(x)>hi(c)).length;pw=Math.pow(1-up/Math.max(1,un.length),13)*(s.length>4||suit(c)===su?1:.75)}const v=pw*prize-vl(c)*.8+r()*[4,.8,.2][lv];if(v>bs){bs=v;b=c}});return{t:'play',c:b}}
    if(!lv)return{t:'play',c:TK.pick(V,p,r,4,1,-1)};
    /* 後半：相手が表で取った札は分かっている。残りを配りなおして最後まで打つ */
    const N=lv>1?60:14,g=TK.pick(V,p,r,.2,1,-1),kn=V.kn[1-p],n=V.hand[1-p],un=range(52).filter(c=>!V.hand[p].includes(c)&&!V.used.includes(c)&&!T.some(x=>x.c===c)&&!kn.includes(c));let b=null,bs=-1e9;L.forEach(c=>{let v=c===g?.15:0;for(let i=0;i<N;i++){const S=clone(V);S.ev=[];const u=shuffle({rs:r()*2**31|0},un.slice()).sort((x,y)=>V.vd[1-p][suit(x)]-V.vd[1-p][suit(y)]);S.hand=[0,1].map(q=>q===p?V.hand[p].slice():kn.concat(u.slice(0,n-kn.length)));v+=TK.play(S,p,c,r,()=>1,()=>-1)[p]/N}if(v>bs){bs=v;b=c}});return{t:'play',c:b}}
});
})();
