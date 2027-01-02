/* オープンフェイス・チャイニーズポーカー・ターボ：13枚を上3・中5・下5に置く。5枚→4枚→4枚 */
(function(){
'use strict';
const FD=globalThis.FD,{ev,bad,rnd,shuffle,range,suit,rank,clone,sum}=FD,val=FD.pkVal,U=759375;
const CAP=[3,5,5],cat=v=>Math.floor(v/U),hv=c=>rank(c)===1?14:rank(c),key=(v,i)=>Math.floor(v/Math.pow(15,4-i))%15;
/* 役のおまけ点：段（0上 1中 2下）ごと */
const RM=[0,0,0,2,4,8,12,20,30,50],RB=[0,0,0,0,2,4,6,10,15,25];
const roy=(i,v)=>{const k=cat(v);if(i===2)return RB[k];if(i===1)return RM[k];return k===3?key(v,0)+8:k===1&&key(v,0)>=6?key(v,0)-5:0};
const foul=b=>{const v=b.map(val);return v[0]>v[1]||v[1]>v[2]};
const enter=b=>{const v=val(b[0]);return cat(v)===3||cat(v)===1&&key(v,0)>=12},stay=b=>cat(val(b[0]))===3||cat(val(b[1]))>=6||cat(val(b[2]))>=7;
/* 2人のあいだの点（a から見て） */
function duel(a,b){const fa=foul(a),fb=foul(b),ra=fa?0:sum(a.map((r,i)=>roy(i,val(r)))),rb=fb?0:sum(b.map((r,i)=>roy(i,val(r))));
  let k=0;const w=[0,0,0];if(fa&&fb)k=0;else if(fa)k=-6;else if(fb)k=6;else{a.forEach((r,i)=>{const x=val(r),y=val(b[i]);w[i]=x>y?1:x<y?-1:0});k=sum(w);if(Math.abs(k)===3)k*=2}
  return{p:k+ra-rb,k,w,ra,rb}}
FD.ofc={CAP,roy,foul,enter,stay,duel,cat,name:v=>FD.pkName(v)};

/* ---- 考える ---- */
/* 段ごとの勝ちやすさ（役の種類から）。3段の点の見込みに使う */
const WB=[.03,.12,.3,.42,.55,.7,.86,.97,.99,1],WM=[.1,.33,.6,.74,.84,.91,.96,.99,1,1];
const wt=v=>{const k=cat(v),h=key(v,0);return k===3?1:k===1?.6+(h-2)*.03:Math.max(.03,(h-8)*.07)};
/* 完成した3段の値打ち。n-1人ぶんの点。fl：ファンタジーランドの値打ち */
function worth(v,n,fl){if(v[0]>v[1]||v[1]>v[2])return-7.2*(n-1);const a=WB[cat(v[2])]+(key(v[2],0)-8)*.012,b=WM[cat(v[1])]+(key(v[1],0)-8)*.012,c=wt(v[0]);let s=(a+b+c)*2-3+3*(a*b*c)-3*(1-a)*(1-b)*(1-c);
  s+=roy(0,v[0])+roy(1,v[1])+roy(2,v[2]);const t=cat(v[0]);if(fl?(t===3||cat(v[1])>=6||cat(v[2])>=7):(t===3||t===1&&key(v[0],0)>=12))s+=7.5;return s*(n-1)}
/* いまの3段に札 cs（ちょうど埋まる枚数）を足す、いちばん良い置き方 */
function finish(rows,cs,n,fl,want){const need=CAP.map((c,i)=>c-rows[i].length),N=cs.length,full=(1<<N)-1,by=[{},{},{}],L=[[],[],[]];
  for(let m=0;m<=full;m++){let k=0;for(let i=0;i<N;i++)if(m>>i&1)k++;for(let i=0;i<3;i++)if(k===need[i]){const h=rows[i].slice();for(let j=0;j<N;j++)if(m>>j&1)h.push(cs[j]);by[i][m]=val(h);L[i].push(m)}}
  let b=-1e9,bm=null;for(const m2 of L[2]){for(const m1 of L[1]){if(m1&m2)continue;const m0=full&~m1&~m2;if(by[0][m0]===undefined)continue;const s=worth([by[0][m0],by[1][m1],by[2][m2]],n,fl);if(s>b){b=s;bm=[m0,m1,m2]}}}
  return want?bm.map(m=>cs.filter((_,j)=>m>>j&1)):b}
/* 置き方の全部（同じ数字・同じ意味のものはそのまま数える） */
function ways(rows,cs){const o=[],L=[[],[],[]],f=i=>{if(i===cs.length){o.push(L.map(x=>x.slice()));return}for(let r=2;r>=0;r--)if(rows[r].length+L[r].length<CAP[r]){L[r].push(cs[i]);f(i+1);L[r].pop()}};f(0);return o}
/* 途中の形のだいたいの良さ（候補をしぼるため） */
function shape(rows){let s=0;const R=rows.map(h=>{const c={},st=[0,0,0,0];h.forEach(x=>{c[hv(x)]=(c[hv(x)]||0)+1;st[suit(x)]++});return{c,st,h}});
  const g=(r,i)=>{let t=0;Object.keys(r.c).forEach(k=>{const n=r.c[k];t+=n===2?[1.2,2.2,2][i]+k*.06:n===3?[3,5.5,4.5][i]:n===4?9:0});const n=r.h.length;if(i&&n>1){const m=Math.max(...r.st);if(m===n)t+=[0,.25,.9,2.2,4.2,7][n]*(i===2?1:.75);const v=[...new Set(r.h.map(hv))].sort((a,b)=>a-b);if(v.length===n&&v[n-1]-v[0]<=4)t+=[0,.1,.4,1.1,2.6,4][n]*(i===2?1:.7)}return t};
  const t=R.map(g);s=t[0]*.55+t[1]+t[2]*1.05;const hi=h=>h.length?Math.max(...h.map(hv)):0;s+=sum(rows[2].map(hv))*.035-sum(rows[0].map(hv))*.004;
  const p=i=>Math.max(0,...Object.keys(R[i].c).filter(k=>R[i].c[k]>1).map(k=>+k*(R[i].c[k]-1)));if(p(0)>p(1)&&p(0)>p(2))s-=(p(0)>=12?1.1:2.5);if(p(1)>p(2)&&rows[2].length>3)s-=2.4;if(rows[0].length>2)s-=1.1;if(rows[0].length===3&&hi(rows[0])>10&&!p(0))s-=.8;return s}
function choose(rows,cs,seen,n,r,lv,fl){
  const left=13-sum(rows.map(x=>x.length))-cs.length;
  if(!left)return finish(rows,cs,n,fl,true);
  const un=range(52).filter(c=>!seen.has(c)),W=ways(rows,cs).map(w=>({w,rows:rows.map((h,i)=>h.concat(w[i]))}));W.forEach(x=>x.s=shape(x.rows)+r()*(lv?0:2.5));W.sort((a,b)=>b.s-a.s);
  if(lv===0)return W[0].w;
  /* 形でざっとしぼり、少し先まで試し、残った候補をくわしく比べる */
  const roll=(C,N)=>{C.forEach(x=>{x.v=x.v||0;x.k=x.k||0});for(let k=0;k<N;k++){const a=un.slice();for(let i=0;i<left;i++){const j=i+(r()*(a.length-i)|0);[a[i],a[j]]=[a[j],a[i]]}const d=a.slice(0,left);C.forEach(x=>{x.v+=finish(x.rows,d,n,fl);x.k++})}C.sort((a,b)=>b.v/b.k-a.v/a.k)};
  let C=W.slice(0,left>4?(lv>1?44:22):81);roll(C,left>4?4:8);C=C.slice(0,left>4?10:12);roll(C,left>4?(lv>1?30:12):(lv>1?60:20));
  /* 8枚先まで全部見えている前提の見積もりは甘いので、形の良さも足す */
  C.forEach(x=>x.v=x.v/x.k+(left>4?x.s*.35:0));C.sort((a,b)=>b.v-a.v);return C[0].w}
/* 13枚をいちどに並べる */
function land(cs,n){let b=-1e9,bw=null;const five=FD.combos(cs,5).map(h=>[val(h),h]).sort((a,b)=>b[0]-a[0]),L=five.slice(0,130);five.forEach(x=>{if(cat(x[0])>=4&&L.length<420&&!L.includes(x))L.push(x)});
  for(const[v2,h2]of L){const rest=cs.filter(c=>!h2.includes(c));for(const m of FD.combos(rest,5)){const v1=val(m);if(v1>v2)continue;const t=rest.filter(c=>!m.includes(c)),v0=val(t);if(v0>v1)continue;const s=worth([v0,v1,v2],n,true);if(s>b){b=s;bw=[t,m,h2]}}}
  return bw||finish([[],[],[]],cs,n,true,true)}
FD.ofc.land=land;
/* ファンタジーランドに入れた（続けられた）段 */
FD.ofc.key=(b,was)=>{const v=b.map(val);return!was?0:cat(v[2])>=7?2:cat(v[1])>=6?1:0};
/* どこで強さの順が崩れたか */
FD.ofc.why=b=>{const v=b.map(val),R=['上','中','下'],i=v[1]>v[2]?1:v[0]>v[1]?0:-1;if(i<0)return'';const x=FD.pkName(v[i]),y=FD.pkName(v[i+1]);return x===y?`${R[i]}も${R[i+1]}も${x}で、${R[i]}のほうが強い`:`${R[i]}の${x}が、${R[i+1]}の${y}より強い`};
/* 手にある札の置き方で、バーストしないものがあるか */
FD.ofc.safe=(rows,cs)=>cs.length>5||ways(rows,cs).some(w=>!foul(rows.map((r,i)=>r.concat(w[i]))));

FD.reg({
  id:'ofc',cat:'trump',name:'オープンフェイス・チャイニーズポーカー・ターボ',tn:'オープンフェイス<br>ポーカー・ターボ',sn:'OFCターボ',min:2,max:4,n:3,sub:'2〜4人',lv:true,
  opts:[{k:'len',l:'回数',c:[[3,'3回'],[6,'6回'],[10,'10回']],d:3},{k:'fl',l:'ファンタジーランド',b:1,d:true}],
  all:S=>[S.deck,S.row,S.get,S.set.map(x=>x||[]).flat(9).filter(()=>false)],
  init(S){S.fan=Array(S.n).fill(false);this.deal(S)},
  deal(S){S.round++;S.deck=shuffle(S,range(52));S.row=range(S.n,()=>[[],[],[]]);S.get=range(S.n,()=>[]);S.set=Array(S.n).fill(null);S.st=0;S.sum=null;S.last=[];S.fan.forEach((f,q)=>{if(f)S.get[q]=S.deck.splice(0,13).sort((a,b)=>hv(b)-hv(a)||a-b)});S.phase='put';this.give(S,5);ev(S,'deal')},
  give(S,k){S.set=S.set.map((x,q)=>S.fan[q]?x:null);S.get.forEach((g,q)=>{if(!S.fan[q])S.get[q]=S.deck.splice(0,k).sort((a,b)=>hv(b)-hv(a)||a-b)})},
  actors(S){return S.phase==='put'?range(S.n).filter(q=>!S.set[q]&&S.get[q].length):[]},
  auto(S){return S.phase==='show'?S.st>2?1500:950:0},
  act(S,p,a){if(S.phase!=='put'||S.set[p]||a.t!=='set'||!Array.isArray(a.r)||a.r.length!==3)bad();const c=a.r.flat();if(c.length!==S.get[p].length||new Set(c).size!==c.length||!c.every(x=>S.get[p].includes(x)))bad('全部の札を置いてください');if(a.r.some((x,i)=>x.length+S.row[p][i].length>CAP[i]))bad('その段はいっぱいです');
    S.set[p]=a.r.map(x=>x.slice());ev(S,'put',p);if(this.actors(S).length)return;this.open(S)},
  /* 全員置いたら、いっせいに表にする */
  open(S){S.st++;S.last=[];range(S.n).forEach(q=>{if(S.set[q]&&(!S.fan[q]||S.st===3)){S.set[q].forEach((c,i)=>{S.row[q][i].push(...c);S.last.push(...c)});S.get[q]=[]}});S.phase='show';ev(S,'flip')},
  step(S){if(S.phase!=='show')return;if(S.st<3){this.give(S,4);S.phase='put';ev(S,'draw');return}this.end(S)},
  end(S){const n=S.n,d=Array(n).fill(0),D=range(n,()=>Array(n).fill(null));for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){const x=duel(S.row[a],S.row[b]);d[a]+=x.p;d[b]-=x.p;D[a][b]=x;D[b][a]={p:-x.p||0,k:-x.k||0,w:x.w.map(v=>-v||0),ra:x.rb,rb:x.ra}}
    d.forEach((x,q)=>S.tot[q]+=x);const f=S.row.map(foul),was=S.fan.slice();S.fan=S.row.map((b,q)=>!!S.o.fl&&S.round<S.o.len&&!f[q]&&(was[q]?stay(b):enter(b)));S.sum={d,D,foul:f,roy:S.row.map((b,q)=>f[q]?[0,0,0]:b.map((r,i)=>roy(i,val(r)))),fan:S.fan.slice(),was};S.phase='end';const m=Math.max(...d);ev(S,'win',d.filter(x=>x===m).length===1?d.indexOf(m):-1);
    S.fan.forEach((x,q)=>{if(x)ev(S,'say',q,was[q]?'ファンタジーランド続行':'ファンタジーランドへ')});if(S.round>=S.o.len)FD.finish(S,S.tot)},
  next(S){if(S.phase==='end'&&!S.over)this.deal(S)},
  /* 時間切れ：なるべくバーストしない置き方にする */
  def(S,p){const g=S.get[p];return{t:'set',r:S.fan[p]?land(g,S.n):choose(S.row[p],g,new Set(S.row.flat(2).concat(g)),S.n,()=>rnd(S),0)}},
  view(S,p){const V=clone(S);V.rs=0;V.deck=S.deck.length;V.get=S.get.map((g,q)=>q===p?g:g.length);V.set=S.set.map((x,q)=>q===p?x:x?1:null);return V},
  cpu(V,p,r,lv){const g=V.get[p];if(V.fan[p])return{t:'set',r:land(g,V.n)};const seen=new Set(V.row.flat(2).concat(g));return{t:'set',r:choose(V.row[p],g,seen,V.n,r,lv,false)}}
});
})();
