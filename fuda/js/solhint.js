/* ソリティア（あとから足した種類）のヒント：先を読んで、完成につながる手をさがす。
   plan(局面) は少しずつ進む（yield するたびに画面へ返す）。返すのは {r:'win'|'dead'|'?', path:[{k:前の形, h:見せるヒント}]}
   山札の並びや次に来る札がわからない遊び（悪党など）は、見えない分を何通りも並べかえてためす */
(function(){
'use strict';
const FD=globalThis.FD,{suit,rank,range}=FD,G=FD.solG,top=a=>a[a.length-1],hi=c=>rank(c)===1?14:rank(c),nm=c=>FD.cname(c%100),H={};
const CP={acesup:['p','st'],montecarlo:['g','st'],montana:['g'],thieves:['t','f','w','st'],garden:['t','f','r'],clock:['t','f']};
const dup=(S,F)=>{const o={k:S.k,o:S.o,rd:0,out:[],hand:[]};for(const f of F){const a=S[f];o[f]=f==='t'||f==='f'||f==='p'?a.map(x=>x.slice()):a.slice()}return o};
const cs=a=>String.fromCharCode.apply(null,a.map(c=>c==null?33:c+40));
const KEY={acesup:S=>S.p.map(cs).sort().join('|')+S.st.length,montecarlo:S=>cs(S.g)+S.st.length,montana:S=>cs(S.g),thieves:S=>S.t.map(cs).sort().join('|')+'/'+S.f.map(a=>a.length?suit(top(a))+''+a.length:'').sort().join()+'/'+cs(S.w)+'/'+S.st.length,garden:S=>S.t.map(cs).sort().join('|')+'/'+cs(S.r),clock:S=>S.t.map(cs).sort().join('|')};
/* いま指せる手：{o:手, h:ヒントの見せ方} */
const mvs=(g,S)=>{const A=[];
  if(S.k==='montana'){for(const[k,o]of g.moves(S))A.push({o,h:{c:o.c,t:`${nm(o.c[0])}を、すきまへ`,k:'g'+k}});return A}
  let em=0;const seen=new Set();
  for(const k of g.srcs(S)){em=0;for(const o of g.opts(S,k)){if(o.e){if(em)continue;em=1}if(S.k==='montecarlo'){const q=o.c.slice().sort().join();if(seen.has(q))continue;seen.add(q)}
    const t=o.to,c=o.c;A.push({o,h:{c:S.k==='montecarlo'||t==='x'||t[0]==='f'?c:c,t:t==='x'?`${nm(c[0])}を捨てる`:S.k==='montecarlo'?c.map(nm).join('と')+'を取る':t[0]==='f'?`${nm(c[0])}を土台へ`:o.e?`${nm(c[0])}を空いた列へ`:`${nm(c[0])}を${nm(top(S.t[+t.slice(1)]))}の上へ`,k:S.k==='montecarlo'||t==='x'?null:t}})}}
  const f=g.flip&&g.flip(S);if(f)A.push({o:f,h:{f:S.k==='acesup'?'4枚配る':S.k==='montecarlo'?'すきまをつめる':'山札をめくる'}});return A};
/* 迷わなくていい手（どう進めても損をしない）があれば、それだけを見る */
const sure=(S,L)=>{if(S.k==='acesup')return L.find(m=>m.o.to==='x');if(S.k==='garden')return L.find(m=>{if(!m.o.to||m.o.to[0]!=='f')return false;const r=rank(m.o.c[0]);return S.f.every(a=>a.length>=r-1)});
  if(S.k==='thieves')return L.find(m=>{if(!m.o.to||m.o.to[0]!=='f')return false;const c=m.o.c[0],r=rank(c),s=suit(c);return r<3?r===1||S.f.filter(a=>a.length&&suit(a[0])===s).length>1:S.f.filter(a=>a.length>=r-1&&suit(a[0])===s).length>1})};
/* 見込みの点：小さいほど先に調べる */
const bury=(T,need,w)=>{let v=0;for(const a of T){if(!a.length){v-=w.em;continue}for(let i=0;i<a.length;i++){const c=a[i],r=rank(c);if(need(c))v+=(a.length-1-i)*w.nx;let b=0;for(let j=i+1;j<a.length;j++)if(rank(a[j])>=r||w.su&&suit(a[j])!==suit(c))b++;v+=Math.min(b,w.mx||9)*w.iv}}return v};
let P={garden:{f:1.74,r:1.18,em:2.65,nx:.5,iv:.51,mx:3.4},thieves:{f:7.46,w:2.71,em:2.4,nx:.64,iv:1.09,mx:2.5,su:1}};
const EST={
  acesup:S=>S.p.reduce((v,a)=>v+a.length,0)*2+S.st.length*2.5-S.p.filter(a=>!a.length).length*2-S.p.filter(a=>a.length&&rank(a[0])===1).length*3,
  montecarlo:S=>{let n=S.st.length*2;const L=S.g.filter(c=>c!=null);n+=L.length*2;return n},
  montana(S){let v=0;for(let r=0;r<4;r++){let n=0;const c0=S.g[r*13];if(c0!=null&&rank(c0)===2){n=1;while(n<12&&S.g[r*13+n]===c0+n)n++}v+=(12-n)*3;for(let j=n;j<13;j++){const c=S.g[r*13+j];if(c==null){const l=j?S.g[r*13+j-1]:0;if(j&&(l==null||rank(l)===13))v+=j===12||n+1===j?1:5}else if(rank(c)===13&&j<12)v+=1;if(j&&c!=null&&S.g[r*13+j-1]===c-1)v-=1.2}}return v},
  thieves(S){const n=S.f.reduce((a,x)=>a+x.length,0);const p=P.thieves;return(104-n)*p.f+S.w.length*p.w+bury(S.t,c=>S.f.some(a=>a.length?suit(top(a))===suit(c)&&rank(top(a))===rank(c)-1:rank(c)===1),p)},
  garden(S){const n=S.f.reduce((a,x)=>a+x.length,0);const p=P.garden;return(52-n)*p.f-S.r.length*p.r+bury(S.t,c=>S.f[suit(c)].length===rank(c)-1,p)},
  clock(S){const n=S.f.reduce((a,x)=>a+x.length,0);return(52-n)*2.6+bury(S.t,c=>S.f.some(a=>suit(top(a))===suit(c)&&rank(c)===rank(top(a))%13+1),{em:3,nx:1.6,iv:.5,mx:4})}};
const CAP={acesup:60000,montecarlo:60000,montana:60000,thieves:30000,garden:40000,clock:40000},WD={acesup:0,montecarlo:0,montana:.05,thieves:.1,garden:.17,clock:.15};
function* best(S0,cap){const k=S0.k,g=G[k],F=CP[k],key=KEY[k],est=EST[k],root=dup(S0,F);root.q=null;root.d=0;if(k==='montana')root.rd=0;
  const seen=new Set([key(root)]),B=[];let lo=0,open=0,cnt=0,bs=root,bv=1e9;const push=N=>{const e=est(N),b=Math.max(0,Math.min(4999,Math.round((e+40)*4+N.d*WD[k]*4)));if(e<bv){bv=e;bs=N}(B[b]=B[b]||[]).push(N);if(b<lo)lo=b;open++};push(root);
  const path=(x,r)=>{const o=[];for(;x.q;x=x.q)o.push({k:key(x.q),h:x.h});return{r,path:o.reverse(),n:cnt}};if(g.won(root))return{r:'win',path:[]};
  while(open){while(!B[lo]||!B[lo].length)lo++;const N=B[lo].pop();open--;
    const L=mvs(g,N),su=sure(N,L);for(const m of su?[su]:L){const M=dup(N,F);m.o.go(M);const q=key(M);if(seen.has(q))continue;seen.add(q);M.q=N;M.h=m.h;M.d=N.d+1;if(g.won(M))return path(M,'win');push(M)}
    if(++cnt>=cap)return path(bs,'?');if(cnt%60===0&&(yield cnt))return path(bs,'?')}
  return path(bs,'dead')}
['acesup','montecarlo','montana','thieves','garden','clock'].forEach(k=>H[k]=(S,cap)=>best(S,cap||CAP[k]));
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t}return a};
/* 案をくらべる：少しずつためし、見込みのないものから落としていく */
const avg=c=>c.n?c.s/c.n:-9;
function* race(L,f,ns,keep){let g=0;for(const n of ns){for(let i=0;i<n;i++)for(const c of L){c.s+=f(c);c.n++;if(++g%3===0&&(yield g))return L.sort((a,b)=>avg(b)-avg(a))[0]}L.sort((a,b)=>avg(b)-avg(a));L=L.slice(0,Math.max(2,Math.ceil(L.length*keep)))}return L[0]}
/* ================= 悪党 ================= 部屋の片づけ方を全部ためし、残りの山を何通りも並べかえて、生きのこる割合でくらべる */
const Q={scoundrel:{c:.166,w:.735,r:.11,l:.858},capture:{fa:6.44,hv:2.49,ov:.8,jk:12.5,gv:7.98,gc:.44,sc:7.14,ss:.34,kp:2.45}};
const ty=c=>{const s=suit(c);return s%3===0?0:s},/* 0 魔物 1 薬 2 武器 */ scV=(hp,wp,lim,rest)=>{if(hp<=0)return-500;const q=Q.scoundrel;let v=hp+wp*q.w;for(const m of rest)v+=(m<=lim?Math.min(wp,m):0)*q.c;return v};
/* 1部屋ぶんの片づけ方。cb(体力,武器,上限,残った札,手順) */
function scRoom(room,N,hp,wp,lim,pot,cb,seq){const go=(R,n,hp,wp,lim,pot,q)=>{if(hp<=0||!n||!R.length){cb(hp,wp,lim,R,q);return}
    for(let i=0;i<R.length;i++){const c=R[i],v=hi(c),t=ty(c),r=R.slice(0,i).concat(R.slice(i+1));if(t===2)go(r,n-1,hp,v,99,pot,seq?q.concat([[c,0]]):q);else if(t===1)go(r,n-1,pot?hp:Math.min(20,hp+v),wp,lim,1,seq?q.concat([[c,0]]):q);
      else{if(wp&&v<=lim)go(r,n-1,hp-Math.max(0,v-wp),wp,v,pot,seq?q.concat([[c,1]]):q);if(!wp||v>lim||v<6||seq||wp>=8&&lim>v+3)go(r,n-1,hp-v,wp,lim,pot,seq?q.concat([[c,2]]):q)}}};go(room,N,hp,wp,lim,pot,[])}
function scSim(room,st,hp,wp,lim,ran){/* st は後ろから引く */
  for(;;){const last=!st.length,N=last?room.length:3;let b=null,bv=-1e9;const mon=[];for(const c of st)if(ty(c)===0)mon.push(hi(c));scRoom(room,N,hp,wp,lim,0,(h,w,l,R)=>{const v=scV(h,w,l,mon)-(R.length&&ty(R[0])===0?hi(R[0])*Q.scoundrel.l:0);if(v>bv){bv=v;b=[h,w,l,R]}},0);
    if(!ran&&!last&&room.length===4&&st.length>=4&&bv<scV(hp,wp,lim,mon)-Q.scoundrel.r){st=room.concat(st);room=[st.pop(),st.pop(),st.pop(),st.pop()];ran=1;continue}
    [hp,wp,lim,room]=b;if(hp<=0){let d=0;for(const c of st)d+=ty(c)===0?1:0;return-d/26}if(!st.length&&!room.length)return 1+hp/40;ran=0;room=room.slice();while(room.length<4&&st.length)room.push(st.pop())}}
H.scoundrel=function*(S,sims){const room=S.room.filter(c=>c!=null),hp=S.hp,wp=S.wp==null?0:hi(S.wp),lim=S.wp==null?0:S.wk.length?hi(top(S.wk)):99,last=!S.st.length,N=last?room.length:3-S.n,C=new Map(),mon=S.st.filter(c=>ty(c)===0).map(hi);
  scRoom(room,N,hp,wp,lim,S.pot,(h,w,l,R,q)=>{const k=[h,w,l,R.join()].join('/');if(!C.has(k))C.set(k,{v:scV(h,w,l,mon)-(R.length&&ty(R[0])===0?hi(R[0])*Q.scoundrel.l:0),h,w,l,R,q,s:0,n:0})},1);
  let L=[...C.values()].sort((a,b)=>b.v-a.v).slice(0,10);if(!S.ran&&!S.n&&room.length===4)L.push({run:1,s:0,n:0});
  const f=c=>{const st=shuf(S.st.slice());if(c.run){const s2=room.concat(st),r=[s2.pop(),s2.pop(),s2.pop(),s2.pop()].filter(x=>x!=null);return scSim(r,s2,hp,wp,lim,1)}if(c.h<=0)return-1;if(!st.length&&!c.R.length)return 1+c.h/40;const r=c.R.slice();while(r.length<4&&st.length)r.push(st.pop());return scSim(r,st,c.h,c.w,c.l,0)};
  const b=yield* race(L,f,sims?[sims,sims]:[40,80,160],.34);if(b.run)return{r:'mc',path:[{k:KEY.scoundrel(S),h:{f:'この部屋を避ける',b:'x:run'}}],p:b.s/b.n};
  const[c,m]=b.q[0];return{r:'mc',p:b.s/b.n,path:[{k:KEY.scoundrel(S),h:{c:[c],k:m===1?'wp':m===2?'fist':null,t:m===1?`${nm(c)}を武器でたおす`:m===2?`${nm(c)}を素手でたおす`:ty(c)===2?`${nm(c)}を武器にする`:S.pot?`${nm(c)}を片づける（体力はもどらない）`:`${nm(c)}の薬を飲む`}}]}};
KEY.scoundrel=S=>S.mv+'/'+cs(S.room)+S.hp;
/* ================= カードキャプチャー ================= 敵の山と自分の山を並べかえて、決まった指し方で最後まで遊んでみる */
const CJ=c=>c%100>=52,cF=c=>!CJ(c)&&hi(c)>10,cv=c=>CJ(c)?Q.capture.jk:hi(c);
const cSum=p=>{let n=0,m=0,j=0;for(const c of p)if(CJ(c))j++;else{n+=hi(c);if(hi(c)>m)m=hi(c)}return m?n+j*m:-1};
/* 取り方：同じマークの札とジョーカーの組み合わせのうち、むだの少ないもの */
function cCaps(hand,row){const O=[],J=hand.filter(CJ);row.forEach((t,i)=>{if(t==null)return;const N=hand.filter(c=>!CJ(c)&&suit(c)===suit(t));let b=null,bw=1e9;for(let m=1;m<1<<N.length;m++){const a=N.filter((_,k)=>m>>k&1);for(let j=0;j<=J.length;j++){const u=a.concat(J.slice(0,j));if(cSum(u)>=hi(t)){const w=j*50+a.length*3+cSum(a);if(w<bw){bw=w;b=u}break}}}if(b)O.push({t:'cap',i,u:b})});return O}
const cVal=(C,o)=>{const q=Q.capture;if(o.t==='cap'){const t=C.row[o.i];return hi(t)*q.hv+(cF(t)?q.fa:0)-o.u.length*q.ov-o.u.filter(CJ).length*q.jk+(o.i===3?1:0)+(cF(t)&&o.i>=2?3:0)}if(o.t==='give')return-q.gv-cv(o.u[0])*q.gc;return-q.sc-(cv(o.u[0])+cv(o.u[1]))*q.ss};
function cOpts(C){const L=cCaps(C.hand,C.row),h=C.hand.slice().sort((a,b)=>cv(a)-cv(b)),r=[3,2,1,0].find(i=>C.row[i]!=null);if(h.length&&r!=null){const g=h.find(c=>!cF(c));if(g!=null&&!cF(C.row[r]))L.push({t:'give',i:r,u:[g]})}const f=h.filter(c=>!cF(c));if(f.length>1)for(let i=3;i>=0;i--)if(C.row[i]!=null&&cF(C.row[i])){L.push({t:'sac',i,u:[f[0],f[1]]});break}return L}
const cCp=C=>({row:C.row.slice(),ed:C.ed.slice(),pd:C.pd.slice(),dis:C.dis.slice(),hand:C.hand.slice(),dead:0});
const cDraw=C=>{while(C.hand.length<4){if(!C.pd.length){if(!C.dis.length)break;C.pd=shuf(C.dis);C.dis=[]}C.hand.push(C.pd.pop())}if(!C.hand.length)C.dead=1};
/* 1手進めて、列をつめる。1＝全部取った */
function cDo(C,o){C.hand=C.hand.filter(c=>!o.u.includes(c));const t=C.row[o.i];C.row[o.i]=null;if(o.t==='cap')C.dis.push(...o.u,t);else if(o.t==='sac')C.ed.unshift(t);if(o.t!=='cap'&&o.u.some(cF)||o.t==='give'&&cF(t)){C.dead=1;return 0}
  const L=C.row.filter(c=>c!=null);while(L.length<4&&C.ed.length)L.unshift(C.ed.pop());while(L.length<4)L.unshift(null);C.row=L;return L.every(c=>c==null)?1:0}
/* 捨てる札を決める：取れる敵があれば、その札とジョーカーを残す。なければ、いちばん届きそうなマークを残す */
function cKeep(C){const q=Q.capture,O=cCaps(C.hand,C.row);let b=null,bv=-1e9;for(const o of O){const v=cVal(C,o);if(v>bv){bv=v;b=o}}if(b&&bv>q.kp)return c=>CJ(c)||b.u.includes(c);
  let s0=-1,sv=-1e9;for(let s=0;s<4;s++){const a=C.hand.filter(c=>!CJ(c)&&suit(c)===s);if(!a.length)continue;const S=a.reduce((x,c)=>x+hi(c),0);for(const t of C.row)if(t!=null&&suit(t)===s){const v=Math.min(1,S/hi(t))*6+hi(t)*.3;if(v>sv){sv=v;s0=s}}}return c=>CJ(c)||suit(c)===s0}
function cSim(C,dis){for(let n=0;n<160;n++){if(dis){const k=cKeep(C),d=C.hand.filter(c=>!k(c));C.hand=C.hand.filter(k);C.dis.push(...d);cDraw(C);if(C.dead)break}dis=1;let b=null,bv=-1e9;for(const o of cOpts(C)){const v=cVal(C,o);if(v>bv){bv=v;b=o}}if(!b)break;if(cDo(C,b))return 1;if(C.dead)break;if(!C.hand.length){cDraw(C);dis=0}}
  let n=0;for(const c of C.ed)if(cF(c))n++;for(const c of C.row)if(c!=null&&cF(c))n++;return-n/40}

H.capture=function*(S,sims){const k=KEY.capture(S),C0={row:S.row,ed:S.ed,pd:S.pd,dis:S.dis,hand:S.hand},mk=()=>{const C=cCp(C0);shuf(C.ed);shuf(C.pd);return C},ns=sims?[sims,sims]:[16,40,80];
  if(S.phase==='dis'){const L=[];for(let m=0;m<1<<S.hand.length;m++){const d=S.hand.filter((_,i)=>m>>i&1);if(d.length>1&&d.every(CJ))continue;L.push({d,s:0,n:0})}
    const b=yield* race(L,c=>{const C=mk();C.hand=C.hand.filter(x=>!c.d.includes(x));C.dis.push(...c.d);cDraw(C);return C.dead?-1:cSim(C,0)},ns,.3);return{r:'mc',p:b.s/b.n,path:[{k,h:b.d.length?{c:b.d,b:'x:draw',t:`${b.d.map(nm).join('・')}を捨てて引く`}:{b:'x:draw',f:'捨てずに「このまま引く」'}}]}}
  const L=cOpts(C0),h=S.hand.filter(c=>!cF(c)).sort((a,b)=>cv(a)-cv(b));/* 弱い札から2通りずつ、別の選び方も入れる */const r=[3,2,1,0].find(i=>S.row[i]!=null);if(r!=null&&!cF(S.row[r])&&h[1]!=null)L.push({t:'give',i:r,u:[h[1]]});if(h.length>1)S.row.forEach((t,i)=>{if(t!=null&&cF(t)&&!L.some(o=>o.t==='sac'&&o.i===i))L.push({t:'sac',i,u:[h[0],h[1]]})});
  L.forEach(o=>{o.s=0;o.n=0});if(!L.length)return{r:'dead',path:[]};
  const b=yield* race(L,o=>{const C=mk(),w=cDo(C,o);if(w)return 1;if(C.dead)return-1;if(!C.hand.length)cDraw(C);else return cSim(C,1);return C.dead?-1:cSim(C,0)},ns,.4),t=S.row[b.i],u=b.u.map(nm);
  return{r:'mc',p:b.s/b.n,path:[{k,h:b.t==='cap'?{c:b.u.concat(t),tap:b.u.map(c=>'h'+c).concat('e'+b.i),t:`${u.join('・')}で${nm(t)}を取る`}:b.t==='give'?{c:[b.u[0],t],tap:['h'+b.u[0]],b:'x:give',t:`${u[0]}を選んで「取らせる」`}:{c:b.u.concat(t),tap:b.u.map(c=>'h'+c),b:'x:sac',then:'e'+b.i,t:`${u.join('と')}を選んで「犠牲にする」、${nm(t)}を山の下へ`}}]}};
KEY.capture=S=>S.mv+S.phase+cs(S.hand)+cs(S.row);

/* ================= ファンタスティック4 ================= エネミー・ターンを何通りもためす */
const FK=[];for(let r=0;r<7;r++)for(let c=0;c<=r;c++){const k=(r+1)*(r+2)/2+c;FK.push(r<6?1<<k|1<<k+1:0)}
const fJ=c=>c>=52,fv=c=>fJ(c)?0:hi(c);
const fOpen=(E)=>{const o=[];for(let i=0;i<28;i++)if(E>>i&1&&!(E&FK[i]))o.push(i);return o};
/* このターンの攻撃を全部ためす。val＝取った札の値打ち。返すのは、いちばんよい順番 */
function fAtk(p,ev,E,used,w){let bs=null,bv=-1e9;const go=(E,u,v,q)=>{if(v>bv){bv=v;bs={E,q,v}}const fr=[];for(let i=0;i<4;i++)if(p[i]!=null&&!(u>>i&1))fr.push(i);if(!fr.length||!E)return;const O=fOpen(E);
    for(let m=1;m<1<<fr.length;m++){let s=0,j=0,b=0,n=0;for(let k=0;k<fr.length;k++)if(m>>k&1){const c=p[fr[k]];b|=1<<fr[k];n++;if(fJ(c))j=1;else s+=hi(c)}if(j&&n>1)continue;let t1=-1,tv=0;
      for(const i of O){const x=ev[i];if(j?x===14:x>s)continue;const z=x+(FK_UP[i]||0)*w.u;if(z>tv){tv=z;t1=i}}if(t1<0)continue;go(E&~(1<<t1),u|b,v+w.c+ev[t1]*w.v,q.concat([[b,t1]]))}};go(E,used,0,[]);return bs}
const FK_UP=FK.map((_,i)=>{let n=0;for(let j=0;j<28;j++)if(FK[j]>>i&1)n++;return n});
const fPool=(m,bag,nx)=>m===1?bag:m===2?[nx]:[0,1,2,3];
Q.fantastic4={c:8,v:.73,u:.84,k:.5,j:1.13};
/* 空いた所へ入れる札をえらぶ。次に引かれるマークのうち、失う分が少なく、取れる札が多いもの */
function fFill(p,h,ev,E,pool,rnd){const em=[0,1,2,3].filter(i=>p[i]==null),n=Math.min(em.length,h.length),q=Q.fantastic4;if(!n)return[];let b=[],bv=-1e9;const T=rnd||10;
  for(let t=0;t<T;t++){const a=shuf(h.slice()).slice(0,n);const P=p.slice();a.forEach((c,i)=>P[em[i]]=c);const r=fAtk(P,ev,E,0,q);let ls=0;for(const c of P)if(c!=null)ls+=(fJ(c)?q.j+7:fv(c))*(fJ(c)?1:pool.includes(suit(c))?1/pool.length:0);const v=(r?r.v:0)-ls*q.k;if(v>bv){bv=v;b=a}}return b}
const fLost=(p,h,ev,E)=>{const a=p.filter(c=>c!=null).concat(h);if(!a.length)return true;let mn=99,nA=99;for(const i of fOpen(E)){if(ev[i]<mn)mn=ev[i];if(ev[i]<14)nA=1}const t=a.map(fv).sort((x,y)=>y-x).slice(0,4).reduce((x,y)=>x+y,0);return mn>t&&!(a.some(fJ)&&nA===1)};
/* エネミー・ターンのあと、最後まで遊ぶ */
function fSim(p,h,ev,E,m,bag,nx,at){p=p.slice();h=h.slice();let T=0;for(;T<60;T++){if(!at){/* 敵 */const P=fPool(m,bag,nx),s=P[Math.random()*P.length|0];if(m===2)nx=Math.random()*4|0;if(m===1){bag=bag.filter(x=>x!==s);if(!bag.length)bag=[0,1,2,3]}for(let i=0;i<4;i++)if(p[i]!=null&&(fJ(p[i])||suit(p[i])===s))p[i]=null;if(fLost(p,h,ev,E))break;
      const a=fFill(p,h,ev,E,fPool(m,bag,nx),8);for(const c of a){p[p.indexOf(null)]=c;h.splice(h.indexOf(c),1)}}at=0;
    const r=fAtk(p,ev,E,0,Q.fantastic4);if(r&&r.q.length){E=r.E;if(!E)return 1}else if(h.length){/* 編成：いちばん弱い仲間を、強い手札と替える */let i=-1,lo=99;p.forEach((c,k)=>{if(c!=null&&fv(c)<lo){lo=fv(c);i=k}});const c=h.reduce((a,b)=>fv(b)>fv(a)?b:a);if(i<0||fv(c)<=lo)break;h.splice(h.indexOf(c),1,p[i]);p[i]=c}else break}
  let n=0;for(let i=0;i<28;i++)n+=E>>i&1;return-n/60}
H.fantastic4=function*(S,sims){const k0=KEY.fantastic4(S),m=S.o.m||0,ev=S.e.map(c=>c==null?0:fv(c));let E=0;S.e.forEach((c,i)=>{if(c!=null)E|=1<<i});const h=S.h,p=S.p,end={b:'x:end',f:'「ターン終了」'},ns=sims?[sims,sims]:[14,30,70],P1=L=>({r:'mc',path:L});
  if(S.phase==='refill'){const em=[0,1,2,3].filter(i=>p[i]==null),pool=fPool(m,S.bag,S.next),M=new Map();const add=a=>{const k=a.slice().sort((x,y)=>x-y).join();if(!M.has(k))M.set(k,{a,s:0,n:0})};
    if(!em.length||!h.length)return P1([{k:k0,h:{b:'x:fill',f:'この顔ぶれで「決定」'}}]);for(let i=0;i<14;i++)add(fFill(p,h,ev,E,pool,6));const n=Math.min(em.length,h.length);for(let i=0;i<10;i++)add(shuf(h.slice()).slice(0,n));if(p.some(c=>c!=null))for(let j=0;j<n;j++)add(fFill(p,h,ev,E,pool,8).slice(0,j));
    const b=yield* race([...M.values()].filter(x=>x.a.length||p.some(c=>c!=null)),c=>{const q=p.slice(),g=h.filter(x=>!c.a.includes(x));c.a.forEach((x,i)=>q[em[i]]=x);return fSim(q,g,ev,E,m,S.bag,S.next,1)},ns,.3);
    /* 手札を1枚ずつ入れて、最後に「決定」 */
    const o=[];let hh=h.slice(),pp=p.slice(),mv=S.mv;const kk=()=>KEY.fantastic4({mv,phase:'refill',p:pp,h:hh,e:S.e,used:S.used});for(const c of b.a){o.push({k:kk(),h:{c:[c],tap:['h'+c],t:`${nm(c)}をパーティに入れる`}});hh=hh.filter(x=>x!==c);pp=pp.slice();pp[pp.indexOf(null)]=c;mv++}o.push({k:kk(),h:{b:'x:fill',f:'この顔ぶれで「決定」'}});return{r:'mc',p:b.s/b.n,path:o}}
  /* 攻撃：重みを変えた案と、少しだけ攻撃する案、編成する案をくらべる */
  const used=S.used.reduce((a,u,i)=>a|(u?1<<i:0),0),M=new Map(),add=(E2,q,sw)=>{const k=E2+'/'+(sw?sw.join():'');if(!M.has(k))M.set(k,{E:E2,q,sw,s:0,n:0})};
  for(const w of[Q.fantastic4,{c:4,v:0,u:0},{c:0,v:1,u:0},{c:4,v:.2,u:2},{c:1,v:1,u:1},{c:6,v:.5,u:-1}]){const r=fAtk(p,ev,E,used,w);if(r&&r.q.length)add(r.E,r.q)}if(S.hit)add(E,[]);
  if(!S.hit&&h.length){const pool=fPool(m,S.bag,S.next);p.forEach((c,i)=>{if(c==null)return;const g=h.filter(x=>fv(x)>fv(c)||!pool.includes(suit(x))&&!fJ(x)).sort((a,b)=>fv(b)-fv(a));if(g.length)add(E,[],[i,g[0]])})}
  if(!M.size)return P1(S.hit||!h.length?[{k:k0,h:end}]:[{k:k0,h:{b:'x:form',f:'「編成」で、手札と入れ替える'}}]);
  const b=yield* race([...M.values()],c=>{if(!c.E)return 1;let q=p,g=h;if(c.sw){q=p.slice();g=h.filter(x=>x!==c.sw[1]).concat(p[c.sw[0]]);q[c.sw[0]]=c.sw[1]}return fSim(q,g,ev,c.E,m,S.bag,S.next,0)},ns,.4);
  if(b.sw)return{r:'mc',p:b.s/b.n,path:[{k:k0,h:{c:[p[b.sw[0]],b.sw[1]],pre:'x:form',tap:['h'+b.sw[1],'p'+b.sw[0]],b:'x:swap',t:`「編成」で、${nm(p[b.sw[0]])}を${nm(b.sw[1])}と入れ替える`}}]};
  const o=[];let e=S.e.slice(),u=S.used.slice(),mv=S.mv;const kk=()=>KEY.fantastic4({mv,phase:'play',p,h,e,used:u});for(const[bits,t]of b.q){const sel=[0,1,2,3].filter(i=>bits>>i&1);o.push({k:kk(),h:{c:sel.map(i=>p[i]).concat(e[t]),tap:sel.map(i=>'p'+i).concat('e'+t),t:`${sel.map(i=>nm(p[i])).join('＋')}で、${nm(e[t])}を取る`}});e=e.slice();e[t]=null;u=u.slice();sel.forEach(i=>u[i]=1);mv++}
  if(b.E)o.push({k:kk(),h:end});return{r:'mc',p:b.s/b.n,path:o}};
KEY.fantastic4=S=>S.mv+S.phase+cs(S.p)+S.h.length+S.e.filter(c=>c!=null).length+S.used.map(u=>u?1:0).join('');
/* 「解ける配りだけ」：解ける並びが出るまで配りなおす */
const old=FD.solDeal;FD.solDeal=(k,o)=>!H[k]||!o.sure?old(k,o):new Promise(ok=>{const t0=performance.now(),nw=()=>FD.solX[k](o,(Math.random()*2**31)|0);let S=nw(),it=H[k](S,15000);const f=()=>{const a=performance.now();while(performance.now()-a<14){const r=it.next();if(r.done){if(r.value.r==='win'){ok(S);return}if(a-t0>4000){S.un=1;ok(S);return}S=nw();it=H[k](S,15000)}}setTimeout(f)};f()});
FD.solPlan=H;FD.solP=P;FD.solSim={sc:scSim,cc:cSim,cDraw,f4:fSim};FD.solQ=Q;FD.solWD=WD;FD.solPlanKey=KEY;
})();
