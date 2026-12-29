/* ハーツ・ページワン・51・ジンラミー・ハイ＆ロー・バカラ */
(function(){
'use strict';
const FD=globalThis.FD,{ev,bad,take,rnd,shuffle,range,suit,rank,clone,sum}=FD;
const LEN={k:'len',l:'回数',c:[[1,'1回'],[3,'3回'],[5,'5回']],d:3},hi=c=>rank(c)===1?14:rank(c);
const hide=(S,p)=>{const V=clone(S);V.rs=0;if(S.hand)V.hand=S.hand.map((h,i)=>i===p||S.phase==='end'?h:h.length);if(S.deck)V.deck=S.deck.length;return V};
const next=function(S){if(S.phase==='end'&&!S.over)this.deal(S)};
const mean=(n,f)=>{let s=0;for(let i=0;i<n;i++)s+=f();return s/n};

/* ================= ハーツ ================= ♥1点・♠Q 13点。少ない人の勝ち */
const SQ=11,C2=40,pt=c=>suit(c)===1?1:c===SQ?13:0,hs=h=>h.sort((a,b)=>[3,2,0,1].indexOf(suit(a))-[3,2,0,1].indexOf(suit(b))||hi(a)-hi(b));
function hLegal(S,p){const h=S.hand[p],T=S.trick;
  if(!T.length){if(S.tn===0)return[C2];if(S.brk)return h;const n=h.filter(c=>suit(c)!==1);return n.length?n:h}
  const f=h.filter(c=>suit(c)===suit(T[0].c));if(f.length)return f;if(S.tn===0){const n=h.filter(c=>!pt(c));return n.length?n:h}return h}
const hWin=T=>T.reduce((b,x)=>suit(x.c)===suit(T[0].c)&&hi(x.c)>hi(b.c)?x:b).s;
FD.htLegal=hLegal;FD.htPt=pt;
function hPick(V,p,r,noise){const L=hLegal(V,p),T=V.trick,h=V.hand[p];if(L.length===1)return L[0];const gone=V.used.concat(T.map(x=>x.c)),qOut=!gone.includes(SQ)&&!h.includes(SQ);let b=null,bs=-1e9;
  const moon=V.pt[p]>=9&&V.pt.every((x,q)=>q===p||!x);
  L.forEach(c=>{const s=suit(c),v=hi(c);let k;
    if(!T.length){const out=range(13).filter(i=>!gone.includes(s*13+i)&&!h.includes(s*13+i)),lo=out.filter(i=>hi(s*13+i)<v).length,up=out.length-lo;k=up*1.1-lo*.55-(s===1?1:0);if(!out.length)k=-6;if(s===0&&qOut&&v>12)k-=9;if(c===SQ)k-=14;if(s===0&&qOut&&v<12)k+=1.6}
    else if(s===suit(T[0].c)){const top=Math.max(...T.filter(x=>suit(x.c)===s).map(x=>hi(x.c))),ps=sum(T.map(x=>pt(x.c))),last=T.length===3;
      if(v<top)k=6+v*.35+(c===SQ?20:0);else{k=last?(ps?-ps*1.4:5+v*.2):-ps*1.4-(3-T.length)*(s===1?1.4:.9)-(V.tn===0?-4:0)+(V.tn===0?v*.3:-v*.25);if(c===SQ)k-=18;if(s===0&&qOut&&v>12)k-=last?0:7}}
    else k=c===SQ?40:s===1?12+v*.7:(s===0&&v>12&&qOut?14:0)+v*.6-h.filter(x=>suit(x)===s).length*.5;
    if(moon&&V.tn>4)k=T.length?(s===suit(T[0].c)&&v>Math.max(...T.filter(x=>suit(x.c)===s).map(x=>hi(x.c)))?9:-pt(c)*3):v;
    k+=r()*noise;if(k>bs){bs=k;b=c}});return b}
function hSim(V,p,c0,r){const S=clone(V);S.rs=(r()*2**31)|0;const seen=new Set(V.hand[p].concat(V.used,V.trick.map(x=>x.c))),un=range(52).filter(c=>!seen.has(c)),R=()=>rnd(S);
  for(let k=0;k<12;k++){shuffle(S,un);const need=V.hand.map((h,q)=>q===p?0:h),H=range(4,()=>[]);let ok=true;
    for(const c of un.slice().sort((a,b)=>range(4).filter(q=>V.vd[q][suit(b)]).length-range(4).filter(q=>V.vd[q][suit(a)]).length)){let o=range(4).filter(q=>H[q].length<need[q]&&!V.vd[q][suit(c)]);if(!o.length){ok=false;o=range(4).filter(q=>H[q].length<need[q])}H[o[R()*o.length|0]].push(c)}
    S.hand=H.map((h,q)=>q===p?V.hand[p].slice():h);if(ok)break}
  let q=p,c=c0;for(let i=0;i<60;i++){take(S.hand[q],c);if(suit(c)===1)S.brk=true;S.trick.push({s:q,c});if(S.trick.length===4){const w=hWin(S.trick);S.pt[w]+=sum(S.trick.map(x=>pt(x.c)));S.used.push(...S.trick.map(x=>x.c));S.trick=[];S.tn++;q=w}else q=(q+1)%4;if(!S.hand[q].length)break;c=hPick(S,q,R,1.5)}
  const m=S.pt.indexOf(26);return m<0?-S.pt[p]:m===p?26:-26}
FD.reg({
  id:'hearts',cat:'trump',name:'ハーツ',min:4,max:4,n:4,sub:'4人',lv:true,
  opts:[{k:'len',l:'回数',c:[[1,'1回'],[4,'4回'],[8,'8回']],d:4}],
  all:S=>[S.hand,S.trick.map(x=>x.c),S.used],
  init(S){this.deal(S)},
  deal(S){S.round++;const d=shuffle(S,range(52));S.hand=range(4,()=>hs(d.splice(0,13)));S.dir=[1,3,2,0][(S.round-1)%4];S.sel=Array(4).fill(null);S.recv=null;S.trick=[];S.used=[];S.tn=0;S.pt=[0,0,0,0];S.brk=false;S.vd=range(4,()=>[0,0,0,0]);S.sum=null;S.win=-1;S.turn=-1;S.phase='pass';ev(S,'deal');if(!S.dir)this.start(S)},
  start(S){S.turn=S.hand.findIndex(h=>h.includes(C2));S.phase='play'},
  actors(S){return S.phase==='pass'?range(4).filter(q=>!S.sel[q]):S.phase==='play'?[S.turn]:[]},
  auto(S){return S.phase==='trick'?1250:0},
  step(S){if(S.phase!=='trick')return;const w=S.win,g=S.trick.map(x=>x.c),k=sum(g.map(pt));S.pt[w]+=k;S.used.push(...g);S.trick=[];S.tn++;S.turn=w;ev(S,'take',w,k?`＋${k}点`:'');S.phase='play';if(!S.hand[w].length)this.end(S)},
  act(S,p,a){
    if(S.phase==='pass'&&a.t==='give'){if(S.sel[p]||!Array.isArray(a.c)||a.c.length!==3||new Set(a.c).size!==3||!a.c.every(c=>S.hand[p].includes(c)))bad('3枚選んでください');S.sel[p]=a.c.slice();ev(S,'put',p);
      if(S.sel.every(Boolean)){S.sel.forEach((c,q)=>c.forEach(x=>take(S.hand[q],x)));S.recv=range(4,()=>[]);S.sel.forEach((c,q)=>{const t=(q+S.dir)%4;S.hand[t].push(...c);S.recv[t]=c});S.hand.forEach(hs);this.start(S)}return}
    if(S.phase!=='play'||p!==S.turn||a.t!=='play')bad();
    if(!hLegal(S,p).includes(a.c))bad(S.trick.length?'最初と同じマークを出してください':S.tn===0?'♣2から始めます':'♥はまだ最初に出せません');
    take(S.hand[p],a.c);if(S.trick.length&&suit(a.c)!==suit(S.trick[0].c))S.vd[p][suit(S.trick[0].c)]=1;if(suit(a.c)===1&&!S.brk){S.brk=true;if(S.trick.length)ev(S,'say',p,'ハート解禁')}
    S.trick.push({s:p,c:a.c});ev(S,'play',p,a.c===SQ?'♠Q！':'');S.recv=S.tn>0?null:S.recv;if(S.trick.length===4){S.win=hWin(S.trick);S.phase='trick'}else S.turn=(p+1)%4},
  end(S){const m=S.pt.indexOf(26),d=m<0?S.pt.slice():S.pt.map((_,q)=>q===m?0:26);d.forEach((x,q)=>S.tot[q]+=x);S.sum={d,moon:m};S.phase='end';const w=d.indexOf(Math.min(...d));ev(S,'win',w,m>=0?'シュート・ザ・ムーン！':'');if(S.round>=S.o.len)FD.finish(S,S.tot,true)},
  next,
  view(S,p){const V=hide(S,p);V.sel=S.sel.map((x,q)=>q===p?x:x?1:null);V.recv=S.recv?S.recv.map((x,q)=>q===p?x:null):null;return V},
  cpu(V,p,r,lv){const h=V.hand[p];
    if(V.phase==='pass'){const n=s=>h.filter(c=>suit(c)===s).length,k=c=>{const s=suit(c),v=hi(c);if(s===0)return n(0)>=5?v*.1:c===SQ?30:v>12?26:-4;return v+(s===1?3:0)+(n(s)<=2?4:0)+r()*(lv?1:14)};return{t:'give',c:h.map(c=>[k(c),c]).sort((a,b)=>b[0]-a[0]).slice(0,3).map(x=>x[1])}}
    if(lv<2)return{t:'play',c:hPick(V,p,r,lv?1:45)};
    const L=hLegal(V,p);if(L.length===1)return{t:'play',c:L[0]};const g=hPick(V,p,r,.2);let b=null,bs=-1e9;L.forEach(c=>{const s=(c===g?.4:0)+mean(28,()=>hSim(V,p,c,r));if(s>bs){bs=s;b=c}});return{t:'play',c:b}}
});

/* ================= ページワン ================= 同じマークか同じ数字を重ねる */
const pv=c=>{const r=rank(c);return r===8?50:r===2?20:Math.min(10,r)};
const pOk=(S,c)=>{const r=rank(c),t=S.top;if(S.pen)return r===2;return r===8||suit(c)===S.su||r===rank(t)};
FD.pgOk=pOk;
FD.reg({
  id:'page',cat:'trump',name:'ページワン',min:2,max:5,n:4,sub:'2〜5人',
  opts:[LEN,{k:'two',l:'2で2枚引かせる',b:1,d:true},{k:'j',l:'Jで1人とばす',b:1,d:true},{k:'q',l:'Qで逆回り',b:1,d:true},{k:'kk',l:'Kでもう1回',b:1,d:false}],
  all:S=>[S.hand,S.deck,S.pile],
  init(S){S.dealer=rnd(S)*S.n|0;this.deal(S)},
  deal(S){S.round++;let d;do d=shuffle(S,range(52));while([8,2,11,12,13].includes(rank(d[51])));S.pile=[d.pop()];S.top=S.pile[0];S.su=suit(S.top);S.hand=range(S.n,()=>d.splice(0,S.n===2?7:6).sort((a,b)=>a-b));S.deck=d;S.dir=1;S.pen=0;S.dr=null;S.stk=0;S.sum=null;S.turn=S.dealer;S.phase='play';ev(S,'deal')},
  actors(S){return S.phase==='play'?[S.turn]:[]},auto(){return 0},step(){},
  draw(S,p,n){const o=[];for(let i=0;i<n;i++){if(!S.deck.length&&S.pile.length>1){const t=S.pile.pop();S.deck=shuffle(S,S.pile);S.pile=[t];ev(S,'say',-1,'山札を切りなおし')}if(!S.deck.length)break;o.push(S.deck.pop())}S.hand[p].push(...o);S.hand[p].sort((a,b)=>a-b);return o},
  go(S,k){S.turn=((S.turn+S.dir*k)%S.n+S.n)%S.n;S.dr=null},
  act(S,p,a){
    if(S.phase!=='play'||p!==S.turn)bad();
    if(a.t==='play'){const c=a.c,r=rank(c);if(!S.hand[p].includes(c)||!pOk(S,c))bad('その札は重ねられません');if(r===8&&!(a.su>=0&&a.su<4))bad('マークを選んでください');
      take(S.hand[p],c);S.pile.push(c);S.top=c;S.su=r===8?a.su:suit(c);S.stk=0;const n=S.hand[p].length;let k=1,x='';
      if(r===8)x=FD.SU[a.su]+'にする';if(r===2&&S.o.two){S.pen+=2;x=`＋${S.pen}枚`}if(r===11&&S.o.j){k=2;x='1人とばし'}if(r===12&&S.o.q){if(S.n===2){k=2;x='もう1回'}else{S.dir*=-1;x='逆回り'}}if(r===13&&S.o.kk){k=0;x='もう1回'}
      ev(S,'play',p,n===1?'ページワン！':x);if(!n){this.end(S,p);return}this.go(S,k);return}
    if(a.t==='draw'&&S.dr===null){if(S.pen){const n=S.pen;S.pen=0;this.draw(S,p,n);ev(S,'draw',p,`${n}枚引く`);this.go(S,1);return}
      const o=this.draw(S,p,1);if(!o.length){ev(S,'pass',p,'パス');if(++S.stk>=S.n){this.end(S,-1);return}this.go(S,1);return}
      S.dr=o[0];ev(S,'draw',p);if(!S.hand[p].some(c=>pOk(S,c))){ev(S,'pass',p,'パス');this.go(S,1)}return}
    if(a.t==='pass'&&S.dr!==null){ev(S,'pass',p,'パス');this.go(S,1);return}
    bad()},
  end(S,w){const d=S.hand.map((h,q)=>q===w?0:sum(h.map(pv)));d.forEach((x,q)=>S.tot[q]+=x);S.sum={w,d};S.phase='end';S.dealer=w<0?S.dealer:w;ev(S,'win',w,w<0?'':'あがり！');if(S.round>=S.o.len)FD.finish(S,S.tot,true)},
  next,
  view(S,p){const V=hide(S,p);V.pn=S.pile.length;V.pile=S.pile.slice(-3);if(p!==S.turn)V.dr=S.dr===null?null:-1;return V},
  cpu(V,p,r,lv){const h=V.hand[p],L=h.filter(c=>pOk(V,c));if(!L.length)return V.dr===null?{t:'draw'}:{t:'pass'};const q=((p+V.dir)%V.n+V.n)%V.n,nx=typeof V.hand[q]==='number'?V.hand[q]:V.hand[q].length,cnt=s=>h.filter(c=>suit(c)===s&&rank(c)!==8).length;
    const su=[0,1,2,3].sort((a,b)=>cnt(b)-cnt(a))[0],k=c=>{const t=rank(c);let v=pv(c)*.15+cnt(suit(c))*.8;if(t===8)v=nx<=2||h.length<=2?3:-6;if(t===2||t===11)v+=nx<=2?6:-1;return v+r()*(lv===0?9:1)};
    const c=L.map(c=>[k(c),c]).sort((a,b)=>b[0]-a[0])[0][1];return{t:'play',c,su:rank(c)===8?su:undefined}}
});

/* ================= 51 ================= 5枚を同じマークでそろえて、合計を51に近づける */
const fv=c=>rank(c)===1?11:Math.min(10,rank(c)),fs=h=>Math.max(...[0,1,2,3].map(s=>sum(h.filter(c=>suit(c)===s).map(fv))));
FD.ff={v:fv,s:fs};
FD.reg({
  id:'fifty',cat:'trump',name:'51',min:2,max:5,n:4,sub:'2〜5人',lv:true,
  opts:[LEN],
  all:S=>[S.hand,S.field,S.deck,S.dis],
  init(S){S.dealer=rnd(S)*S.n|0;this.deal(S)},
  deal(S){S.round++;const d=shuffle(S,range(52));S.hand=range(S.n,()=>d.splice(0,5).sort((a,b)=>a-b));S.field=d.splice(0,5);S.deck=d;S.dis=[];S.lap=0;S.stop=-1;S.fl=false;S.hot=[];S.sum=null;S.turn=S.first=S.dealer;S.phase='play';ev(S,'deal')},
  actors(S){return S.phase==='play'?[S.turn]:[]},auto(){return 0},step(){},
  act(S,p,a){
    if(S.phase!=='play'||p!==S.turn)bad();S.hot=[];const h=S.hand[p];
    if(a.t==='swap'){const i=S.field.indexOf(a.to);if(i<0||!h.includes(a.c))bad();take(h,a.c);S.field[i]=a.c;h.push(a.to);S.hot=[a.c];ev(S,'play',p)}
    else if(a.t==='all'){S.hand[p]=S.field;S.field=h;S.hot=h.slice();ev(S,'play',p,'全部取りかえ')}
    else if(a.t==='flush'){if(S.fl||S.deck.length<5)bad();S.dis.push(...S.field);S.field=S.deck.splice(0,5);S.fl=true;ev(S,'flip',p,'場を流す');return}
    else if(a.t==='stop'){if(!S.lap||S.stop>=0)bad('まだストップできません');S.stop=p;ev(S,'rev',p,'ストップ！')}
    else if(a.t==='pass')ev(S,'pass',p,'替えない');else bad();
    S.hand[p].sort((x,y)=>x-y);S.fl=false;if(fs(S.hand[p])===51&&S.stop!==p){ev(S,'rev',p,'51！');this.end(S);return}
    S.turn=(p+1)%S.n;if(S.turn===S.first)S.lap++;if(S.turn===S.stop||S.lap>=12)this.end(S)},
  end(S){const v=S.hand.map(fs),d=v.map(x=>v.filter(y=>y<x).length);d.forEach((x,q)=>S.tot[q]+=x);const w=v.indexOf(Math.max(...v));S.sum={v,d,w};S.phase='end';S.dealer=(S.dealer+1)%S.n;ev(S,'win',w);if(S.round>=S.o.len)FD.finish(S,S.tot)},
  next,
  view:(S,p)=>hide(S,p),
  cpu(V,p,r,lv){const h=V.hand[p],now=fs(h),val=x=>{const a=[0,1,2,3].map(s=>{const g=x.filter(c=>suit(c)===s);return sum(g.map(fv))+g.length*1.5}).sort((m,n)=>n-m);return a[0]+a[1]*.12};
    if(V.stop<0&&V.lap){if(lv<2?now>=[36,42][lv]+V.n-2:now>=30&&mean(120,()=>{const un=range(52).filter(c=>!h.includes(c)&&!V.field.includes(c)&&!V.dis.includes(c)),F=V.field;let ok=1;for(let q=1;q<V.n;q++){const g=[];for(let i=0;i<5;i++)g.push(un.splice(r()*un.length|0,1)[0]);/* 相手も何周か集めているはず */let x=g;for(let k=0;k<=V.lap;k++){const pool=k===V.lap?F:range(5,()=>un[r()*un.length|0]);let b=[fs(x),x];x.forEach(c=>pool.forEach(t=>{const y=x.filter(z=>z!==c).concat(t),v=fs(y);if(v>b[0]&&new Set(y).size===5)b=[v,y]}));x=b[1]}if(fs(x)>=now)ok=0}return ok})>=.5+.2/V.n)return{t:'stop'}}
    const o=[[val(h),{t:'pass'}],[val(V.field),{t:'all'}]];h.forEach(c=>V.field.forEach(to=>o.push([val(h.filter(x=>x!==c).concat(to))+r()*(lv===0?9:.2),{t:'swap',c,to}])));o.sort((a,b)=>b[0]-a[0]);
    const b=o[0];if(V.stop>=0){const f=o.filter(x=>x[1].t!=='flush').map(([,a])=>[fs(a.t==='pass'?h:a.t==='all'?V.field:h.filter(x=>x!==a.c).concat(a.to)),a]).sort((x,y)=>y[0]-x[0])[0];if(!V.fl&&V.deck>=5&&lv&&f[0]<34&&f[0]-now<5)return{t:'flush'};return f[1]}
    if(b[1].t==='pass'||b[0]-val(h)<2){if(!V.fl&&V.deck>=5&&lv)return{t:'flush'}}return b[1]}
});

/* ================= ジンラミー ================= */
const gv=c=>Math.min(10,rank(c));
/* 組の分け方を全部ためす。f(組, 残り) */
function parts(h,f){const c=h.slice().sort((a,b)=>a-b),n=c.length,M=range(n,()=>[]),at=new Map(c.map((x,i)=>[x,i]));
  for(let r=1;r<=13;r++){const g=[0,1,2,3].map(s=>s*13+r-1).filter(x=>at.has(x));if(g.length>=3){const L=g.length===4?[g,...g.map(x=>g.filter(y=>y!==x))]:[g];L.forEach(m=>{const k=m.map(x=>at.get(x));M[Math.min(...k)].push(k)})}}
  for(let i=0;i<n;i++){const m=[i];for(let x=c[i]+1;at.has(x)&&suit(x)===suit(c[i]);x++){m.push(at.get(x));if(m.length>=3)M[i].push(m.slice())}}
  const u=Array(n).fill(0),ms=[],dd=[];const go=i=>{while(i<n&&u[i])i++;if(i>=n){f(ms,dd);return}
    M[i].forEach(m=>{if(m.some(k=>u[k]))return;m.forEach(k=>u[k]=1);ms.push(m.map(k=>c[k]));go(i+1);ms.pop();m.forEach(k=>u[k]=0)});dd.push(c[i]);go(i+1);dd.pop()};go(0)}
function best(h){let b=null;parts(h,(m,d)=>{const v=sum(d.map(gv));if(!b||v<b.v)b={v,m:m.map(x=>x.slice()),d:d.slice()}});return b}
const fitM=(m,c)=>rank(m[0])===rank(m[1])?rank(c)===rank(m[0]):suit(c)===suit(m[0])&&(c===Math.min(...m)-1&&rank(c)<rank(Math.min(...m))||c===Math.max(...m)+1&&rank(c)>1);
/* 相手の組に付けられる札を付けて、残りを最小にする */
function layoff(h,K){let b=null;parts(h,(m,d)=>{const k=K.map(x=>x.slice()),l=[];let r=d.slice();for(let go=true;go;){go=false;for(const c of r){const t=k.find(x=>fitM(x,c));if(t){t.push(c);l.push(c);r=r.filter(x=>x!==c);go=true;break}}}const v=sum(r.map(gv));if(!b||v<b.v)b={v,m:m.map(x=>x.slice()),d:r,l}});return b}
FD.gin={best,v:gv,layoff};
FD.reg({
  id:'gin',cat:'trump',name:'ジンラミー',min:2,max:2,n:2,sub:'2人',lv:true,
  opts:[{k:'goal',l:'終わり',c:[[0,'1回'],[50,'50点'],[100,'100点']],d:50}],
  all:S=>[S.hand,S.deck,S.dis],
  init(S){S.dealer=rnd(S)*2|0;this.deal(S)},
  deal(S){S.round++;const d=shuffle(S,range(52));S.hand=range(2,()=>d.splice(0,10).sort((a,b)=>a-b));S.dis=[d.pop()];S.deck=d;S.tk=[[],[]];S.got=null;S.fr='';S.sum=null;S.turn=1-S.dealer;S.phase='draw';ev(S,'deal')},
  actors(S){return S.phase==='draw'||S.phase==='drop'?[S.turn]:[]},auto(){return 0},step(){},
  act(S,p,a){
    if(p!==S.turn)bad();
    if(S.phase==='draw'&&a.t==='draw'){const d=a.f==='dis';if(d&&!S.dis.length)bad();const c=d?S.dis.pop():S.deck.pop();S.hand[p].push(c);S.got=c;S.fr=d?'dis':'deck';if(d)S.tk[p].push(c);S.phase='drop';ev(S,d?'take':'draw',p);return}
    if(S.phase==='drop'&&a.t==='drop'){if(!S.hand[p].includes(a.c))bad();if(S.fr==='dis'&&a.c===S.got)bad('取ったばかりの札は捨てられません');const r=S.hand[p].filter(c=>c!==a.c),b=best(r);if(a.k&&b.v>10)bad('残りが10点以下のときだけノックできます');
      S.hand[p]=r.sort((x,y)=>x-y);S.dis.push(a.c);S.tk[p]=S.tk[p].filter(c=>c!==a.c);S.got=null;ev(S,'put',p,a.k?b.v?'ノック！':'ジン！':'');if(a.k){this.end(S,p,b);return}
      if(S.deck.length<=2){this.end(S,-1);return}S.turn=1-p;S.phase='draw';return}
    bad()},
  end(S,p,b){S.phase='end';
    if(p<0){S.sum={w:-1,k:-1,p:0,t:'draw',H:S.hand.map(best)};ev(S,'draw',-1,'流れ')}
    else{const q=1-p,o=b.v?layoff(S.hand[q],b.m):best(S.hand[q]),H=[];H[p]=b;H[q]=o;let w=p,v,t;if(!b.v){t='gin';v=25+o.v}else if(o.v<=b.v){t='under';w=q;v=25+b.v-o.v}else{t='knock';v=o.v-b.v}
      S.tot[w]+=v;S.sum={w,k:p,p:v,t,H};S.dealer=1-w;ev(S,'win',w)}
    if(!S.o.goal&&p>=0||S.o.goal&&Math.max(...S.tot)>=S.o.goal||S.round>=40)FD.finish(S,S.tot)},
  next,
  view(S,p){const V=hide(S,p);if(p!==S.turn&&S.fr!=='dis')V.got=null;V.dn=S.dis.length;V.dis=S.dis.slice(-2);V.old=S.dis.slice();return V},
  cpu(V,p,r,lv){const h=V.hand[p],near=(c,g)=>g.filter(x=>x!==c&&(rank(x)===rank(c)||suit(x)===suit(c)&&Math.abs(rank(x)-rank(c))<=2)).length;
    if(V.phase==='draw'){const c=V.dis[V.dis.length-1],b0=best(h).v;if(c===undefined)return{t:'draw',f:'deck'};const g=h.concat(c),b=Math.min(...h.map(x=>best(g.filter(y=>y!==x)).v)),m=best(g).m.some(x=>x.includes(c));return{t:'draw',f:m&&b<b0-(lv?1:4)||b===0?'dis':'deck'}}
    const o=h.filter(c=>!(V.fr==='dis'&&c===V.got)).map(c=>{const g=h.filter(x=>x!==c),b=best(g);let k=-b.v+r()*[9,4,.3][lv];
      if(lv===1)k-=near(c,b.d.concat(c))*1.5;
      /* つよい：あと1枚で組になる待ちが、まだ残っている枚数で比べる */
      if(lv===2){const dead=x=>V.old.includes(x)||h.includes(x)||V.tk[1-p].includes(x);let out=0;const D=b.d;for(let i=0;i<D.length;i++)for(let j=i+1;j<D.length;j++){const x=Math.min(D[i],D[j]),y=Math.max(D[i],D[j]);if(rank(x)===rank(y))out+=[0,1,2,3].filter(s=>!dead(s*13+rank(x)-1)).length;else if(suit(x)===suit(y)&&y-x<=2){if(y-x===2)out+=dead(x+1)?0:1;else{if(rank(x)>1&&!dead(x-1))out++;if(rank(y)<13&&!dead(y+1))out++}}}
        b.m.forEach(m=>{if(rank(m[0])!==rank(m[1])){const x=Math.min(...m),y=Math.max(...m);if(rank(x)>1&&!dead(x-1))out+=.5;if(rank(y)<13&&!dead(y+1))out+=.5}});k+=out*1.2;k-=V.tk[1-p].filter(x=>fitM([x,x+1],c)||rank(x)===rank(c)||suit(x)===suit(c)&&Math.abs(x-c)<=2).length*1.2}return[k,c,b.v]}).sort((a,b)=>b[0]-a[0])[0];
    const m=Math.min(...h.map(c=>best(h.filter(x=>x!==c)).v));if(m<=10){const e=h.filter(c=>!(V.fr==='dis'&&c===V.got)).map(c=>[best(h.filter(x=>x!==c)).v,c]).sort((a,b)=>a[0]-b[0])[0];if(lv||e[0]<=5)return{t:'drop',c:e[1],k:true}}
    return{t:'drop',c:o[1]}}
});

/* ================= カシスを賭ける2つ ================= */
const BUY=[{k:'buy',l:'持ちこみ',c:[[50,'50'],[100,'100'],[300,'300'],[500,'500']],d:100},{k:'stake',l:'カシスを賭ける',b:1,d:true}];
const quit=S=>FD.finish(S,S.chip.map(c=>c-S.o.buy),false,s=>(S.chip[s]>=S.o.buy?'+':'')+(S.chip[s]-S.o.buy));
/* ハイ＆ロー：当たる見こみの逆数だけ増える（公平）。同じ数字は増減なし。1未満は切り捨て */
const odd=S=>{const g=S.hist,v=hi(g[g.length-1]),L=range(52).filter(c=>!g.includes(c)),u=L.filter(c=>hi(c)>v).length,d=L.filter(c=>hi(c)<v).length;return{hi:u?(u+d)/u:0,lo:d?(u+d)/d:0,pu:u/L.length,pd:d/L.length}};
FD.hlOdd=odd;
FD.reg({
  id:'highlow',free:S=>S.phase==='bet',cat:'trump',name:'ハイ＆ロー',min:1,max:1,n:1,sub:'1人',cash:true,opts:BUY,
  all:S=>[S.deck,S.hist],
  init(S){S.chip=[S.o.buy];S.out=[false];this.deal(S)},
  deal(S){S.round++;S.deck=shuffle(S,range(52));S.hist=[S.deck.pop()];S.bets=[null];S.base=0;S.pot=0;S.win=0;S.ok=0;S.sum=null;S.phase='bet';ev(S,'deal')},
  actors(S){return S.phase==='bet'||S.phase==='play'?[0]:[]},
  auto(S){return S.phase==='show'?900:0},
  step(S){if(S.phase!=='show')return;if(S.ok<0){this.end(S,0);return}if(S.win>=10||!S.deck.length){this.end(S,Math.floor(S.pot+1e-6));return}S.phase='play'},
  act(S,p,a){
    if(S.phase==='bet'&&a.t==='bet'){const x=a.x|0;if(x<1||x>S.chip[0])bad('賭ける数を確かめてください');S.chip[0]-=x;S.base=S.pot=x;S.bets=[[x]];S.phase='play';ev(S,'chip',0);return}
    if(S.phase!=='play')bad();
    if(a.t==='cash'){if(!S.win)bad();this.end(S,Math.floor(S.pot+1e-6));return}
    if(a.t==='guess'){const o=odd(S),m=a.hi?o.hi:o.lo;if(!m)bad('それより'+(a.hi?'上':'下')+'の札はありません');const v=hi(S.hist[S.hist.length-1]),c=S.deck.pop(),w=hi(c);S.hist.push(c);S.ok=w===v?0:(w>v)===!!a.hi?1:-1;if(S.ok>0){S.pot*=m;S.win++}if(S.ok<0)S.pot=0;S.bets=[[Math.floor(S.pot+1e-6)]];S.phase='show';ev(S,'flip',0);return}
    bad()},
  def(S){return S.phase==='play'&&S.win?{t:'cash'}:null},
  end(S,x){S.chip[0]+=x;S.bets=[null];S.sum={d:[x-S.base],got:x,win:S.win};S.phase='end';ev(S,'settle',-1,'',{d:S.sum.d});if(S.chip[0]<1){S.out[0]=true;quit(S)}},
  quit,leave(S){S.out[0]=true},next,
  view(S){const V=clone(S);V.rs=0;V.deck=S.deck.length;return V},
  cpu(V,p,r){if(V.phase==='bet')return{t:'bet',x:Math.min(V.chip[0],Math.max(1,Math.ceil(V.o.buy/10)))};const o=odd(V),b=Math.max(o.pu,o.pd);if(V.win>=3&&b<.72||V.win>=6)return{t:'cash'};return{t:'guess',hi:o.pu>=o.pd}}
});
/* バカラ（プント・バンコ）。バンカーは6で勝ったとき半分 */
const bv=a=>sum(a.map(c=>rank(c)>=10?0:rank(c)))%10;
FD.bacV=bv;
FD.reg({
  id:'bacc',cat:'trump',name:'バカラ',min:1,max:4,n:1,sub:'1〜4人',cash:true,opts:BUY,
  all:S=>[S.deck,S.side],
  init(S){S.chip=Array(S.n).fill(S.o.buy);S.out=Array(S.n).fill(false);S.log=[];this.deal(S)},
  deal(S){S.round++;S.deck=shuffle(S,range(52));S.side=[[],[]];S.bets=Array(S.n).fill(null);S.sum=null;S.phase='bet';ev(S,'deal')},
  live:S=>range(S.n).filter(s=>!S.out[s]),
  actors(S){return S.phase==='bet'?this.live(S).filter(s=>!S.bets[s]):[]},
  auto(S){return S.phase==='go'?750:0},
  def:(S)=>S.phase==='bet'?{t:'skip'}:null,
  act(S,p,a){if(S.phase!=='bet'||S.bets[p]||S.out[p])bad();
    if(a.t==='skip'){S.bets[p]=[0,0,0];ev(S,'pass',p,'見送り')}
    else if(a.t==='bet'){const b=(a.b||[]).map(x=>x|0),t=sum(b);if(b.length!==3||b.some(x=>x<0)||t<1||t>S.chip[p])bad('賭ける数を確かめてください');S.bets[p]=b;S.chip[p]-=t;ev(S,'chip',p)}else bad();this.ready(S)},
  ready(S){if(this.live(S).every(s=>S.bets[s]))S.phase='go'},
  step(S){if(S.phase!=='go')return;const[P,B]=S.side,n=P.length+B.length,d=i=>{S.side[i].push(S.deck.pop());ev(S,'flip',-1)};
    if(n<4)return d(n%2);const p=bv(P),b=bv(B);if(n===4&&(p>=8||b>=8))return this.settle(S);
    if(P.length===2&&B.length===2&&p<=5)return d(0);
    if(B.length===2){let t;if(P.length===2)t=b<=5;else{const x=bv([P[2]]);t=b<=2||b===3&&x!==8||b===4&&x>=2&&x<=7||b===5&&x>=4&&x<=7||b===6&&(x===6||x===7)}if(t)return d(1)}
    this.settle(S)},
  settle(S){const p=bv(S.side[0]),b=bv(S.side[1]),r=p>b?0:b>p?1:2,d=S.bets.map((q,s)=>{if(!q)return 0;const t=sum(q);let g=0;if(r===0)g=q[0]*2;if(r===1)g=q[1]+(b===6?Math.floor(q[1]/2):q[1]);if(r===2)g=q[0]+q[1]+q[2]*9;S.chip[s]+=g;return g-t});
    S.log=S.log.concat(r).slice(-20);S.sum={r,d,p,b};S.phase='end';ev(S,'settle',-1,'',{d});S.chip.forEach((c,s)=>{if(c<1)S.out[s]=true});if(!this.live(S).length)quit(S)},
  quit,leave(S,p){S.out[p]=true;if(S.phase==='bet'&&this.live(S).length)this.ready(S)},next,
  view(S){const V=clone(S);V.rs=0;V.deck=0;return V},
  cpu(V,p,r){const b=[0,0,0],u=Math.max(1,Math.min(V.chip[p],Math.ceil(V.o.buy/20)*(1+(r()*3|0)))),x=r();b[x<.47?1:x<.93?0:2]=u;return{t:'bet',b}}
});
})();
