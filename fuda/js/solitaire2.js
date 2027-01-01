/* ひとり遊び その2：モンテカルロ・四十人の盗賊・フラワーガーデン・エースアップ・モンタナ・グランドファーザーズ・クロック
   札をタップすると、行き先が1つならそのまま動く。いくつかあるときは、札が選ばれて、行き先が光る */
(function(){
'use strict';
const FD=globalThis.FD,{suit,rank,range,shuffle,btn}=FD,U=FD.solU,TL=U.TL,SURE=U.SURE,top=a=>a[a.length-1],id=c=>c%100,hi=c=>rank(c)===1?14:rank(c),nm=c=>FD.cname(id(c));
const sum=a=>a.reduce((x,y)=>x+y,0);
const mk=(k,o,seed,x)=>Object.assign({k,o,seed,mv:0,t0:0,t:[],f:[],w:[],st:[],cell:[],done:[]},x);
/* 列を下へずらして重ねる。長いときは、すきまをつめる */
const fan=(n,maxV,step)=>{const need=1+(n-1)*step;return need>maxV&&n>1?Math.max(.12,(maxV-1)/(n-1)):step};
const G={};

/* ================= エースアップ ================= 同じマークの弱いほうを捨てて、Aの4枚だけ残す */
const auRm=(S,i)=>{const c=top(S.p[i]);return c!=null&&S.p.some((a,j)=>j!==i&&a.length&&suit(top(a))===suit(c)&&hi(top(a))>hi(c))};
G.acesup={name:'エースアップ',op:[SURE,TL(5)],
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
G.montecarlo={name:'モンテカルロ',op:[SURE,TL(10)],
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
G.montana={name:'モンタナ',op:[{k:'rd',l:'まぜなおし',c:[[2,'2回'],[3,'3回'],[5,'5回']],d:2},{k:'hl',l:'動かせる札を光らせる',b:1,d:true},TL(15)],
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
  lay(S,D){const C=[],L=[],P=i=>D.tr?[i/13|0,(i%13)*.3375]:[i%13,(i/13|0)*1.06],n=range(4,r=>mnPre(S,r)),hl=S.o.hl!==false&&!S.les,M=new Set(),Gp=new Set(),mh=D.tr?Math.floor(D.ch*.3375)-3:0;/* 縦画面は、札を重ねずに、数字とマークだけの小さい札にする *//* すきまに入れられる札と、札を入れられるすきま */if(hl)this.moves(S).forEach(([k,o])=>{M.add(o.c[0]);Gp.add(k)});
    S.g.forEach((c,i)=>{const[x,y]=P(i);if(c==null)L.push({x,y,k:'g'+i,z:D.tr?i%13+1:0,gap:1,cls:Gp.has(i)?'gok':'',mh});else C.push({c,x,y,u:1,s:'g'+i,d:'g'+i,z:D.tr?(i%13+1)*2:0,ok:i%13<n[i/13|0],mv:M.has(c),mini:mh})});return{C,L}},
  hint(S){const M=this.moves(S),n=range(4,r=>mnPre(S,r));if(!M.length)return S.rd?{f:'まぜなおす'}:null;
    let b=M[0],bs=-9;M.forEach(m=>{const k=m[0],r=k/13|0,j=k%13,c=m[1].c[0],from=+m[1].to.slice(1);let v=j===n[r]?10:j===0?4:0;if(rank(c)===13)v-=1;if(from%13<n[from/13|0])v-=20;if(v>bs){bs=v;b=m}});return{c:b[1].c,t:`${nm(b[1].c[0])}を、すきまへ`,k:'g'+b[0]}}};

/* ================= 土台に積んでいくもの（共通） ================= */
const tSrc=S=>range(S.t.length).filter(i=>S.t[i].length).map(i=>'t'+i);
const tOpts=(S,c,from,ok,pop)=>{const O=[];S.t.forEach((a,i)=>{if('t'+i===from)return;if(a.length?ok(top(a),c):true)O.push({to:'t'+i,e:a.length?0:1,c:[c],go(S){pop(S);S.t[i].push(c)}})});return O.sort((a,b)=>a.e-b.e)};
const tLay=(S,D,C,L,y0,maxV,step,x0=0)=>S.t.forEach((a,i)=>{L.push({x:x0+i,y:y0,k:'t'+i});const st=fan(a.length,maxV,step);a.forEach((c,j)=>C.push({c,x:x0+i,y:y0+j*st,u:1,s:j===a.length-1?'t'+i:null,d:'t'+i}))});
/* おすすめ：土台へ → 札のある列へ → 山札 → 空いた列へ */
function fHint(g,S,seen){const A=[];g.srcs(S).forEach(k=>g.opts(S,k).forEach(o=>A.push([k,o])));const f=A.find(x=>x[1].to[0]==='f');if(f)return{c:f[1].c,k:f[1].to,t:`${nm(f[1].c[0])}を土台へ`};
  const fresh=x=>{const Q=JSON.parse(JSON.stringify(S));x[1].go(Q);return!seen.has(JSON.stringify([Q.t,Q.f.map(a=>a.length),Q.w.length,(Q.r||[]).length]))};
  const a=A.find(x=>x[0][0]==='t'&&!x[1].e&&fresh(x))||A.find(x=>x[0][0]!=='t'&&!x[1].e);if(a)return{c:a[1].c,t:`${nm(a[1].c[0])}を${nm(top(S.t[+a[1].to.slice(1)]))}の上へ`,k:a[1].to};
  if(g.flip&&g.flip(S))return{f:'山札をめくる'};const e=A.find(x=>x[1].e&&fresh(x));return e?{c:e[1].c,k:e[1].to,t:`${nm(e[1].c[0])}を空いた列へ`}:null}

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


/* ================= 悪党（スカウンドレル） ================= 44枚の迷宮。♠♣は魔物、♦は武器、♥は薬 */
const scNext=S=>{if(S.hp<=0){S.hp=0;S.dead=1;return}const left=S.room.filter(c=>c!=null).length;if(S.st.length&&left<=1){S.n=0;S.pot=0;S.ran=0;range(4).forEach(i=>{if(S.room[i]==null&&S.st.length)S.room[i]=S.st.pop()})}};
const scUse=(S,c)=>S.wp!=null&&(!S.wk.length||hi(c)<=hi(top(S.wk)));
const scRun=S=>!S.dead&&!S.ran&&!S.n&&S.room.every(c=>c!=null);
G.scoundrel={name:'悪党',op:[TL(0)],
  deal(o,seed){const d=shuffle({rs:seed},range(52).filter(c=>suit(c)===0||suit(c)===3||rank(c)>1&&rank(c)<11));return mk('scoundrel',o,seed,{room:range(4,()=>d.pop()),st:d,hp:20,wp:null,wk:[],out:[],n:0,pot:0,ran:0,dead:0})},
  grid:()=>({w:4,h:3.75,max:112}),stock:()=>[0,2.5],
  srcs:S=>S.dead?[]:range(4).filter(i=>S.room[i]!=null).map(i=>'m'+i),
  opts(S,k){if(k[0]!=='m'||S.dead)return[];const i=+k[1],c=S.room[i];if(c==null)return[];const v=hi(c),s=suit(c),end=S=>{S.room[i]=null;S.n++;scNext(S)};
    if(s===2)return[{to:'wp',c:[c],go(S){S.out.push(...(S.wp!=null?[S.wp]:[]),...S.wk);S.wp=c;S.wk=[];end(S)}}];
    if(s===1)return[{to:'x',c:[c],go(S){if(!S.pot){S.hp=Math.min(20,S.hp+v);S.pot=1}S.out.push(c);end(S)}}];
    const O=[];if(scUse(S,c))O.push({to:'wp',ask:1,c:[c],go(S){S.hp-=Math.max(0,v-hi(S.wp));S.wk.push(c);end(S)}});O.push({to:'fist',ask:1,c:[c],go(S){S.hp-=v;S.out.push(c);end(S)}});return O},
  cmd(X,k){const S=X.S;if(k==='run'&&scRun(S))X.run({go(S){S.st.unshift(...S.room);S.room=range(4,()=>S.st.pop());S.ran=1}},'flip')},
  won:S=>!S.dead&&!S.st.length&&S.room.every(c=>c==null),
  dead:S=>S.dead?['力尽きた','体力がなくなりました']:null,score:S=>`残った体力 ${S.hp}`,
  btn:S=>btn('s:x:run',S.ran?'続けては避けられない':'この部屋を避ける','',!scRun(S)),
  lay(S,D){const C=[],L=[],lim=S.wk.length?hi(top(S.wk)):0;S.room.forEach((c,i)=>{L.push({x:i,y:0});if(c!=null)C.push({c,x:i,y:0,u:1,s:'m'+i})});
    L.push({x:0,y:1.22,k:'wp',t:'武器'},{x:3,y:1.22,k:'fist',t:'素手'},{x:0,y:2.5},{x:1,y:2.5,t:'捨'});if(S.wp!=null)C.push({c:S.wp,x:0,y:1.22,u:1,s:'wp',d:'wp'});S.wk.forEach((c,j)=>C.push({c,x:Math.min(.34,1.86/S.wk.length)*(j+1),y:1.22,u:1,dim:1}));
    S.st.forEach(c=>C.push({c,x:0,y:2.5,u:0}));S.out.forEach(c=>C.push({c,x:1,y:2.5,u:1,dim:1}));
    L.push({x:2,y:2.5,w:2,cls:'lbl hp'+(S.hp<8?' low':''),h:`<small>体力</small><b>${S.hp}</b><small>／20</small>`},{x:0,y:3.52,w:4,cls:'lbl',h:`迷宮 のこり${S.st.length}枚${S.wp!=null?`　武器 ${hi(S.wp)}${lim?`（${lim}以下の魔物に使える）`:''}`:''}${S.pot?'　薬はこの部屋ではもう効かない':''}`});return{C,L}},
  hint(S){const R=range(4).filter(i=>S.room[i]!=null),c=i=>S.room[i],W=R.filter(i=>suit(c(i))===2).sort((a,b)=>hi(c(b))-hi(c(a)))[0],P=R.filter(i=>suit(c(i))===1).sort((a,b)=>hi(c(b))-hi(c(a)))[0],M=R.filter(i=>suit(c(i))%3===0).sort((a,b)=>hi(c(b))-hi(c(a)));
    const dmg=i=>scUse(S,c(i))?Math.max(0,hi(c(i))-hi(S.wp)):hi(c(i));if(scRun(S)&&M.length>2&&W==null&&M.reduce((a,i)=>a+dmg(i),0)-dmg(M[M.length-1])>=Math.min(S.hp,14))return{f:'この部屋を避ける'};
    if(W!=null&&(S.wp==null||hi(c(W))>hi(S.wp)||S.wk.length&&hi(top(S.wk))<8))return{c:[c(W)],t:`${nm(c(W))}を武器にする`};
    const big=M.find(i=>scUse(S,c(i)));if(big!=null)return{c:[c(big)],t:`${nm(c(big))}を武器でたおす`,k:'wp'};
    if(P!=null&&!S.pot&&S.hp<=20-Math.min(hi(c(P)),4))return{c:[c(P)],t:`${nm(c(P))}の薬を飲む`};const o=R.slice().sort((a,b)=>(suit(c(a))%3?0:hi(c(a)))-(suit(c(b))%3?0:hi(c(b))))[0];
    return o==null?null:{c:[c(o)],t:suit(c(o))%3?`${nm(c(o))}を取る`:`${nm(c(o))}を素手でたおす`,k:suit(c(o))%3?null:'fist'}}};

/* ================= カードキャプチャー ================= 2・3・4とジョーカーの弱い山から始めて、敵の札を取って強くなる */
const ccFace=c=>id(c)<52&&hi(c)>10,ccJ=c=>id(c)>=52;
const ccSum=(pk,t)=>{const N=pk.filter(c=>!ccJ(c));if(!N.length||N.some(c=>suit(c)!==suit(t)))return-1;return N.reduce((a,c)=>a+hi(c),0)+(pk.length-N.length)*Math.max(...N.map(hi))};
function ccDraw(S){while(S.hand.length<4){if(!S.pd.length){if(!S.dis.length)break;S.pd=shuffle({rs:S.seed+S.mv*7+S.dis.length},S.dis);S.dis=[]}S.hand.push(S.pd.pop())}S.phase='cap';if(!S.hand.length)S.dead=2}
function ccTurn(S){if(S.lost.some(ccFace)){S.dead=1;return}const L=S.row.filter(c=>c!=null);S.row=range(4,i=>i<4-L.length?null:L[i-(4-L.length)]);for(let i=3;i>=0;i--)if(S.row[i]==null&&S.ed.length)S.row[i]=S.ed.pop();
  if(S.row.every(c=>c==null))return;if(S.hand.length)S.phase='dis';else ccDraw(S)}
const ccGone=(S,cs)=>{S.hand=S.hand.filter(c=>!cs.includes(c))};
G.capture={name:'カードキャプチャー',tn:'カード<br>キャプチャー',op:[TL(0)],custom:1,
  deal(o,seed){const R={rs:seed},pd=shuffle(R,range(54).filter(c=>c>=52||rank(c)>1&&rank(c)<5)),ed=shuffle(R,range(52).filter(c=>rank(c)===1||rank(c)>4)),row=[];while(row.length<4){const c=ed.pop();if(ccFace(c))ed.unshift(c);else row.push(c)}
    const S=mk('capture',o,seed,{ed,row,pd,hand:[],dis:[],lost:[],phase:'cap',dead:0});ccDraw(S);return S},
  grid:()=>({w:6,h:3.35,max:104}),stock:()=>[0,1.85],
  srcs:()=>[],opts:()=>[],
  won:S=>!S.dead&&!S.ed.length&&S.row.every(c=>c==null),
  dead:S=>S.dead===1?['負け','絵札かAに、逃げられました']:S.dead?['負け','手札がなくなりました']:null,score:S=>`自分の札 ${S.pd.length+S.dis.length+S.hand.length}枚`,
  btn(S,X){const n=X.pk.length;if(S.dead)return'';return S.phase==='dis'?btn('s:x:draw',n?`${n}枚捨てて引く`:'このまま引く','pri'):btn('s:x:give','取らせる','',n!==1)+btn('s:x:sac',X.sac?'やめる':'犠牲にする','',n!==2)},
  lay(S,D,X){const C=[],L=[],pk=X.pk,cap=S.phase==='cap';S.ed.forEach(c=>C.push({c,x:0,y:0,u:0}));L.push({x:0,y:0},{x:5,y:0,t:'失'},{x:0,y:1.85},{x:5,y:1.85,t:'捨'});
    S.row.forEach((c,i)=>{L.push({x:1+i,y:0});if(c!=null)C.push({c,x:1+i,y:0,u:1,s:'e'+i,tg:cap&&(X.sac?pk.length===2:pk.length>0&&ccSum(pk,c)>=hi(c))})});S.lost.forEach(c=>C.push({c,x:5,y:0,u:1,dim:1}));
    S.pd.forEach(c=>C.push({c,x:0,y:1.85,u:0}));S.dis.forEach(c=>C.push({c,x:5,y:1.85,u:0}));S.hand.forEach((c,j)=>C.push({c,x:1+j,y:1.85,u:1,s:'h'+c,pick:pk.includes(c)}));
    const N=pk.filter(c=>!ccJ(c)),one=N.length&&N.every(c=>suit(c)===suit(N[0])),sm=one?ccSum(pk,N[0]):0;
    L.push({x:0,y:1.03,w:1,cls:'lbl sm',h:`敵 ${S.ed.length}`},{x:5,y:1.03,w:1,cls:'lbl sm',h:`${S.lost.length}`},{x:0,y:2.88,w:1,cls:'lbl sm',h:`山 ${S.pd.length}`},{x:5,y:2.88,w:1,cls:'lbl sm',h:`${S.dis.length}`},
      {x:1,y:1.12,w:4,cls:'lbl',h:S.dead?'':S.phase==='dis'?'いらない手札を選んで、引きなおす':X.sac?'山の下へ送る敵を選ぶ':!pk.length?'手札を選んで、同じマークの敵を取る':one?`${FD.SU[suit(N[0])]} 合計 <b>${sm}</b>`:N.length?'マークをそろえる':'ジョーカーは、ほかの札といっしょに'},
      {x:1,y:2.92,w:4,cls:'lbl sm',h:'J 11　Q 12　K 13　A 14'});return{C,L}},
  cmd(X,k){const S=X.S,pk=X.pk.slice();if(S.dead)return;
    if(k==='draw'&&S.phase==='dis')X.act({c:pk,go(S){ccGone(S,pk);S.dis.push(...pk);ccDraw(S)}},'flip');
    else if(k==='sac'&&S.phase==='cap'){X.sac=X.sac?0:pk.length===2?1:0;X.draw()}
    else if(k==='give'&&S.phase==='cap'&&pk.length===1){const i=[3,2,1,0].find(i=>S.row[i]!=null);if(i==null)return;X.act({c:pk.concat(S.row[i]),go(S){ccGone(S,pk);S.lost.push(pk[0],S.row[i]);S.row[i]=null;ccTurn(S)}})}},
  tap(X,src){const S=X.S,pk=X.pk;if(src[0]==='h'){const c=+src.slice(1),i=pk.indexOf(c);if(i>=0)pk.splice(i,1);else pk.push(c);X.sac=0;X.draw();return}
    if(src[0]!=='e'||S.phase!=='cap')return;const i=+src[1],t=S.row[i],use=pk.slice();if(t==null)return;
    if(X.sac&&use.length===2){X.act({c:use.concat(t),go(S){ccGone(S,use);S.lost.push(...use);S.ed.unshift(S.row[i]);S.row[i]=null;ccTurn(S)}});return}
    if(use.length&&ccSum(use,t)>=hi(t)){X.act({c:use.concat(t),go(S){ccGone(S,use);S.dis.push(...use,S.row[i]);S.row[i]=null;ccTurn(S)}});return}
    X.cb.say(use.length?`${FD.SU[suit(t)]}で、合計${hi(t)}以上がいる`:'先に、使う手札を選ぶ')},
  hint(S){if(S.phase==='dis')return{f:'いらない札を捨てて引く（弱い札や、マークがばらばらの札）'};let b=null,bs=-1;
    S.row.forEach(t=>{if(t==null)return;const N=S.hand.filter(c=>!ccJ(c)&&suit(c)===suit(t)).sort((a,b)=>hi(b)-hi(a)),J=S.hand.filter(ccJ);for(let n=1;n<=N.length;n++)for(let j=0;j<=J.length;j++){const u=N.slice(0,n).concat(J.slice(0,j));if(ccSum(u,t)>=hi(t)){const v=hi(t)*3-u.length-j*2;if(v>bs){bs=v;b={c:u.concat(t),t:`${u.map(nm).join('・')}で${nm(t)}を取る`}}return}}});
    if(b)return b;const r=[3,2,1,0].map(i=>S.row[i]).find(c=>c!=null),lo=S.hand.filter(c=>!ccJ(c)).sort((a,b)=>hi(a)-hi(b));if(r!=null&&!ccFace(r)&&lo.length&&!ccFace(lo[0]))return{c:[lo[0],r],t:`${nm(lo[0])}を選んで「取らせる」`};
    return lo.length>1||S.hand.length>1?{f:'弱い2枚を選んで「犠牲にする」。右はしの絵札を山の下へ'}:null}};
/* ================= マルチスタック ================= 4人の手札を1人で動かす。役ごとに、出せる札の決まりがちがう */
const MSR=['同じ色','赤黒交互','1つ上','1つ下'],msRed=c=>suit(c)===1||suit(c)===2,msUp=(c,t)=>rank(c)===rank(t)%13+1,msDn=(c,t)=>rank(t)===rank(c)%13+1;
const msOk=(S,q,c,i)=>{const t=top(S.stk[i]),u=msUp(c,t),d=msDn(c,t),r=S.role[q];return r===0?(u||d)&&msRed(c)===msRed(t):r===1?(u||d)&&msRed(c)!==msRed(t):r===2?u:d};
const msAny=(S,q)=>S.hand[q].some(c=>S.stk.some((_,i)=>msOk(S,q,c,i)));
const msNext=S=>{S.played=0;for(let k=1;k<=4;k++){const q=(S.turn+k)%4;if(S.hand[q].length){S.turn=q;return}}};
const msPlay=(S,c,i)=>{const q=S.turn,h=S.hand[q];h.splice(h.indexOf(c),1);S.stk[i].push(c);S.played++;if(rank(c)===11)S.role=S.role.map((_,k)=>S.role[(k+3)%4]);if(!h.length&&S.hand.some(x=>x.length))msNext(S)};
const msSort=h=>h.sort((a,b)=>rank(a)-rank(b)||suit(a)-suit(b));
G.multi={name:'マルチスタック',tn:'マルチ<br>スタック',op:[{k:'n',l:'山の数',c:[[5,'5つ'],[4,'4つ'],[3,'3つ（むずかしい）']],d:5},TL(0)],custom:1,
  deal(o,seed){const d=shuffle({rs:seed},range(52)),n=o.n||5,stk=range(n,()=>[d.pop()]),hand=range(4,()=>msSort(d.splice(-4)));return mk('multi',o,seed,{st:d,stk,hand,role:[0,1,2,3],turn:0,played:0,dr:0})},
  grid:(S,W)=>({w:6,h:5.75,max:W<640?104:92}),stock:()=>[5,0],
  srcs:()=>[],opts:()=>[],
  ok:msOk,play:msPlay,next:msNext,any:msAny,
  won:S=>S.hand.every(h=>!h.length),
  dead(S){if(S.hand.every(h=>!h.length))return null;const adj=S.hand.some(h=>h.some(c=>S.stk.some(k=>msUp(c,top(k))||msDn(c,top(k)))));if(adj)return null;return S.st.length&&S.hand.some(h=>h.length&&h.length<8)?null:['詰み','どの山にも、つながる札がありません']},
  score:S=>`引いた札 ${S.dr}枚`,
  btn(S,X){const q=S.turn,can=msAny(S,q);return btn('s:x:end','手番を終える',!can&&!(S.st.length&&!S.played&&S.hand[q].length<8)?'pri':'',!S.played&&can)},
  lay(S,D,X){const C=[],L=[],q0=S.turn,ms=S.hand[q0].includes(X.ms)?X.ms:(X.ms=null);
    S.stk.forEach((k,i)=>{const x=i+(5-S.stk.length)/2;L.push({x,y:0});const c=top(k);C.push({c,x,y:0,u:1,s:'k'+i,tg:ms!=null&&msOk(S,q0,ms,i)})});
    L.push({x:5,y:0,k:'st',b:1});S.st.forEach(c=>C.push({c,x:5,y:0,u:0,s:'st'}));
    L.push({x:0,y:1.02,w:5,cls:'lbl sm',h:ms!=null?'光った山へ出す。わたすなら、相手の役をタップ':S.played?'続けて出すか、手番を終える':'札を選ぶ。山札から引いてもいい（8枚まで）'},{x:5,y:1.02,w:1,cls:'lbl sm',h:`山 ${S.st.length}`});
    S.hand.forEach((h,q)=>{const y=1.3+q*1.1,n=h.length,st=Math.min(.66,4.1/Math.max(1,n-1));
      L.push({x:0,y,k:'p'+q,cls:'msr'+(q===q0?' now':'')+(ms!=null&&q!==q0&&h.length<8?' tgt':''),h:`<b>${MSR[S.role[q]]}</b><small>${q===q0?'手番':n+'枚'}</small>`,mh:D.ch});
      h.forEach((c,j)=>C.push({c,x:.98+j*st,y,u:1,s:'h'+c,pick:c===ms,ok:q===q0&&S.stk.some((_,i)=>msOk(S,q,c,i))}))});
    return{C,L}},
  cmd(X,k){const S=X.S;if(k!=='end')return;const q=S.turn;if(!S.played&&msAny(S,q)){X.cb.say('出せる札があります。1枚は出します');return}X.ms=null;X.act({c:[],end:1,go(S){msNext(S)}},'flip')},
  tap(X,src){const S=X.S,q=S.turn,h=S.hand[q];if(!src)return;
    if(src==='st'){if(S.played){X.cb.say('出したあとは、引けません');return}if(h.length>=8){X.cb.say('手札は8枚までです');return}if(!S.st.length){X.cb.say('山札はもうありません');return}X.act({c:[top(S.st)],dr:1,go(S){S.hand[S.turn].push(S.st.pop());msSort(S.hand[S.turn]);S.dr++}},'flip');return}
    if(src[0]==='h'){const c=+src.slice(1);if(!h.includes(c)){const o=S.hand.findIndex(x=>x.includes(c));if(X.ms!=null&&o>=0){this.give(X,o);return}X.cb.say('いまは「'+MSR[S.role[q]]+'」の人の番です');return}X.ms=X.ms===c?null:c;X.draw();return}
    if(src[0]==='p'){const o=+src[1];if(X.ms==null){X.cb.say(o===q?'いまの手番です':'先に、わたす札を選びます');return}if(o===q){X.ms=null;X.draw();return}this.give(X,o);return}
    if(src[0]==='k'){const i=+src[1],c=X.ms;if(c==null){X.cb.say('先に、出す札を選びます');return}if(!msOk(S,q,c,i)){const t=top(S.stk[i]),r=S.role[q];X.cb.say(!(msUp(c,t)||msDn(c,t))?'数字が1つちがいの札だけ出せます':r<2?`「${MSR[r]}」なので、${(r===0)===msRed(t)?'赤':'黒'}い札だけ`:`「${MSR[r]}」なので、${nm(t)}より1つ${r===2?'上':'下'}だけ`);return}
      X.ms=null;X.act({c:[c,top(S.stk[i])],pl:[c,i],go(S){msPlay(S,c,i)}})}},
  give(X,o){const S=X.S,c=X.ms;if(S.hand[o].length>=8){X.cb.say('相手の手札がいっぱいです');return}if(!S.played&&msAny(S,S.turn)){X.cb.say('わたすのは、1枚出したあとです');return}X.ms=null;X.act({c:[c],gv:[c,o],go(S){const h=S.hand[S.turn];h.splice(h.indexOf(c),1);S.hand[o].push(c);msSort(S.hand[o]);msNext(S)}})},
  hint(S){const q=S.turn,h=S.hand[q];for(const c of h)for(let i=0;i<S.stk.length;i++)if(msOk(S,q,c,i))return{c:[c,top(S.stk[i])],t:`${nm(c)}を、${nm(top(S.stk[i]))}の上へ`};
    if(S.played&&!h.length)return{f:'手番を終える',b:'x:end'};
    for(const c of h)for(let o=0;o<4;o++)if(o!==q&&S.hand[o].length<8){const T=Object.assign({},S,{turn:o});if(S.stk.some((_,i)=>msOk(T,o,c,i)))return{c:[c],k:'p'+o,t:`${nm(c)}を、「${MSR[S.role[o]]}」の人へわたす`}}
    return S.st.length&&h.length<8&&!S.played?{f:'山札から引く',k:'st',b:'x:-'}:{f:'手番を終える',b:'x:end'}}};
/* ================= ファンタスティック4 ================= 考案：カシオレ侍。4枚のパーティで、ピラミッドを下から崩す */
const F4K=[];for(let r=0;r<7;r++)for(let c=0;c<=r;c++){const k=(r+1)*(r+2)/2+c;F4K.push(r<6?[k,k+1]:[])}
const f4J=c=>c>=52,f4V=c=>f4J(c)?0:rank(c)===1?14:rank(c),f4Open=(S,i)=>S.e[i]!=null&&F4K[i].every(k=>S.e[k]==null),f4Ord=h=>h.sort((a,b)=>f4J(a)-f4J(b)||suit(a)-suit(b)||rank(a)-rank(b));
const f4Sum=(S,sel)=>sum(sel.map(i=>f4V(S.p[i]))),f4Jk=(S,sel)=>sel.length===1&&f4J(S.p[sel[0]]);
const f4Can=(S,sel,i)=>f4Open(S,i)&&sel.length>0&&(f4Jk(S,sel)?f4V(S.e[i])!==14:f4Sum(S,sel)>=f4V(S.e[i]));
function f4Lost(S){const all=S.p.filter(c=>c!=null).concat(S.h);if(!all.length)return true;const o=range(28).filter(i=>f4Open(S,i)).map(i=>f4V(S.e[i])),t=sum(all.map(f4V).sort((a,b)=>b-a).slice(0,4));return Math.min(...o)>t&&!(all.some(f4J)&&o.some(v=>v!==14))}
/* エネミー・ターン：2を1枚引き、同じマークの仲間とジョーカーが去る */
const f4Pool=S=>{const m=S.o.m||0;return m===1?S.bag.slice():m===2?[S.next]:[0,1,2,3]};
function f4Enemy(S,s0){const m=S.o.m||0,pool=f4Pool(S),s=s0!=null?s0:S.fs!=null?S.fs:pool[Math.random()*pool.length|0];
  if(m===2)S.next=Math.random()*4|0;if(m===1){S.bag=pool.filter(x=>x!==s);S.full=!S.bag.length;if(S.full)S.bag=[0,1,2,3]}
  const out=range(4).filter(i=>S.p[i]!=null&&(f4J(S.p[i])||suit(S.p[i])===s));S.gone=out.map(i=>S.p[i]);out.forEach(i=>S.p[i]=null);S.lost+=out.length;S.hit=0;S.used=[0,0,0,0];S.back=[];S.last=s;
  if(f4Lost(S)){S.dead=1;return}S.turn++;S.phase=S.p.some(c=>c==null)&&S.h.length?'refill':'play'}
const F4M=['ルーレット','カルマ','オラクル'];
G.fantastic4={modes:F4M,
  /* パーティが4枚とも7のままクリアしたら、特別な演出 */
  flair(X){const p=X.S.p;if(!p.every(c=>c!=null&&!f4J(c)&&rank(c)===7))return 0;const e=document.createElement('div');e.className='f4w';e.innerHTML=`<i>${p.map(c=>`<img src="${FD.img('t'+c)}" alt="">`).join('')}</i><strong>ファンタスティック4！</strong>`;setTimeout(()=>{if(X.gone)return;X.box.appendChild(e);X.cb.snd('deal');setTimeout(()=>e.remove(),2300)},350);return 2700},name:'ファンタスティック4',tn:'ファンタス<br>ティック4',op:[{k:'m',l:'遊び方',c:[[2,'オラクル（やさしい）'],[0,'ルーレット（ふつう）'],[1,'カルマ（むずかしい）']],d:0},TL(0)],custom:1,
  deal(o,seed){const R={rs:seed};let e;do{e=shuffle(R,range(52).filter(c=>(rank(c)>=8||rank(c)===1)&&c!==26));e.unshift(26)}while(e.slice(21).every(c=>f4V(c)>10));
    const h=shuffle(R,range(52).filter(c=>rank(c)>=3&&rank(c)<=7)),p=h.splice(0,4);return mk('fantastic4',o,seed,{e,p,h:f4Ord(h.concat(52,53)),used:[0,0,0,0],hit:0,turn:1,lost:0,phase:'play',back:[],bag:[0,1,2,3],next:shuffle(R,[0,1,2,3])[0],last:-1,dead:0})},
  grid:()=>({w:7,h:7.45,max:96}),stock:()=>[3,0],
  srcs:()=>[],opts:()=>[],
  won:S=>!S.dead&&S.e.every(c=>c==null),
  dead:S=>S.dead?['負け',S.p.some(c=>c!=null)||S.h.length?'残った仲間では、もう取れる札がありません':'仲間がいなくなりました']:null,
  score:S=>`${S.turn}ターン`,
  ui(X){return X.f4||(X.f4={sel:[],hs:null,sw:0})},
  btn(S,X){const u=this.ui(X);if(S.dead)return'';if(S.phase==='refill')return btn('s:x:fill','決定','pri',!S.p.some(c=>c!=null));if(u.sw)return btn('s:x:cancel','やめる')+btn('s:x:swap','入れ替える','pri',u.hs==null||!u.sel.length);
    return btn('s:x:form','編成','',!!S.hit||!S.h.length)+btn('s:x:end','ターン終了','pri',!S.hit&&S.h.length>0)},
  lay(S,D,X){const C=[],L=[],u=this.ui(X),m=S.o.m||0,play=S.phase==='play'&&!S.dead;u.sel=u.sel.filter(i=>S.p[i]!=null&&(u.sw||!S.used[i]));if(!S.h.includes(u.hs))u.hs=null;if(!play)u.sw=0;
    let z=1;S.e.forEach((c,i)=>{if(c==null)return;const r=Math.floor((Math.sqrt(8*i+1)-1)/2),k=i-r*(r+1)/2,op=f4Open(S,i);C.push({c,x:3-r/2+k,y:r*.5,u:1,s:'e'+i,z:z++,dim:!op,tg:play&&!u.sw&&f4Can(S,u.sel,i)})});
    /* 場札の2。左上に4枚 */
    [0,1,2,3].forEach(s=>{const c=s*13+1,out=m===1&&!S.bag.includes(s);C.push({c,x:(s%2)*.56,y:(s>>1)*.5,u:out?0:1,z:z++,pick:S.last===s&&S.phase!=='play'||S.last===s&&!S.hit,tg:m===2&&S.next===s&&!S.dead})});
    L.push({x:0,y:1.55,w:1.6,cls:'lbl sm',h:m===2?`次は <b>${FD.SU[S.next]}</b>`:'場札'},{x:5.4,y:0,w:1.6,cls:'lbl sm',h:`のこり <b>${S.e.filter(c=>c!=null).length}</b><br>${S.turn}ターン目<br>${F4M[m]}`});
    const sm=f4Sum(S,u.sel),any=range(28).some(i=>f4Can(S,u.sel,i));
    L.push({x:0,y:4.08,w:7,cls:'lbl sm f4m',h:S.dead?'':S.phase==='refill'?(S.p.every(c=>c!=null)||!S.h.length?'この顔ぶれでよければ「決定」':'空いたところに、手札から入れる'):u.sw?(u.hs==null?'入れる手札を選ぶ':u.sel.length?`${nm(S.p[u.sel[0]])}と${nm(u.hs)}を入れ替える`:'外す仲間を選ぶ'):!u.sel.length?(S.hit?'続けて攻撃するか、ターン終了':'攻撃に使う仲間を選ぶ'):f4Jk(S,u.sel)?'A以外なら、どれでも取れる':`合計 <b>${sm}</b>${any?'　光った札を取れる':'　まだ届かない'}`});
    S.p.forEach((c,i)=>{const x=1.26+i*1.16;L.push({x,y:4.42});if(c!=null)C.push({c,x,y:4.42,u:1,s:'p'+i,z:z++,pick:u.sel.includes(i),dim:play&&!u.sw&&!!S.used[i]})});
    const n=S.h.length,per=n>9?Math.ceil(n/2):n,st=Math.min(.78,6/Math.max(1,per-1));S.h.forEach((c,j)=>{const r=j>=per?1:0,k=r?j-per:j,m2=r?n-per:per;C.push({c,x:3-(m2-1)*st/2+k*st,y:5.62+r*.62,u:1,s:'h'+c,z:z++,pick:c===u.hs,ok:S.phase==='refill'&&S.p.some(c=>c==null)||!!u.sw})});
    return{C,L}},
  cmd(X,k){const S=X.S,u=this.ui(X);if(S.dead||u.busy)return;
    if(k==='fill'&&S.phase==='refill'){X.act({c:[],go(S){S.phase='play';S.back=[]}},'flip');return}
    if(S.phase!=='play')return;
    if(k==='form'){if(S.hit||!S.h.length)return;u.sw=1;u.sel=[];u.hs=null;X.draw();return}
    if(k==='cancel'){u.sw=0;u.sel=[];u.hs=null;X.draw();return}
    if(k==='swap'&&u.sw&&u.hs!=null&&u.sel.length){const i=u.sel[0],c=u.hs;u.sw=0;u.sel=[];u.hs=null;this.turn(X,S=>{const j=S.h.indexOf(c);S.h[j]=S.p[i];S.p[i]=c;f4Ord(S.h)},[c]);return}
    if(k==='end'){if(!S.hit&&S.h.length){X.cb.say('攻撃か編成を、どちらかします');return}u.sel=[];this.turn(X,()=>{},[])}},
  /* ターンを終えて、エネミー・ターンへ。引いた2は、あとから戻して引きなおせない */
  turn(X,f,c){const S0=X.S,u=this.ui(X),pool=f4Pool(S0),at=Math.random()*pool.length|0,s=S0.fs!=null?S0.fs:pool[at];
    const fin=()=>{u.busy=0;X.skip=null;const mv=X.S.mv;X.act({c,end:1,go(S){f(S);f4Enemy(S,s)}},'flip');const S=X.S;if(S.mv===mv)return;X.h=[];const g=(S.gone||[]).filter(c=>!f4J(c)).length,j=(S.gone||[]).length-g;X.cb.say(`${FD.SN[S.last]}の2　`+(g?`${FD.SN[S.last]}の${g}枚が去りました`:'同じマークはいません')+(j?'　ジョーカーも去りました':'')+(S.full?'　場札が戻ります':''));X.draw()};
    if(S0.les||matchMedia('(prefers-reduced-motion:reduce)').matches){fin();return}
    /* ルーレット：4つのマークを光が回り、だんだん遅くなって止まる */
    const e=document.createElement('div'),m=pool.length,n=m>1?m*3+at:3;e.className='f4r';e.innerHTML=`<small>エネミー・ターン</small><div>${[0,1,2,3].map(k=>`<b class="u${k}${pool.includes(k)?'':' off'}">${FD.SU[k]}</b>`).join('')}</div><p>　</p>`;X.box.appendChild(e);u.busy=1;
    const B=[...e.querySelectorAll('b')],lit=k=>B.forEach((b,i)=>b.classList.toggle('on',i===k));let k=0,tm=0,done=0;
    const stop=()=>{if(done)return;done=1;clearTimeout(tm);lit(s);B[s].classList.add('hit');const w=range(4).filter(i=>S0.p[i]!=null&&(f4J(S0.p[i])||suit(S0.p[i])===s)).length;e.lastChild.textContent=`${FD.SN[s]}の2`+(w?`　${w}枚が去ります`:'　だれも去りません');e.classList.add(w?'bad':'safe');X.cb.snd('play');tm=setTimeout(()=>{e.remove();if(!X.gone&&X.S===S0)fin();else{u.busy=0;X.skip=null}},1050)};
    const step=()=>{if(X.gone){e.remove();return}lit(pool[k%m]);if(m>1)X.cb.snd('tick');if(k>=n){tm=setTimeout(stop,260);return}k++;tm=setTimeout(step,55+k*k*1.3)};
    X.skip=()=>{if(!done)stop();else{clearTimeout(tm);e.remove();if(X.S===S0)fin();else{u.busy=0;X.skip=null}}};step()},
  tap(X,src){const S=X.S,u=this.ui(X);if(!src||S.dead)return;const t=src[0],v=+src.slice(1);
    if(t==='p'){if(S.phase==='refill'){const k=S.back.indexOf(v);if(k<0){X.cb.say('残っている仲間は、そのままです');return}X.act({c:[S.p[v]],go(S){S.h.push(S.p[v]);f4Ord(S.h);S.p[v]=null;S.back.splice(S.back.indexOf(v),1)}});return}
      if(u.sw){u.sel=[v];X.draw();return}if(S.used[v]){X.cb.say('このターンは、もう使いました');return}
      if(u.sel.includes(v))u.sel=u.sel.filter(x=>x!==v);else if(f4J(S.p[v]))u.sel=[v];else u.sel=u.sel.filter(x=>!f4J(S.p[x])).concat(v);X.draw();return}
    if(t==='h'){if(S.phase==='refill'){const k=S.p.indexOf(null);if(k<0){X.cb.say('パーティは4枚までです');return}X.act({c:[v],go(S){S.h.splice(S.h.indexOf(v),1);S.p[k]=v;S.back.push(k)}});return}
      if(u.sw){u.hs=v;X.draw();return}X.cb.say(S.hit?'攻撃したターンは、編成できません':'手札を使うときは「編成」を押します');return}
    if(t==='e'){if(S.phase!=='play'||u.sw)return;if(!f4Open(S,v)){X.cb.say('まだ下の札が重なっています');return}if(!u.sel.length){X.cb.say('先に、攻撃に使う仲間を選びます');return}
      if(!f4Can(S,u.sel,v)){X.cb.say(f4Jk(S,u.sel)?'ジョーカーでは、Aを取れません':`合計${f4Sum(S,u.sel)}では届きません`);return}
      const sel=u.sel.slice(),cs=sel.map(i=>S.p[i]).concat(S.e[v]);u.sel=[];X.act({c:cs,go(S){sel.forEach(k=>S.used[k]=1);S.e[v]=null;S.hit++}})}},
  hint(S){if(S.phase==='refill')return{f:'空いたところへ手札を入れて「決定」。次に引かれそうなマークは避ける'};const free=range(4).filter(i=>S.p[i]!=null&&!S.used[i]);let b=null,bw=99;
    for(let m=1;m<1<<free.length;m++){const sel=free.filter((_,k)=>m>>k&1);if(sel.some(i=>f4J(S.p[i]))&&sel.length>1)continue;range(28).forEach(i=>{if(!f4Can(S,sel,i))return;const w=f4Jk(S,sel)?20-f4V(S.e[i]):f4Sum(S,sel)-f4V(S.e[i])+sel.length*.1;if(w<bw){bw=w;b={c:sel.map(k=>S.p[k]).concat(S.e[i]),t:`${sel.map(k=>nm(S.p[k])).join('＋')}で、${nm(S.e[i])}を取る`}}})}
    return b||{f:S.hit?'「ターン終了」':'取れる札がありません。「編成」で入れ替える'}}};
/* ================= 画面 ================= */
class SolX extends FD.Sol{
  get G(){return G[this.S.k]}
  won(){return this.G.won(this.S)}
  told(){return true}canFin(){return false}
  key(S){return S.t.length?JSON.stringify([S.t,S.f.map(a=>a.length),S.w.length,(S.r||[]).length]):''+S.mv}
  sig(S){return this.key(S)}
  dims(){const W=this.box.clientWidth,H=this.box.clientHeight,q=this.G.grid(this.S,W,H),B=FD.env.big||1,g=W<500?(q.w>8?2:5):9*B,cw=Math.max(18,Math.min(q.max*B,(W-g*(q.w-1))/q.w,H/(1.42*q.h))),ch=cw*1.42,x0=(W-(cw*q.w+g*(q.w-1)))/2,y0=Math.max(0,Math.min(18,(H-ch*q.h)/3));
    return{cw,ch,g,x0,y0,hv:(H-y0)/ch,tr:q.tr,wide:q.wide,nar:q.w===5,n:q.w,X:u=>x0+u*(cw+g),Y:v=>y0+v*ch}}
  pos(){const D=this.dims(),p=this.G.stock(this.S,D);return[D.X(p[0]),D.Y(p[1])]}
  slots(){}
  any(){const g=this.G,S=this.S;return g.srcs(S).some(k=>g.opts(S,k).length)||!!(g.flip&&g.flip(S))||(g.moves?g.moves(S).length>0:false)}
  look(){this.st='?';this.next=null;this.plan=null;this.back=-1;this.deadT=null;this.vis.add(this.key(this.S));const d=this.G.dead&&this.G.dead(this.S);if(d){this.st='dead';this.deadT=d[0];this.deadM=d[1];this.cb.dead(this);return}if(this.S.les||this.won())return;if(!this.G.custom&&!this.G.cmd&&!this.any()){this.st='dead';this.cb.dead(this)}}
  draw(now){const S=this.S;this.pk=(this.pk||[]).filter(c=>(S.hand||[]).includes(c));if(!this.pk.length||this.pk.length!==2)this.sac=0;const D=this.dims(),{C,L}=this.G.lay(S,D,this),used={},sel=this.sel,T=new Set(sel!=null?this.G.opts(S,sel).map(o=>o.to):[]);let z=1;
    this.box.querySelectorAll('.sl').forEach(x=>x.remove());
    L.forEach(l=>{const e=document.createElement(l.k?'button':'div');if(l.k){e.type='button';e.tok=l.k;if(l.b)e.setAttribute('aria-label','山札')}e.className='sl'+(l.r?' r':'')+(l.cls?' '+l.cls:'')+(l.gap?' gap':'')+(l.k&&T.has(l.k)?' tgt':'');if(l.h!=null)e.innerHTML=l.h;else e.textContent=l.t||'';const x=l.px!=null?l.px:D.X(l.x),y=l.py!=null?l.py:D.Y(l.y);e.style.cssText=`left:${x}px;top:${y}px;width:${l.w?D.cw*l.w+D.g*(l.w-1):D.cw}px;height:${l.h!=null&&!/hp/.test(l.cls||'')?'auto':D.ch+'px'}${l.z?';z-index:'+l.z:''}`;if(l.mh)e.style.height=l.mh+'px';this.box.prepend(e)});
    const[ox,oy]=this.pos();
    C.forEach(q=>{const c=q.c;let e=this.el[c];if(!e){e=this.el[c]=document.createElement('button');e.type='button';e.className='c sc';e.innerHTML='<img draggable="false" alt="" decoding="sync">';this.box.appendChild(e);e.style.transform=`translate(${ox}px,${oy}px)`;e.style.transition='none';e.offsetWidth}
      const x=q.px!=null?q.px:D.X(q.x),y=q.py!=null?q.py:D.Y(q.y);U.face(e,q.u?'t'+id(c):'tb',q.u?nm(c):'裏の札',now);e.style.width=D.cw+'px';e.style.transition=now?'none':'';e.style.transform=`translate(${x}px,${y}px)`;e.style.zIndex=q.z||z;z++;e.src_=q.s||null;e.dst_=q.d||null;e.tabIndex=q.s&&q.u?0:-1;
      e.classList.toggle('dimc',!!q.dim);e.classList.toggle('pick',q.s!=null&&q.s===sel||!!q.pick);e.classList.toggle('tgt',!!q.tg||!!q.d&&T.has(q.d)&&(q.s===q.d||q.d[0]==='f'&&top(S.f[+q.d.slice(1)])===c));e.classList.toggle('okc',!!q.ok);e.classList.toggle('mvc',!!q.mv);e.classList.toggle('mini',!!q.mini);if(q.mini){e.style.height=q.mini+'px';e.style.fontSize=Math.round(q.mini*.62)+'px';e.dataset.m=nm(c);e.classList.toggle('rd',[1,2].includes(FD.suit(c)))}else if(e.dataset.m){e.style.height='';delete e.dataset.m}used[c]=1});
    Object.keys(this.el).forEach(c=>{if(!used[c]){this.el[c].remove();delete this.el[c]}});this.lay=C;this.save();if(!now||!this.st)this.look();this.cb.info(this)}
  dealOrder(){return(this.lay||[]).filter(q=>q.u&&!q.dim).map(q=>q.c)}
  /* 完成の演出は、いま札がある場所から始める（時計なら、時計の12か所から） */
  partySrc(){const D=this.dims(),L=(this.lay||[]).slice().reverse();return L.map(q=>[q.c,q.px!=null?q.px:D.X(q.x),q.py!=null?q.py:D.Y(q.y)])}
  save(){if(this.S.les)return;try{const o=JSON.parse(localStorage.getItem('fuda-sol')||'{}');if(this.won())delete o[this.S.k];else o[this.S.k]=this.S;localStorage.setItem('fuda-sol',JSON.stringify(o))}catch(e){}}
  xbtn(){return this.G.btn?this.G.btn(this.S,this):''}
  cmd(k){if(this.G.cmd)this.G.cmd(this,k);if(FD.lesMark)FD.lesMark()}
  run(m,snd){this.push();this.sel=null;this.pk=[];this.sac=0;m.go(this.S);this.S.mv++;this.cb.snd(snd||'play');this.draw();if(this.won()){const w=this.G.flair&&!this.S.les&&this.G.flair(this);setTimeout(()=>{if(!this.gone)this.cb.win(this)},w||500)}}
  /* 札を動かす（練習では、ここで正しい手かを確かめる） */
  act(m,snd){this.run(m,snd)}
  flip(){const m=this.G.flip&&this.G.flip(this.S);if(!m){this.cb.say(this.S.k==='montecarlo'?'つめるすきまがありません':this.S.k==='montana'?'もうまぜなおせません':'山札はもうありません');return}this.run(m,'flip')}
  /* ルーレットが回っているあいだは、戻せない */
  undo(){if(this.f4&&this.f4.busy)return;this.sel=null;this.pk=[];super.undo()}undoTo(n){if(this.f4&&this.f4.busy)return;this.sel=null;this.pk=[];super.undoTo(n)}
  /* ヒント：先を読む計算（solhint.js）は少しずつ進めて、画面を止めない。見つけた道どおりに進むあいだは、続きをそのまま見せる */
  hint(){const S=this.S,k=S.k,P=!S.les&&FD.solPlan&&FD.solPlan[k];this.unh();if(this.st==='dead'){this.cb.dead(this);this.cb.say(this.deadM||'もう動かせる札がありません');return}if(!P){this.tell(this.G.hint(S,this.vis));return}
    const key=FD.solPlanKey[k],q=this.hp&&this.hp.find(x=>x.k===key(S));if(q){this.tell(q.h,this.hw);return}
    const id=this.hid=(this.hid||0)+1,mv=S.mv,t0=performance.now(),it=P(JSON.parse(JSON.stringify(S)));let said=0;
    const step=()=>{if(this.gone||this.hid!==id||this.S!==S||S.mv!==mv)return;const a=performance.now();let r;do r=it.next(a-t0>4500);while(!r.done&&performance.now()-a<14);if(!r.done){if(!said&&a-t0>250){said=1;this.cb.say('考えています…')}setTimeout(step);return}
      const v=r.value;this.hp=v.path;this.hw=v.r;const no=v.r==='dead'&&(k!=='montana'||!S.rd);if(no){this.hp=null;this.cb.say('ここからは完成できません。戻すか、配りなおす');return}if(v.path.length)this.tell(v.path[0].h,v.r);else this.tell(k==='montana'&&S.rd?{f:'まぜなおす'}:this.G.hint(S,this.vis),'?')};step()}
  unh(){this.box.querySelectorAll('.hintc').forEach(e=>e.classList.remove('hintc'));this.hb=null}
  /* ヒントを見せる。c 札　k 行き先　f 札を使わない手　b 押すボタン */
  tell(h,w){if(!h){this.cb.say('いい手がありません。戻すか、配りなおす');return}const S=this.S,u=this.f4,sw=u&&u.sw;let c=h.c||[],b=h.b||null,t=h.t||h.f;
    if(h.pre&&!sw){c=[];b=h.pre}else if(sw&&!h.pre){c=[];b='x:cancel'}
    c.forEach(c=>this.el[c]&&this.el[c].classList.add('hintc'));if(h.f&&!b&&this.G.flip){if(S.st.length)this.stk();b='deal'}
    /* 行き先：列や土台なら、いちばん上の札を囲む。空いた場所なら、その枠 */
    if(h.k&&!(h.pre&&!sw)){if(h.k==='st')this.stk();else{const e=Object.values(this.el).filter(x=>x.dst_===h.k&&(x.src_===h.k||h.k==='wp'||h.k[0]==='f')).sort((a,b)=>b.style.zIndex-a.style.zIndex)[0]||[...this.box.querySelectorAll('.sl')].find(x=>x.tok===h.k);if(e)e.classList.add('hintc')}}
    this.hb=b?'s:'+b:null;this.cb.info(this);this.cb.say((w==='?'?'ひとまず：':'おすすめ：')+t)}
  down(e){if(this.skip){this.skip();return}const el=e.target.closest('.sc,.sl');if(!el||e.button)return;const S=this.S,g=this.G,src=el.src_||el.tok||null,dst=el.dst_||el.tok||null;if(src==null&&dst==null||S.dead)return;e.preventDefault();/* 札を何枚か選ぶ遊びでは、選び終わるまで光らせておく */if(g.tap){g.tap(this,src);return}this.unh();
    if(src==='st'){this.flip();return}
    if(this.sel!=null){const o=g.opts(S,this.sel).find(o=>o.to===dst||o.to===src);if(o){this.act(o);return}if(this.sel===src){this.sel=null;this.draw();return}}
    const O=src!=null?g.opts(S,src):[];
    if(!O.length){this.sel=null;this.draw();if(el.classList.contains('sc'))el.animate([{translate:'0'},{translate:'-5px'},{translate:'5px'},{translate:'0'}],180);return}
    /* 行き先が1つ（空いた列どうしは同じもの）なら、そのまま動かす */
    if(O.length===1&&!O[0].ask||O.every(o=>o.e)||O[0].to==='x'){this.act(O[0]);return}this.sel=src;this.draw()}
}
FD.solX={};Object.keys(G).forEach(k=>{FD.sols[k]={name:G[k].name,opts:G[k].op,tn:G[k].tn,sn:G[k].sn};FD.solX[k]=(o,seed)=>G[k].deal(o,seed);FD.solClass[k]=SolX});
FD.solG=G;
})();
