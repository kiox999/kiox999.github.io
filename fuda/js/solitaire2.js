/* ひとり遊び その2：モンテカルロ・四十人の盗賊・フラワーガーデン・エースアップ・モンタナ・グランドファーザーズ・クロック
   札をタップすると、行き先が1つならそのまま動く。いくつかあるときは、札が選ばれて、行き先が光る */
(function(){
'use strict';
const FD=globalThis.FD,{suit,rank,range,shuffle,btn}=FD,U=FD.solU,TL=U.TL,top=a=>a[a.length-1],id=c=>c%100,hi=c=>rank(c)===1?14:rank(c),nm=c=>FD.cname(id(c));
const mk=(k,o,seed,x)=>Object.assign({k,o,seed,mv:0,t0:0,t:[],f:[],w:[],st:[],cell:[],done:[]},x);
/* 列を下へずらして重ねる。長いときは、すきまをつめる */
const fan=(n,maxV,step)=>{const need=1+(n-1)*step;return need>maxV&&n>1?Math.max(.12,(maxV-1)/(n-1)):step};
const G={};

/* ================= エースアップ ================= 同じマークの弱いほうを捨てて、Aの4枚だけ残す */
const auRm=(S,i)=>{const c=top(S.p[i]);return c!=null&&S.p.some((a,j)=>j!==i&&a.length&&suit(top(a))===suit(c)&&hi(top(a))>hi(c))};
G.acesup={name:'エースアップ',op:[TL(5)],
  deal(o,seed){const d=shuffle({rs:seed},range(52));return mk('acesup',o,seed,{p:range(4,()=>[d.pop()]),st:d,out:[]})},
  grid:()=>({w:5.3,h:4.3,max:104}),stock:()=>[4.3,0],
  srcs:S=>range(4).filter(i=>S.p[i].length).map(i=>'p'+i),
  opts(S,k){if(k[0]!=='p')return[];const i=+k[1],a=S.p[i],c=top(a);if(c==null)return[];if(auRm(S,i))return[{to:'x',c:[c],go(S){S.out.push(S.p[i].pop())}}];
    return a.length>1?range(4).filter(j=>!S.p[j].length).map(j=>({to:'p'+j,e:1,c:[c],go(S){S.p[j].push(S.p[i].pop())}})):[]},
  flip:S=>S.st.length?{t:'配る',go(S){S.p.forEach(a=>{if(S.st.length)a.push(S.st.pop())})}}:null,
  won:S=>!S.st.length&&S.p.every(a=>a.length===1&&rank(a[0])===1),
  btn:S=>btn('s:deal',`4枚配る（あと${S.st.length/4}回）`,'',!S.st.length),
  lay(S,D){const C=[],L=[],mv=D.hv-.05;S.p.forEach((a,i)=>{L.push({x:i,y:0,k:'p'+i});const st=fan(a.length,mv,.3);a.forEach((c,j)=>C.push({c,x:i,y:j*st,u:1,s:j===a.length-1?'p'+i:null,d:'p'+i}))});
    L.push({x:4.3,y:0,k:'st',b:1},{x:4.3,y:1.15,t:'捨'});S.st.forEach(c=>C.push({c,x:4.3,y:0,u:0,s:'st'}));S.out.forEach(c=>C.push({c,x:4.3,y:1.15,u:1,dim:1}));return{C,L}},
  hint(S){const R=range(4).filter(i=>auRm(S,i));if(R.length)return{c:[top(S.p[R[0]])],t:`${nm(top(S.p[R[0]]))}を捨てる`};
    const e=S.p.findIndex(a=>!a.length);if(e>=0){let b=-1,bs=-1;S.p.forEach((a,i)=>{if(a.length<2)return;const c=top(a),u=a[a.length-2],v=(rank(c)===1?50:0)+(S.p.some((x,j)=>j!==i&&x.length&&suit(top(x))===suit(u)&&top(x)!==c)?20:0)+hi(c);if(v>bs){bs=v;b=i}});if(b>=0)return{c:[top(S.p[b])],t:`${nm(top(S.p[b]))}を空いた列へ`}}
    return S.st.length?{f:'4枚配る'}:null}};

/* ================= モンテカルロ ================= となり合う同じ数字を、2枚ずつ取る */
const mcAdj=(a,b)=>a!==b&&Math.abs((a/5|0)-(b/5|0))<2&&Math.abs(a%5-b%5)<2;
const mcPack=S=>{const L=S.g.filter(c=>c!=null);if(L.length===25)return null;const st=S.st.slice(),g=L.slice();while(g.length<25&&st.length)g.push(st.pop());while(g.length<25)g.push(null);return g.every((c,i)=>c===S.g[i])?null:{g,st}};
G.montecarlo={name:'モンテカルロ',op:[TL(10)],
  deal(o,seed){const d=shuffle({rs:seed},range(52));return mk('montecarlo',o,seed,{g:d.splice(0,25),st:d,out:[]})},
  grid:(S,W)=>W<560?{w:5,h:6.5,max:104}:{w:6.3,h:5.3,max:104},stock:(S,D)=>D.nar?[4,5.4]:[5.3,0],
  srcs:S=>range(25).filter(i=>S.g[i]!=null).map(i=>'g'+i),
  opts(S,k){if(k[0]!=='g')return[];const i=+k.slice(1),c=S.g[i];if(c==null)return[];return range(25).filter(j=>S.g[j]!=null&&mcAdj(i,j)&&rank(S.g[j])===rank(c)).map(j=>({to:'g'+j,c:[c,S.g[j]],go(S){S.out.push(S.g[i],S.g[j]);S.g[i]=S.g[j]=null}}))},
  flip(S){const p=mcPack(S);return p?{t:'つめる',go(S){S.g=p.g;S.st=p.st}}:null},
  won:S=>S.g.every(c=>c==null)&&!S.st.length,
  btn:S=>btn('s:deal',`すきまをつめる（山札 ${S.st.length}）`,S.g.some(c=>c==null)&&!G.montecarlo.srcs(S).some(k=>G.montecarlo.opts(S,k).length)?'pri':'',!mcPack(S)),
  lay(S,D){const C=[],L=[],[sx,sy]=this.stock(S,D),ox=D.nar?2.6:5.3,oy=D.nar?5.4:1.15;S.g.forEach((c,i)=>{const x=i%5,y=(i/5|0)*1.06;L.push({x,y});if(c!=null)C.push({c,x,y,u:1,s:'g'+i,d:'g'+i})});
    L.push({x:sx,y:sy,k:'st',b:1},{x:ox,y:oy,t:'取'});S.st.forEach(c=>C.push({c,x:sx,y:sy,u:0,s:'st'}));S.out.forEach(c=>C.push({c,x:ox,y:oy,u:1,dim:1}));return{C,L}},
  hint(S){for(const k of this.srcs(S)){const o=this.opts(S,k)[0];if(o)return{c:o.c,t:o.c.map(nm).join('と')+'を取る'}}return mcPack(S)?{f:'すきまをつめる'}:null}};

/* ================= モンタナ ================= 4列を、マークごとに2からKまで並べる */
const mnPre=(S,r)=>{const c=S.g[r*13];if(c==null||rank(c)!==2)return 0;let n=1;while(n<12&&S.g[r*13+n]===c+n)n++;return n};
const mnNeed=(S,i)=>{if(i%13===0)return-2;const l=S.g[i-1];return l==null||rank(l)===13?-1:l+1};
G.montana={name:'モンタナ',op:[{k:'rd',l:'まぜなおし',c:[[2,'2回'],[3,'3回'],[5,'5回']],d:2},TL(15)],
  deal(o,seed){const d=shuffle({rs:seed},range(52));return mk('montana',o,seed,{g:d.map(c=>rank(c)===1?null:c),rd:o.rd||2})},
  grid:(S,W)=>W<640?{w:4,h:5.05,max:112,tr:1}:{w:13,h:4.25,max:100},stock:(S,D)=>D.tr?[1.5,2]:[6,1.6],
  srcs:S=>range(52).filter(i=>S.g[i]!=null).map(i=>'g'+i),
  mv:(i,k)=>({to:'g'+k,c:[],go(S){S.g[k]=S.g[i];S.g[i]=null}}),
  opts(S,key){if(key[0]!=='g')return[];const i=+key.slice(1),c=S.g[i],O=[];
    if(c==null){const n=mnNeed(S,i);if(n===-1)return[];range(52).forEach(k=>{const x=S.g[k];if(x!=null&&(n===-2?rank(x)===2&&k%13!==0:x===n))O.push(Object.assign(this.mv(k,i),{to:'g'+k,c:[x]}))});return O}
    range(52).forEach(k=>{if(S.g[k]!=null)return;const n=mnNeed(S,k);if(n===c||n===-2&&rank(c)===2&&i%13!==0)O.push(Object.assign(this.mv(i,k),{c:[c]}))});return O},
  flip(S){if(!S.rd)return null;return{t:'まぜなおす',go(S){const n=range(4,r=>mnPre(S,r)),pool=shuffle({rs:S.seed+S.mv*31+S.rd},S.g.filter((c,i)=>c!=null&&i%13>=n[i/13|0])),g=[];range(4).forEach(r=>range(13).forEach(j=>g.push(j<n[r]?S.g[r*13+j]:j===n[r]?null:pool.pop())));S.g=g;S.rd--}}},
  won:S=>range(4).every(r=>mnPre(S,r)===12),
  btn:S=>btn('s:deal',`まぜなおす（あと${S.rd}回）`,S.rd&&!G.montana.moves(S).length?'pri':'',!S.rd),
  moves(S){const O=[];range(52).forEach(k=>{if(S.g[k]==null)this.opts(S,'g'+k).forEach(o=>O.push([k,o]))});return O},
  lay(S,D){const C=[],L=[],P=i=>D.tr?[i/13|0,(i%13)*.3375]:[i%13,(i/13|0)*1.06],n=range(4,r=>mnPre(S,r));S.g.forEach((c,i)=>{const[x,y]=P(i);if(c==null)L.push({x,y,k:'g'+i,z:D.tr?i%13+1:0,gap:1});else C.push({c,x,y,u:1,s:'g'+i,d:'g'+i,z:D.tr?(i%13+1)*2:0,ok:i%13<n[i/13|0]})});return{C,L}},
  hint(S){const M=this.moves(S),n=range(4,r=>mnPre(S,r));if(!M.length)return S.rd?{f:'まぜなおす'}:null;
    let b=M[0],bs=-9;M.forEach(m=>{const k=m[0],r=k/13|0,j=k%13,c=m[1].c[0],from=+m[1].to.slice(1);let v=j===n[r]?10:j===0?4:0;if(rank(c)===13)v-=1;if(from%13<n[from/13|0])v-=20;if(v>bs){bs=v;b=m}});return{c:b[1].c,t:`${nm(b[1].c[0])}を、すきまへ`,k:'g'+b[0]}}};

/* ================= 土台に積んでいくもの（共通） ================= */
const tSrc=S=>range(S.t.length).filter(i=>S.t[i].length).map(i=>'t'+i);
const tOpts=(S,c,from,ok,pop)=>{const O=[];S.t.forEach((a,i)=>{if('t'+i===from)return;if(a.length?ok(top(a),c):true)O.push({to:'t'+i,e:a.length?0:1,c:[c],go(S){pop(S);S.t[i].push(c)}})});return O.sort((a,b)=>a.e-b.e)};
const tLay=(S,D,C,L,y0,maxV,step,x0=0)=>S.t.forEach((a,i)=>{L.push({x:x0+i,y:y0,k:'t'+i});const st=fan(a.length,maxV,step);a.forEach((c,j)=>C.push({c,x:x0+i,y:y0+j*st,u:1,s:j===a.length-1?'t'+i:null,d:'t'+i}))});
/* おすすめ：土台へ → 札のある列へ → 山札 → 空いた列へ */
function fHint(g,S,seen){const A=[];g.srcs(S).forEach(k=>g.opts(S,k).forEach(o=>A.push([k,o])));const f=A.find(x=>x[1].to[0]==='f');if(f)return{c:f[1].c,t:`${nm(f[1].c[0])}を土台へ`};
  const fresh=x=>{const Q=JSON.parse(JSON.stringify(S));x[1].go(Q);return!seen.has(JSON.stringify([Q.t,Q.f.map(a=>a.length),Q.w.length,(Q.r||[]).length]))};
  const a=A.find(x=>x[0][0]==='t'&&!x[1].e&&fresh(x))||A.find(x=>x[0][0]!=='t'&&!x[1].e);if(a)return{c:a[1].c,t:`${nm(a[1].c[0])}を${nm(top(S.t[+a[1].to.slice(1)]))}の上へ`,k:a[1].to};
  if(g.flip&&g.flip(S))return{f:'山札をめくる'};const e=A.find(x=>x[1].e&&fresh(x));return e?{c:e[1].c,t:`${nm(e[1].c[0])}を空いた列へ`}:null}

/* ---- 四十人の盗賊 ---- 2組104枚。同じマークで1つ小さい札を重ねる。動かせるのは1枚ずつ */
const thF=(S,c)=>rank(c)===1?S.f.findIndex(a=>!a.length):S.f.findIndex(a=>a.length&&suit(top(a))===suit(c)&&rank(top(a))===rank(c)-1);
G.thieves={name:'四十人の盗賊',op:[TL(20)],
  deal(o,seed){const d=shuffle({rs:seed},range(104,i=>i%52+100*(i/52|0)));return mk('thieves',o,seed,{t:range(10,()=>d.splice(0,4)),f:range(8,()=>[]),st:d,w:[]})},
  grid:()=>({w:10,h:4.6,max:94}),stock:()=>[9,0],
  srcs:S=>(S.w.length?['w']:[]).concat(tSrc(S)),
  opts(S,k){const w=k==='w',i=+k.slice(1),a=w?S.w:k[0]==='t'?S.t[i]:null;if(!a||!a.length)return[];const c=top(a),pop=S=>{(w?S.w:S.t[i]).pop()},O=[],fi=thF(S,c);if(fi>=0)O.push({to:'f'+fi,c:[c],go(S){pop(S);S.f[fi].push(c)}});
    return O.concat(tOpts(S,c,k,(q,c)=>suit(q)===suit(c)&&rank(q)===rank(c)+1,pop).filter(o=>!(o.e&&!w&&a.length===1)))},
  flip:S=>S.st.length?{t:'めくる',go(S){S.w.push(S.st.pop())}}:null,
  won:S=>S.f.every(a=>a.length===13),
  btn:S=>btn('s:deal',`山札をめくる（${S.st.length}）`,'',!S.st.length),
  lay(S,D){const C=[],L=[];S.f.forEach((a,i)=>{L.push({x:i,y:0,k:'f'+i,t:'A'});a.forEach((c,j)=>C.push({c,x:i,y:0,u:1,d:'f'+i}))});L.push({x:8,y:0},{x:9,y:0,k:'st',b:1});
    S.w.forEach((c,j)=>C.push({c,x:8,y:0,u:1,s:j===S.w.length-1?'w':null}));S.st.forEach(c=>C.push({c,x:9,y:0,u:0,s:'st'}));tLay(S,D,C,L,1.14,D.hv-1.16,.3);return{C,L}},
  hint(S,seen){return fHint(this,S,seen)}};

/* ---- フラワーガーデン ---- 6列の「花壇」と、16枚の「花束」。花束の札は、どれでも使える */
G.garden={name:'フラワーガーデン',op:[TL(15)],
  deal(o,seed){const d=shuffle({rs:seed},range(52));return mk('garden',o,seed,{t:range(6,()=>d.splice(0,6)),f:range(4,()=>[]),r:d.sort((a,b)=>rank(a)-rank(b)||suit(a)-suit(b))})},
  grid:()=>({w:6,h:5.5,max:100}),stock:()=>[2.5,0],
  srcs:S=>S.r.map(c=>'r'+c).concat(tSrc(S)),
  opts(S,k){const r=k[0]==='r',i=+k.slice(1),c=r?(S.r.includes(i)?i:null):k[0]==='t'?top(S.t[i]):null;if(c==null)return[];const pop=S=>{if(r)S.r.splice(S.r.indexOf(c),1);else S.t[i].pop()},O=[],s=suit(c);
    if(S.f[s].length===rank(c)-1)O.push({to:'f'+s,c:[c],go(S){pop(S);S.f[s].push(c)}});return O.concat(tOpts(S,c,k,(q,c)=>rank(q)===rank(c)+1,pop).filter(o=>!(o.e&&!r&&S.t[i].length===1)))},
  won:S=>S.f.every(a=>a.length===13),
  lay(S,D){const C=[],L=[],yb=D.hv-1.52,n=S.r.length,per=Math.ceil(n/2)||1;range(4).forEach(s=>{L.push({x:1+s,y:0,k:'f'+s,t:FD.SU[s],r:s===1||s===2});S.f[s].forEach(c=>C.push({c,x:1+s,y:0,u:1,d:'f'+s}))});
    tLay(S,D,C,L,1.12,yb-1.2,.28);S.r.forEach((c,j)=>{const k=j<per?0:1,m=k?n-per:per,q=k?j-per:j;C.push({c,x:m>1?q*Math.min(1,5/(m-1)):2.5,y:yb+k*.5,u:1,s:'r'+c})});return{C,L}},
  hint(S,seen){return fHint(this,S,seen)}};

/* ---- グランドファーザーズ・クロック ---- 12か所の土台を、時計の数字になるまで積む */
const CK=[[9,3],[10,1],[11,0],[12,2],[13,3],[2,1],[3,0],[4,2],[5,3],[6,1],[7,0],[8,2]],ckT=h=>h||12,ckDone=(S,h)=>rank(top(S.f[h]))===ckT(h);
const ckF=(S,c)=>range(12).findIndex(h=>{const q=top(S.f[h]);return suit(q)===suit(c)&&rank(c)===rank(q)%13+1&&!ckDone(S,h)});
G.clock={name:'グランドファーザーズ・クロック',tn:'グランドファーザーズ<br>クロック',sn:'クロック',op:[TL(15)],
  deal(o,seed){const F=CK.map(([r,s])=>s*13+r-1),d=shuffle({rs:seed},range(52).filter(c=>!F.includes(c)));return mk('clock',o,seed,{f:F.map(c=>[c]),t:range(8,()=>d.splice(0,5))})},
  grid:(S,W,H)=>W>H*1.5?{w:15.4,h:5.2,max:88,wide:1}:{w:8,h:8.4,max:84},stock:()=>[3,2],
  srcs:tSrc,
  opts(S,k){if(k[0]!=='t')return[];const i=+k.slice(1),a=S.t[i];if(!a.length)return[];const c=top(a),pop=S=>{S.t[i].pop()},O=[],h=ckF(S,c);if(h>=0)O.push({to:'f'+h,c:[c],go(S){pop(S);S.f[h].push(c)}});
    return O.concat(tOpts(S,c,k,(q,c)=>rank(q)===rank(c)%13+1,pop).filter(o=>!(o.e&&a.length===1)))},
  won:S=>range(12).every(h=>ckDone(S,h)),
  lay(S,D){const C=[],L=[],R=2.9*D.cw,xc=D.wide?D.x0+R:D.X(3.5),yc=D.Y(0)+R,ty=D.wide?0:(2*R+D.ch)/D.ch+.12;range(12).forEach(h=>{const a=h*Math.PI/6,px=xc+R*Math.sin(a),py=yc-R*Math.cos(a);S.f[h].forEach(c=>C.push({c,px,py,u:1,d:'f'+h,dim:ckDone(S,h)}))});
    tLay(S,D,C,L,ty,D.hv-ty-.02,.3,D.wide?7.4:0);return{C,L}},
  hint(S,seen){return fHint(this,S,seen)}};

/* ================= 画面 ================= */
class SolX extends FD.Sol{
  get G(){return G[this.S.k]}
  won(){return this.G.won(this.S)}
  told(){return true}canFin(){return false}
  key(S){return JSON.stringify([S.t,S.f.map(a=>a.length),S.w.length,(S.r||[]).length])}
  sig(S){return this.key(S)}
  dims(){const W=this.box.clientWidth,H=this.box.clientHeight,q=this.G.grid(this.S,W,H),B=FD.env.big||1,g=W<500?(q.w>8?2:5):9*B,cw=Math.max(18,Math.min(q.max*B,(W-g*(q.w-1))/q.w,H/(1.42*q.h))),ch=cw*1.42,x0=(W-(cw*q.w+g*(q.w-1)))/2,y0=Math.max(0,Math.min(18,(H-ch*q.h)/3));
    return{cw,ch,g,x0,y0,hv:(H-y0)/ch,tr:q.tr,wide:q.wide,nar:q.w===5,n:q.w,X:u=>x0+u*(cw+g),Y:v=>y0+v*ch}}
  pos(){const D=this.dims(),p=this.G.stock(this.S,D);return[D.X(p[0]),D.Y(p[1])]}
  slots(){}
  any(){const g=this.G,S=this.S;return g.srcs(S).some(k=>g.opts(S,k).length)||!!(g.flip&&g.flip(S))||(g.moves?g.moves(S).length>0:false)}
  look(){this.st='?';this.next=null;this.plan=null;this.back=-1;this.vis.add(this.key(this.S));if(this.S.les||this.won())return;if(!this.any()){this.st='dead';this.cb.dead(this)}}
  draw(now){const S=this.S,D=this.dims(),{C,L}=this.G.lay(S,D),used={},sel=this.sel,T=new Set(sel!=null?this.G.opts(S,sel).map(o=>o.to):[]);let z=1;
    this.box.querySelectorAll('.sl').forEach(x=>x.remove());
    L.forEach(l=>{const e=document.createElement(l.k?'button':'div');if(l.k){e.type='button';e.tok=l.k;if(l.b)e.setAttribute('aria-label','山札')}e.className='sl'+(l.r?' r':'')+(l.cls?' '+l.cls:'')+(l.gap?' gap':'')+(l.k&&T.has(l.k)?' tgt':'');e.textContent=l.t||'';const x=l.px!=null?l.px:D.X(l.x),y=l.py!=null?l.py:D.Y(l.y);e.style.cssText=`left:${x}px;top:${y}px;width:${D.cw}px;height:${D.ch}px${l.z?';z-index:'+l.z:''}`;this.box.prepend(e)});
    const[ox,oy]=this.pos();
    C.forEach(q=>{const c=q.c;let e=this.el[c];if(!e){e=this.el[c]=document.createElement('button');e.type='button';e.className='c sc';e.innerHTML='<img draggable="false" alt="" decoding="sync">';this.box.appendChild(e);e.style.transform=`translate(${ox}px,${oy}px)`;e.style.transition='none';e.offsetWidth}
      const x=q.px!=null?q.px:D.X(q.x),y=q.py!=null?q.py:D.Y(q.y);U.face(e,q.u?'t'+id(c):'tb',q.u?nm(c):'裏の札',now);e.style.width=D.cw+'px';e.style.transition=now?'none':'';e.style.transform=`translate(${x}px,${y}px)`;e.style.zIndex=q.z||z;z++;e.src_=q.s||null;e.dst_=q.d||null;e.tabIndex=q.s&&q.u?0:-1;
      e.classList.toggle('dimc',!!q.dim);e.classList.toggle('pick',q.s!=null&&q.s===sel);e.classList.toggle('tgt',!!q.d&&T.has(q.d)&&(q.s===q.d||q.d[0]==='f'&&top(S.f[+q.d.slice(1)])===c));e.classList.toggle('okc',!!q.ok);used[c]=1});
    Object.keys(this.el).forEach(c=>{if(!used[c]){this.el[c].remove();delete this.el[c]}});this.lay=C;this.save();if(!now||!this.st)this.look();this.cb.info(this)}
  dealOrder(){return(this.lay||[]).filter(q=>q.u&&!q.dim).map(q=>q.c)}
  partySrc(){const D=this.dims(),x=this.box.clientWidth/2-D.cw/2,y=this.box.clientHeight*.3;return shuffle({rs:this.S.mv+1},range(52)).slice(0,40).map(c=>[c,x,y])}
  party(done){Object.values(this.el).forEach(e=>{e.style.visibility='hidden'});this.el={};super.party(done)}
  save(){if(this.S.les)return;try{const o=JSON.parse(localStorage.getItem('fuda-sol')||'{}');if(this.won())delete o[this.S.k];else o[this.S.k]=this.S;localStorage.setItem('fuda-sol',JSON.stringify(o))}catch(e){}}
  xbtn(){return this.G.btn?this.G.btn(this.S):''}
  run(m,snd){this.push();this.sel=null;m.go(this.S);this.S.mv++;this.cb.snd(snd||'play');this.draw();if(this.won())setTimeout(()=>this.cb.win(this),500)}
  /* 札を動かす（練習では、ここで正しい手かを確かめる） */
  act(m){this.run(m)}
  flip(){const m=this.G.flip&&this.G.flip(this.S);if(!m){this.cb.say(this.S.k==='montecarlo'?'つめるすきまがありません':this.S.k==='montana'?'もうまぜなおせません':'山札はもうありません');return}this.run(m,'flip')}
  undo(){this.sel=null;super.undo()}undoTo(n){this.sel=null;super.undoTo(n)}
  hint(){this.box.querySelectorAll('.hintc').forEach(e=>e.classList.remove('hintc'));if(this.st==='dead'){this.cb.dead(this);this.cb.say('もう動かせる札がありません');return}const h=this.G.hint(this.S,this.vis);
    if(!h){this.cb.say('いい手がありません。戻すか、配りなおす');return}if(h.f){this.cb.say('おすすめ：'+h.f);return}h.c.forEach(c=>this.el[c]&&this.el[c].classList.add('hintc'));if(h.k){const e=[...this.box.querySelectorAll('.sl')].find(x=>x.tok===h.k);if(e)e.classList.add('hintc')}this.cb.say('おすすめ：'+h.t)}
  down(e){if(this.skip){this.skip();return}const el=e.target.closest('.sc,.sl');if(!el||e.button)return;const S=this.S,g=this.G,src=el.src_||el.tok||null,dst=el.dst_||el.tok||null;if(src==null&&dst==null)return;e.preventDefault();this.box.querySelectorAll('.hintc').forEach(q=>q.classList.remove('hintc'));
    if(src==='st'){this.flip();return}
    if(this.sel!=null){const o=g.opts(S,this.sel).find(o=>o.to===dst||o.to===src);if(o){this.act(o);return}if(this.sel===src){this.sel=null;this.draw();return}}
    const O=src!=null?g.opts(S,src):[];
    if(!O.length){this.sel=null;this.draw();if(el.classList.contains('sc'))el.animate([{translate:'0'},{translate:'-5px'},{translate:'5px'},{translate:'0'}],180);return}
    /* 行き先が1つ（空いた列どうしは同じもの）なら、そのまま動かす */
    if(O.length===1||O.every(o=>o.e)||O[0].to==='x'){this.act(O[0]);return}this.sel=src;this.draw()}
}
FD.solX={};Object.keys(G).forEach(k=>{FD.sols[k]={name:G[k].name,opts:G[k].op,tn:G[k].tn,sn:G[k].sn};FD.solX[k]=(o,seed)=>G[k].deal(o,seed);FD.solClass[k]=SolX});
FD.solG=G;
})();
