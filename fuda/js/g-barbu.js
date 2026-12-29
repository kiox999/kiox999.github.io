/* バルビュ：4人。回ごとに親が7つの種目から1つを選ぶ。取りたくない5種目と、取りたい2種目 */
(function(){
'use strict';
const FD=globalThis.FD,{ev,bad,take,rnd,shuffle,range,suit,rank,clone,sum}=FD;
const hi=c=>rank(c)===1?14:rank(c),KH=25,card=(s,h)=>s*13+(h===14?0:h-1);
const CN=['ノートリック','ノーハート','ノークイーン','ノーラスト2','バルビュ','トランプ','ドミノ'],CS=['1組取るごとに −2','♥1枚 −2、♥Aは −6','Q1枚 −6','最後の組 −20、その前 −10','♥Kを取ったら −20','1組取るごとに ＋5','あがった順に ＋45・＋20・＋5・−5'];
const DP=[45,20,5,-5],srt=h=>h.sort((a,b)=>[3,2,0,1].indexOf(suit(a))-[3,2,0,1].indexOf(suit(b))||hi(b)-hi(a));
/* 札1枚の点と、組そのものの点 */
const cp=(k,c)=>k===1?(suit(c)===1?(rank(c)===1?-6:-2):0):k===2?(rank(c)===12?-6:0):k===4?(c===KH?-20:0):0;
const tp=(k,tn)=>k===0?-2:k===3?(tn===12?-20:tn===11?-10:0):k===5?5:0;
const win=(T,su)=>T.reduce((b,x)=>su!=null&&suit(x.c)===su?(suit(b.c)!==su||hi(x.c)>hi(b.c)?x:b):suit(x.c)===suit(b.c)&&hi(x.c)>hi(b.c)?x:b).s;
function legal(S,p){const h=S.hand[p],T=S.trick,k=S.k;
  if(k===6)return h.filter(c=>fit(S,c));
  if(!T.length){if(k===1||k===4){const n=h.filter(c=>suit(c)!==1);return n.length?n:h}return h}
  const L=suit(T[0].c),f=h.filter(c=>suit(c)===L);if(k!==5)return f.length?f:h;
  const tr=T.filter(x=>suit(x.c)===S.su).map(x=>hi(x.c)),top=tr.length?Math.max(...tr):0;
  if(f.length){if(L!==S.su)return f;const u=f.filter(c=>hi(c)>top);return u.length?u:f}
  const u=h.filter(c=>suit(c)===S.su&&hi(c)>top);return u.length?u:h}
/* ドミノ：S.bd[マーク]=[下,上]（まだなら null） */
const fit=(S,c)=>{const b=S.bd[suit(c)],v=hi(c);return b?v===b[0]-1||v===b[1]+1:v===S.rk};
FD.bb={CN,CS,legal,hi,DP,cp,fit};

/* ---- 打ち方 ---- */
function pick(V,p,r,noise){const L=legal(V,p),k=V.k,h=V.hand[p];if(L.length<2)return L[0];const T=V.trick;let b=null,bs=-1e9;
  if(k===6){L.forEach(c=>{const s=suit(c),v=hi(c),o=V.bd[s];let g=0;const up=!o||v>o[1],dn=!o||v<o[0];if(up)for(let x=v+1;x<=14;x++)if(h.includes(card(s,x)))g+=3-(x-v)*.12;else g-=.55;if(dn)for(let x=v-1;x>=2;x--)if(h.includes(card(s,x)))g+=3-(v-x)*.12;else g-=.55;if(!o)g-=.8;g+=r()*noise*.4;if(g>bs){bs=g;b=c}});return b}
  const gone=V.used.concat(T.map(x=>x.c)),out=s=>range(13).map(i=>i+2).filter(v=>!gone.includes(card(s,v))&&!h.includes(card(s,v)));
  L.forEach(c=>{const s=suit(c),v=hi(c),n=h.filter(x=>suit(x)===s).length;let g=0;
    if(k===5){const tr=s===V.su;if(!T.length){const o=out(s),boss=!o.some(x=>x>v),to=out(V.su).length;g=boss?(tr?8:to?4.5:9)+v*.1:tr?1+n*.3-v*.05:-v*.2+(n===1?1.5:0)}
      else{const w=win(T.concat({s:p,c}),V.su)===p,last=T.length===3;if(w)g=last?12-(tr?3:0)-v*.4:(out(s).some(x=>x>v)&&!tr?3:7)-(tr?1:0)-v*.12;else g=-v*.3-(tr?3:0)}}
    else if(k===3){const late=V.tn>=9;if(!T.length)g=late?(out(s).filter(x=>x>v).length?6-v*.4:-v):v*.5;else{const f=s===suit(T[0].c),top=Math.max(...T.filter(x=>suit(x.c)===suit(T[0].c)).map(x=>hi(x.c)));g=V.tn>=11||late&&h.length<=4?(f&&v>top?-v:v):v*.6+(f&&v>top&&h.length>5?1:0)}}
    else{const dang=x=>-cp(k,x),q=k===0?2:0;
      if(!T.length){const o=out(s),lo=o.filter(x=>x<v).length,up=o.length-lo;g=up*1.2-lo*.55-dang(c)*.6;if(!o.length)g=-7;if(k===2&&o.includes(12)&&v>12)g-=6;if(k===4&&s===1)g-=8;if(k===2&&v===12)g-=5}
      else if(s===suit(T[0].c)){const top=Math.max(...T.filter(x=>suit(x.c)===s).map(x=>hi(x.c))),ps=q+sum(T.map(x=>dang(x.c)));if(v<top)g=6+v*.35+dang(c)*1.2;else{const last=T.length===3;g=last?-(ps+dang(c))*1.3+(ps+dang(c)?0:4)+v*.25:-ps*1.2-dang(c)*1.4-(3-T.length)*(k===2&&v>12&&out(s).includes(12)?2.5:k===1&&s===1?2:1)-v*.3}}
      else g=dang(c)*2.4+v*.7+(k===4&&s===1&&v===14?6:0)+(k===2&&v>12&&out(s).includes(12)?5:0)-n*.5}
    g+=r()*noise;if(g>bs){bs=g;b=c}});return b}
/* 見えない札を配って最後まで打つ。p の点とほかの平均の差 */
function dealt(V,p,R){const S=clone(V);S.ev=[];const seen=new Set([].concat(V.hand[p],V.used||[],(V.trick||[]).map(x=>x.c))),un=range(52).filter(c=>!seen.has(c));for(let t=0;t<10;t++){const u=shuffle({rs:(R()*2**31)|0},un.slice()),need=V.hand.map((h,q)=>q===p?0:h),H=range(4,()=>[]);let ok=true;const vd=V.vd||range(4,()=>[0,0,0,0]);
    u.sort((a,b)=>sum(range(4).map(q=>vd[q][suit(b)]))-sum(range(4).map(q=>vd[q][suit(a)])));for(const c of u){let o=range(4).filter(q=>H[q].length<need[q]&&!vd[q][suit(c)]);if(!o.length){ok=false;o=range(4).filter(q=>H[q].length<need[q])}H[o[R()*o.length|0]].push(c)}S.hand=H.map((h,q)=>q===p?V.hand[p].slice():h);if(ok)break}return S}
const gain=(S,p)=>{const x=S.sum.d||S.pt;return x[p]-(sum(x)-x[p])/3};
function sim(V,p,c,R,noise=1.2){const S=dealt(V,p,R);S.fast=1;S.o=Object.assign({},V.o);S.tot=[0,0,0,0];const G=FD.games.barbu;if(c!=null)G.act(S,p,{t:'play',c});for(let i=0;i<120&&S.phase!=='end';i++){if(S.phase==='play'){const q=S.turn;G.act(S,q,{t:'play',c:pick(S,q,R,noise)})}else G.step(S)}return gain(S,p)}
/* 種目と、切り札・始まりの数字を選ぶ */
const BASE=[0,0,0,0,0,9,6];
function choose(V,p,r,lv){const C=V.can.map(k=>k===5?range(4).map(su=>({k,su})):k===6?[...new Set(V.hand[p].map(hi))].map(rk=>({k,rk})):[{k}]).flat(),N=[2,8,16][lv];let b=null,bs=-1e9;
  C.forEach(x=>{const W=clone(V);begin(W,x);let v=0;const n=x.k===6||x.k===5?Math.ceil(N/2):N;for(let i=0;i<n;i++)v+=sim(W,p,null,r)/n;/* 親が先に使いたい種目ばかり残らないように、得意な分だけ差し引く */v-=BASE[x.k];if(v>bs){bs=v;b=x}});return Object.assign({t:'pick'},b)}
function begin(S,a){S.k=a.k;S.su=a.k===5?a.su:null;S.rk=a.k===6?a.rk:0;S.trick=[];S.used=[];S.tn=0;S.pt=[0,0,0,0];S.got=[0,0,0,0];S.vd=range(4,()=>[0,0,0,0]);S.bd=[null,null,null,null];S.fin=[];S.turn=S.dl;S.phase='play'}

FD.reg({
  id:'barbu',cat:'trump',name:'バルビュ',min:4,max:4,n:4,sub:'4人',lv:true,
  opts:[{k:'len',l:'回数',c:[[1,'4回'],[2,'8回'],[4,'16回'],[7,'28回']],d:1},{k:'dbl',l:'ダブル（1対1の上乗せ勝負）',b:1,d:false}],
  all:S=>[S.hand,(S.trick||[]).map(x=>x.c),S.used||[]],
  init(S){S.dl=(rnd(S)*4|0)+3;S.log=[];this.deal(S)},
  /* 同じ種目は、1人1回まで。卓全体でも回数に合わせて上限をつける */
  can(S){const N=S.o.len*4,cap=Math.ceil(N/7);return range(7).filter(k=>!S.log.some(x=>x.p===S.dl&&x.k===k)&&S.log.filter(x=>x.k===k).length<cap)},
  deal(S){S.round++;S.dl=(S.dl+1)%4;const d=shuffle(S,range(52));S.hand=range(4,()=>srt(d.splice(0,13)));S.k=-1;S.su=null;S.rk=0;S.trick=[];S.used=[];S.pt=[0,0,0,0];S.got=[0,0,0,0];S.bd=[null,null,null,null];S.fin=[];S.sum=null;S.win=-1;S.tn=0;S.vd=range(4,()=>[0,0,0,0]);S.dm=range(4,()=>[0,0,0,0]);S.dn=0;S.turn=S.dl;S.can=this.can(S);S.phase='pick';ev(S,'deal')},
  actors(S){return['pick','dbl','play'].includes(S.phase)?[S.turn]:[]},
  auto(S){return S.phase==='trick'?1250:S.phase==='skip'?650:0},
  /* ダブルできる相手 */
  dbs(S,p){if(p===S.dl)return range(4).filter(q=>q!==p&&S.dm[q][p]);return S.k>=5?[S.dl]:range(4).filter(q=>q!==p)},
  nextDbl(S){for(;;){S.dn++;if(S.dn>4){S.turn=S.dl;S.phase='play';if(S.k===6)this.turnD(S,S.dl);return}S.turn=(S.dl+S.dn)%4;if(this.dbs(S,S.turn).length)return}},
  act(S,p,a){if(!this.actors(S).includes(p))bad();
    if(S.phase==='pick'&&a.t==='pick'){if(!S.can.includes(a.k))bad('その種目は、もう使いました');if(a.k===5&&!(a.su>=0&&a.su<4))bad('切り札を選んでください');if(a.k===6&&!(a.rk>=2&&a.rk<=14))bad('始まりの数字を選んでください');begin(S,a);S.log.push({p,k:a.k});ev(S,'rev',p,CN[a.k]+(a.k===5?' '+FD.SU[a.su]:a.k===6?' '+FD.RN[a.rk===14?1:a.rk]:''));if(S.o.dbl){S.phase='dbl';S.dn=0;this.nextDbl(S)}else if(S.k===6)this.turnD(S,S.dl);return}
    if(S.phase==='dbl'&&a.t==='dbl'){const L=this.dbs(S,p);if(!Array.isArray(a.q)||!a.q.every(q=>L.includes(q)))bad();a.q.forEach(q=>S.dm[p][q]=1);ev(S,'say',p,a.q.length?a.q.length>1?`${a.q.length}人にダブル`:'ダブル':'なし');this.nextDbl(S);return}
    if(S.phase!=='play'||a.t!=='play'||!S.hand[p].includes(a.c))bad();const L=legal(S,p);
    if(S.k===6){if(!L.includes(a.c))bad('つながる札を出してください');take(S.hand[p],a.c);S.used.push(a.c);const s=suit(a.c),v=hi(a.c),b=S.bd[s];if(!b)S.bd[s]=[v,v];else if(v<b[0])b[0]=v;else b[1]=v;S.hot=a.c;if(!S.hand[p].length){S.fin.push(p);S.pt[p]=DP[S.fin.length-1];ev(S,'play',p,S.fin.length+'番');if(S.fin.length===3){const q=range(4).find(q=>!S.fin.includes(q));S.fin.push(q);S.pt[q]=DP[3];this.end(S);return}}else ev(S,'play',p);this.turnD(S,(p+1)%4);return}
    if(!L.includes(a.c))bad(!S.trick.length?'♥は、ほかの札がなくなるまで最初に出せません':S.hand[p].some(c=>suit(c)===suit(S.trick[0].c))&&suit(a.c)!==suit(S.trick[0].c)?'最初と同じマークを出してください':'勝てる切り札があるときは、出さないといけません');
    take(S.hand[p],a.c);if(S.trick.length&&suit(a.c)!==suit(S.trick[0].c))S.vd[p][suit(S.trick[0].c)]=1;S.trick.push({s:p,c:a.c});ev(S,'play',p,cp(S.k,a.c)<=-6?FD.cname(a.c):'');if(S.trick.length===4){S.win=win(S.trick,S.su);S.phase='trick'}else S.turn=(p+1)%4},
  /* ドミノの番を進める。出せない人は飛ばす */
  turnD(S,q){while(S.fin.includes(q))q=(q+1)%4;S.turn=q;S.phase=legal(S,q).length?'play':'skip'},
  step(S){if(S.phase==='skip'){ev(S,'pass',S.turn,'パス');this.turnD(S,(S.turn+1)%4);return}if(S.phase!=='trick')return;const w=S.win,g=S.trick.map(x=>x.c),k=tp(S.k,S.tn)+sum(g.map(c=>cp(S.k,c)));S.pt[w]+=k;S.got[w]++;S.used.push(...g);S.trick=[];S.tn++;S.turn=w;ev(S,'take',w,k?(k>0?'＋':'−')+Math.abs(k):'');S.phase='play';
    const U=S.used;if(!S.hand[w].length||S.k===1&&U.filter(c=>suit(c)===1).length===13||S.k===2&&U.filter(c=>rank(c)===12).length===4||S.k===4&&U.includes(KH))this.end(S)},
  end(S){const x=S.pt,d=x.slice(),B=[];if(S.o.dbl)for(let a=0;a<4;a++)for(let b=a+1;b<4;b++){const m=S.dm[a][b]+S.dm[b][a];if(m&&x[a]!==x[b]){const v=(x[a]-x[b])*m;d[a]+=v;d[b]-=v;B.push([a,b,v,m])}}d.forEach((v,q)=>S.tot[q]+=v);S.sum={d,raw:x.slice(),B,k:S.k};S.phase='end';const m=Math.max(...d);ev(S,'win',d.filter(v=>v===m).length===1?d.indexOf(m):-1);if(S.round>=S.o.len*4)FD.finish(S,S.tot)},
  next(S){if(S.phase==='end'&&!S.over)this.deal(S)},
  view(S,p){const V=clone(S);V.rs=0;V.hand=S.hand.map((h,q)=>q===p||S.phase==='end'?h:h.length);return V},
  def(S,p){return S.phase==='dbl'?{t:'dbl',q:[]}:null},
  cpu(V,p,r,lv){if(V.phase==='pick')return choose(V,p,r,lv);
    if(V.phase==='dbl'){const L=this.dbs(V,p);if(lv===0)return{t:'dbl',q:L.filter(()=>r()<.25)};let v=0;const W=clone(V);W.phase='play';W.turn=V.dl;W.trick=[];const N=lv>1?14:8,D=[0,0,0,0];for(let i=0;i<N;i++){const S=dealt(W,p,r);S.fast=1;S.o=Object.assign({},V.o,{dbl:false});S.tot=[0,0,0,0];if(S.k===6)this.turnD(S,S.dl);for(let j=0;j<140&&S.phase!=='end';j++){if(S.phase==='play')this.act(S,S.turn,{t:'play',c:pick(S,S.turn,r,1.2)});else this.step(S)}range(4).forEach(q=>D[q]+=(S.sum.d[p]-S.sum.d[q])/N)}return{t:'dbl',q:L.filter(q=>D[q]>(p===V.dl?1:2.5))}}
    const L=legal(V,p);if(L.length===1)return{t:'play',c:L[0]};if(lv<2)return{t:'play',c:pick(V,p,r,lv?1:14)};
    let b=null,bs=-1e9;const g=pick(V,p,r,.2);L.forEach(c=>{let v=c===g?.5:0;for(let i=0;i<22;i++)v+=sim(V,p,c,r)/22;if(v>bs){bs=v;b=c}});return{t:'play',c:b}}
});
})();
