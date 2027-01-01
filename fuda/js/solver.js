/* ソリティアを解く。画面とは別の場所（Worker）で動かす。
   solve(局面, 上限) → {r:'win',path:[{c:札,to:行き先}]} / {r:'dead'}（全部の手をためして完成できない） / {r:'?'}（上限まで調べてもわからない）
   伏せた札も知ったうえで調べる。局面は文字列にして、同じ形は二度調べない */
(function(G){
'use strict';
const CH=c=>String.fromCharCode(40+c),ID=x=>x.charCodeAt(0)-40,su=c=>c/13|0,rk=c=>c%13+1,red=c=>su(c)===1||su(c)===2;
/* 画面の局面 → 探索用。t:[{h:伏せ札数, s:札の列}] */
function from(S){const st=a=>a.map(c=>CH(c%100)).join('');
  return{k:S.k,dr:S.o.dr||1,f:S.k==='spider'?[S.done.length]:S.f.map(x=>x.length),t:S.t.map(a=>({h:a.filter(x=>!x.u).length,s:st(a.map(x=>x.c))})),
    c:st(S.cell.filter(x=>x!=null)),
    /* 山札は「めくる順」に並べる。p＝めくり終えた枚数 */
    w:S.k==='klondike'?st(S.w)+st(S.st.slice().reverse()):st(S.st),p:S.k==='klondike'?S.w.length:0}}
const key=N=>N.f.join()+'|'+(N.k==='klondike'&&N.dr===1?'':N.p)+'|'+N.w+'|'+N.c.split('').sort().join('')+'|'+N.t.map(x=>x.h+x.s).sort().join('/');
const cp=N=>({k:N.k,dr:N.dr,f:N.f.slice(),t:N.t.slice(),c:N.c,w:N.w,p:N.p,q:null,m:null});
const flip=x=>x.h&&x.h>=x.s.length?{h:x.s.length-1,s:x.s}:x;
const goal=N=>N.k==='spider'?N.f[0]===8:N.f[0]+N.f[1]+N.f[2]+N.f[3]===52;
/* もう誰にも使われない札は、上がりへ送ってよい */
const safe=(N,c)=>{if(G.SOLVE_FULL)return false;const r=rk(c),s=su(c);if(N.f[s]!==r-1)return false;const o=red(c)?[0,3]:[1,2];return r-1<=Math.min(N.f[o[0]],N.f[o[1]])+0||r<=2};
function auto(N){ // 安全な分だけ自動で上げる。送った札を返す
  const o=[];for(let go=true;go;){go=false;
    for(let i=0;i<N.t.length;i++){const x=N.t[i];if(!x.s)continue;const c=ID(x.s[x.s.length-1]);if(safe(N,c)){N.f[su(c)]++;N.t[i]=flip({h:x.h,s:x.s.slice(0,-1)});o.push(c);go=true}}
    for(let i=0;i<N.c.length;i++){const c=ID(N.c[i]);if(safe(N,c)){N.f[su(c)]++;N.c=N.c.slice(0,i)+N.c.slice(i+1);o.push(c);go=true;break}}
    if(N.k==='klondike'&&N.dr===1)for(let i=0;i<N.w.length;i++){const c=ID(N.w[i]);if(safe(N,c)){N.f[su(c)]++;N.w=N.w.slice(0,i)+N.w.slice(i+1);o.push(c);go=true;break}}}
  return o}
function kids(N){
  const L=[],T=N.t,n=T.length,sp=N.k==='spider';
  const add=(M,c,to,i,j,i2)=>{M.m=[i===undefined?{c,to}:{c,to,i,j,i2}];if(!sp)auto(M).forEach(x=>M.m.push({c:x,to:'f'}));L.push(M)};
  let em=-1;for(let i=0;i<n;i++)if(!T[i].s){em=i;break}
  const tops=T.map(x=>x.s?ID(x.s[x.s.length-1]):-1),fit=(c,i)=>tops[i]>=0&&rk(tops[i])===rk(c)+1&&(sp||red(tops[i])!==red(c));
  if(!sp){
    // 上がりへ
    const src=[];for(let i=0;i<n;i++)if(tops[i]>=0)src.push([tops[i],i]);
    src.forEach(([c,i])=>{if(N.f[su(c)]===rk(c)-1){const M=cp(N);M.f[su(c)]++;M.t[i]=flip({h:T[i].h,s:T[i].s.slice(0,-1)});add(M,c,'f')}});
    // 仮置き
    for(let j=0;j<N.c.length;j++){const c=ID(N.c[j]),r=N.c.slice(0,j)+N.c.slice(j+1);if(N.f[su(c)]===rk(c)-1){const M=cp(N);M.f[su(c)]++;M.c=r;add(M,c,'f')}
      for(let i=0;i<n;i++)if(fit(c,i)||i===em){const M=cp(N);M.c=r;M.t[i]={h:T[i].h,s:T[i].s+CH(c)};add(M,c,i===em?'e':tops[i])}}
    if(N.k==='freecell'&&N.c.length<4)src.forEach(([c,i])=>{const M=cp(N);M.c+=CH(c);M.t[i]={h:0,s:T[i].s.slice(0,-1)};add(M,c,'c')});
  }
  if(N.k==='klondike'){
    // 山札から取れる札
    const A=new Set();if(N.dr===1)for(let i=0;i<N.w.length;i++)A.add(i);else{if(N.p)A.add(N.p-1);for(const s of[N.p,0])for(let q=s;q<N.w.length;){q=Math.min(N.w.length,q+3);A.add(q-1)}}
    A.forEach(j=>{const c=ID(N.w[j]),w=N.w.slice(0,j)+N.w.slice(j+1),mk=()=>{const M=cp(N);M.w=w;M.p=j;return M};
      if(N.f[su(c)]===rk(c)-1){const M=mk();M.f[su(c)]++;add(M,c,'f')}
      for(let i=0;i<n;i++)if(fit(c,i)||(i===em&&rk(c)===13)){const M=mk();M.t[i]={h:T[i].h,s:T[i].s+CH(c)};add(M,c,i===em?'e':tops[i])}});
  }
  if(!sp){
    // 上がりから戻す
    for(let s=0;s<4;s++)if(N.f[s]>(G.SOLVE_FULL?0:2)){const c=s*13+N.f[s]-1;if(safe({f:N.f.map((v,i)=>i===s?v-1:v)},c))continue;for(let i=0;i<n;i++)if(fit(c,i)||(i===em&&N.k==='freecell')){const M=cp(N);M.f[s]--;M.t[i]={h:T[i].h,s:T[i].s+CH(c)};M.m=[{c,to:i===em?'e':tops[i],back:1}];L.push(M)}}
  }
  // 列から列へ
  for(let i=0;i<n;i++){const x=T[i],l=x.s.length;if(!l)continue;
    for(let j=l-1;j>=x.h;j--){const c=ID(x.s[j]);if(j<l-1){const d=ID(x.s[j+1]);if(rk(c)!==rk(d)+1||(sp?su(c)!==su(d):red(c)===red(d)))break;if(N.k==='freecell')break}
      for(let i2=0;i2<n;i2++){if(i2===i)continue;if(!(fit(c,i2)||(i2===em&&(N.k!=='klondike'||rk(c)===13)&&j>0)))continue;
        const M=cp(N);M.t[i]=flip({h:x.h,s:x.s.slice(0,j)});let y={h:T[i2].h,s:T[i2].s+x.s.slice(j)};M.t[i2]=y;
        if(sp)done(M,i2);add(M,c,i2===em?'e':tops[i2],i,j,i2)}}}
  if(sp&&N.w.length&&em<0){const M=cp(N);let w=M.w;M.t=M.t.map(y=>{const c=w[w.length-1];w=w.slice(0,-1);return{h:y.h,s:y.s+c}});M.w=w;for(let i=0;i<n;i++)done(M,i);add(M,-1,'d')}
  return L}
function done(M,i){const y=M.t[i],l=y.s.length;if(l-y.h<13)return;const a=ID(y.s[l-1]);if(rk(a)!==1)return;for(let k=1;k<13;k++)if(ID(y.s[l-1-k])!==a+k)return;M.f[0]++;M.t[i]=flip({h:y.h,s:y.s.slice(0,-13)})}
/* 見込みの点：小さいほど先に調べる */
/* ---- ピラミッド・トライピークス ----
   場：28枚の残り（ビット） 山：めくる順の並び w と、めくり終えた枚数 p、周回 l。手：{f:1}めくる {r:[場所…]} 取る（'w' は山からめくった札） */
const KID={pyramid:Array.from({length:28},(_,i)=>{let r=0;while((r+1)*(r+2)/2<=i)r++;return r===6?[]:[i+r+1,i+r+2]}),tripeaks:Array.from({length:28},(_,i)=>i<3?[3+2*i,4+2*i]:i<9?[i+6+((i-3)>>1),i+7+((i-3)>>1)]:i<18?[i+9,i+10]:[]),golfs:Array.from({length:35},(_,i)=>i%5<4?[i+1]:[])};
G.PYR_KID=KID;
/* ひとりゴルフ：7列×5枚。いちばん手前だけ取れる。状態は、列ごとの残り枚数・山の位置・台の数字 */
function* links(S,cap){
  const rk=c=>c%13+1,C=Array.from({length:7},(_,j)=>S.pyr.slice(j*5,j*5+5)),h0=C.map(a=>a.filter(c=>c!=null).length),D=S.st.slice().reverse().map(rk),wr=!!S.o.wr,near=(a,b)=>{const d=Math.abs(a-b);return d===1||wr&&d===12};
  if(!h0.some(x=>x))return{r:'win',path:[]};const seen=new Set(),B=[];let lo=0,open=0,cnt=0;
  const push=N=>{const k=N.h.join('')+'|'+N.p+'|'+N.t;if(seen.has(k))return;seen.add(k);const b=N.h.reduce((x,y)=>x+y,0)*4+N.p*4;(B[b]=B[b]||[]).push(N);if(b<lo)lo=b;open++};
  push({h:h0,p:0,t:rk(S.w[S.w.length-1]),q:null});
  while(open){while(!B[lo]||!B[lo].length)lo++;const N=B[lo].pop();open--;const K=[];
    for(let j=0;j<7;j++)if(N.h[j]){const i=N.h[j]-1,v=rk(C[j][i]);if(near(v,N.t)){const h=N.h.slice();h[j]--;K.push({h,p:N.p,t:v,a:{r:[j*5+i]}})}}
    if(N.p<D.length)K.push({h:N.h,p:N.p+1,t:D[N.p],a:{f:1}});
    for(const M of K){M.q=N;if(!M.h.some(x=>x)){const o=[];for(let x=M;x.q;x=x.q)o.push(x.a);return{r:'win',path:o.reverse(),n:cnt}}push(M)}
    if(++cnt>=cap)return{r:'?',n:cnt};if(cnt%800===0)yield cnt}
  return{r:'dead',n:cnt}}
function* seek(S,cap){
  if(S.k==='golfs')return yield* links(S,cap);
  const py=S.k==='pyramid',C=S.pyr.map(c=>c==null?-1:c%13+1),KM=KID[S.k].map(a=>a.reduce((m,x)=>m|1<<x,0)),bits=m=>{let n=0;for(;m;m&=m-1)n++;return n};
  let m0=0;C.forEach((r,i)=>{if(r>0)m0|=1<<i});if(!m0)return{r:'win',path:[]};
  const w0=S.w.concat(S.st.slice().reverse()).map(c=>c%13+1),ps=S.o.ps||1,free=m=>{const o=[];for(let i=0;i<28;i++)if(m>>i&1&&!(m&KM[i]))o.push(i);return o};
  /* ピラミッド：相手になる札が全部自分の下に埋まっていたら、もう取れない */
  const under=KID[S.k].map((_,i)=>{const s=new Set(),go=x=>KID[S.k][x].forEach(y=>{if(!s.has(y)){s.add(y);go(y)}});go(i);let m=0;s.forEach(x=>m|=1<<x);return m});
  const hope=(m,w)=>{for(let i=0;i<28;i++){if(!(m>>i&1)||C[i]===13)continue;const t=13-C[i];if(w.includes(t))continue;let ok=false;for(let j=0;j<28&&!ok;j++)if(m>>j&1&&C[j]===t&&!(under[i]>>j&1)&&!(under[j]>>i&1))ok=true;if(!ok)return false}return true};
  const seen=new Set(),B=[];let lo=0,open=0,cnt=0;const ky=N=>py?N.m+'|'+N.p+'|'+N.l+'|'+N.w.join(''):N.m+'|'+N.p+'|'+N.t;
  const push=N=>{const k=ky(N);if(seen.has(k))return;seen.add(k);if(py&&!hope(N.m,N.w))return;const b=Math.min(999,bits(N.m)*(py?6:5)+(py?N.p*.3+N.l*9|0:N.p*3));(B[b]=B[b]||[]).push(N);if(b<lo)lo=b;open++};
  push(py?{m:m0,p:S.w.length,l:S.lap,w:w0,q:null}:{m:m0,p:S.w.length,t:S.w.length?S.w[S.w.length-1]%13+1:0,q:null});
  /* トライピークスの山は並びが変わらないので、枚数だけ持つ */
  const D=S.st.slice().reverse().map(c=>c%13+1),p0=S.w.length;
  while(open){while(!B[lo]||!B[lo].length)lo++;const N=B[lo].pop();open--;const F=free(N.m),K=[];
    if(py){const W=N.p?N.w[N.p-1]:0,cut=()=>({p:N.p-1,l:N.l,w:N.w.slice(0,N.p-1).concat(N.w.slice(N.p))});
      F.forEach((i,x)=>{if(C[i]===13)K.push({m:N.m&~(1<<i),p:N.p,l:N.l,w:N.w,a:{r:[i]}});for(let y=x+1;y<F.length;y++)if(C[i]+C[F[y]]===13)K.push({m:N.m&~(1<<i)&~(1<<F[y]),p:N.p,l:N.l,w:N.w,a:{r:[i,F[y]]}});if(W&&C[i]+W===13)K.push(Object.assign(cut(),{m:N.m&~(1<<i),a:{r:[i,'w']}}))});
      if(W===13)K.push(Object.assign(cut(),{m:N.m,a:{r:['w']}}));
      if(N.p<N.w.length)K.push({m:N.m,p:N.p+1,l:N.l,w:N.w,a:{f:1}});else if(N.l+1<ps&&N.w.length)K.push({m:N.m,p:0,l:N.l+1,w:N.w,a:{f:1}})}
    else{F.forEach(i=>{const d=Math.abs(C[i]-N.t);if(d===1||d===12)K.push({m:N.m&~(1<<i),p:N.p,t:C[i],a:{r:[i]}})});const x=N.p-p0;if(x<D.length)K.push({m:N.m,p:N.p+1,t:D[x],a:{f:1}})}
    for(const M of K){M.q=N;if(!M.m){const o=[];for(let x=M;x.q;x=x.q)o.push(x.a);return{r:'win',path:o.reverse(),n:cnt}}push(M)}
    if(++cnt>=cap)return{r:'?',n:cnt};if(cnt%800===0)yield cnt}
  return{r:'dead',n:cnt}}
function est(N){let v=0;
  if(N.k==='spider'){v=(8-N.f[0])*30+N.w.length*.6;for(const x of N.t){v+=x.h*6;if(!x.s){v-=10;continue}for(let i=Math.max(1,x.h);i<x.s.length;i++){const a=ID(x.s[i-1]),b=ID(x.s[i]);v+=i===x.h?2:a===b+1&&su(a)===su(b)?-1.2:rk(a)===rk(b)+1?2:5}}return v}
  v=(52-N.f[0]-N.f[1]-N.f[2]-N.f[3])*(N.k==='freecell'?2.2:2);
  if(N.k==='klondike'){for(const x of N.t){v+=x.h*5;for(let i=x.h;i<x.s.length;i++){const c=ID(x.s[i]);for(let j=0;j<x.h;j++){const d=ID(x.s[j]);if(su(d)===su(c)&&d<c)v+=.4}}}v+=N.w.length*1.1;return v}
  v+=N.c.length*1.6;for(const x of N.t){if(!x.s){v-=2.5;continue}let m=99;for(let i=0;i<x.s.length;i++){const c=ID(x.s[i]);if(i){const a=ID(x.s[i-1]);if(!(rk(a)===rk(c)+1&&red(a)!==red(c)))v+=1.1}if(rk(c)>m)v+=.9;m=Math.min(m,rk(c))}
    /* 次に上げたい札が埋まっている深さ */
    for(let i=0;i<x.s.length;i++){const c=ID(x.s[i]);if(rk(c)===N.f[su(c)]+1)v+=(x.s.length-1-i)*1.3}}
  return v}
function* search(S,cap){
  if(S.pyr)return yield* seek(S,cap);
  const N=from(S);if(goal(N))return{r:'win',path:[]};
  N.q=null;const seen=new Set([key(N)]),B=[];let lo=0,open=0,cnt=0,cut=false;
  let bs=N,bv=1e9;const back=(x,r)=>{const p=[];for(;x.q;x=x.q)p.push(x.m);return{r,path:p.reverse().flat(),n:cnt}};const push=(M,d)=>{const e=est(M),b=Math.max(0,Math.min(3999,Math.round((e+40)*4+d*.35)));if(e<bv){bv=e;bs=M}(B[b]=B[b]||[]).push(M);if(b<lo)lo=b;open++};N.d=0;push(N,0);
  while(open){while(!B[lo]||!B[lo].length)lo++;const M=B[lo].pop();open--;
    for(const K of kids(M)){const q=key(K);if(seen.has(q))continue;seen.add(q);K.q=M;K.d=M.d+1;
      if(goal(K))return back(K,'win');
      push(K,K.d)}
    /* わからなかったときは、いちばん片づいた所までの道を返す */
    if(++cnt>=cap||seen.size>cap*4)return back(bs,'?');if(cnt%400===0)yield cnt}
  return{r:'dead',n:cnt}}
const solve=(S,cap)=>{const g=search(S,cap||60000);let x;while(!(x=g.next()).done);return x.value};
G.SOLVE={solve,search,from,kids,key};
/* ---- Worker として動くとき ---- 新しい依頼が来たら、前の計算はやめる */
if(typeof document==='undefined'&&typeof G.postMessage==='function'&&typeof G.importScripts==='function'){
  let cur=0;const nap=()=>new Promise(r=>setTimeout(r));
  const go=async(S,cap,id)=>{const g=search(S,cap);let x,t=Date.now();while(!(x=g.next()).done){if(Date.now()-t>25){await nap();if(cur!==id)return null;t=Date.now()}}return x.value};
  G.onmessage=async e=>{const m=e.data,id=cur=m.id;
    if(m.t==='check'){const a=await go(m.S,m.cap,id);if(!a)return;let fw=-1;
      /* 詰みのとき：まだ「前に進む手」がいくつあるか。上がりから戻す手と、列をまるごと空の列へ移すだけの手は数えない */
      if(a.r==='dead'&&!m.S.pyr){const N=from(m.S);fw=kids(N).filter(K=>{const x=K.m[0];return!x.back&&!(x.to==='e'&&x.i!==undefined&&x.j===0&&N.t[x.i].h===0)}).length}
      G.postMessage({id,t:'check',r:a.r,path:a.path||null,fw})}
    /* どこまで戻せば解けるか（H は新しい順の履歴。文字列のまま受け取る） */
    if(m.t==='back'){let lo=0,hi=m.H.length-1,ans=-1;while(lo<=hi){const k=lo+hi>>1,b=await go(JSON.parse(m.H[k]),m.cap,id);if(!b)return;if(b.r==='win'){ans=k;hi=k-1}else lo=k+1}G.postMessage({id,t:'back',k:ans})}
    if(m.t==='pick'){const t0=Date.now();for(let i=0;i<m.L.length&&Date.now()-t0<m.ms;i++){const a=await go(m.L[i],m.cap,id);if(!a)return;if(a.r==='win'){G.postMessage({id,t:'pick',i});return}}G.postMessage({id,t:'pick',i:-1})}}}
})(typeof globalThis!=='undefined'?globalThis:self);
