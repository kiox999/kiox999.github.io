/* 闘地主・クリベッジ・ドゥラーク・八八 */
(function(){
'use strict';
const FD=globalThis.FD,{ev,bad,take,rnd,shuffle,range,suit,rank,clone,sum,month}=FD;
const next=function(S){if(S.phase==='end'&&!S.over)this.deal(S)},hi=c=>rank(c)===1?14:rank(c);

/* ================= 闘地主 ================= 3〜K・A・2・小ジョーカー(53)・大ジョーカー(52) の順に強い */
const dw=c=>c===52?17:c===53?16:rank(c)<3?rank(c)+13:rank(c),dsort=h=>h.sort((a,b)=>dw(b)-dw(a)||suit(a)-suit(b)),dc=cs=>{const n=Array(18).fill(0);cs.forEach(c=>n[dw(c)]++);return n};
const KN={1:'1枚',2:'ペア',3:'3枚',31:'3枚＋1枚',32:'3枚＋ペア',s:'連番',ps:'ペアの連番',ts:'飛行機',ts1:'飛行機＋1枚ずつ',ts2:'飛行機＋ペアずつ',42:'4枚＋2枚',44:'4枚＋2ペア',b:'爆弾',r:'ロケット'};
const chain=(n,a,l,k,ex)=>{for(let i=a;i<a+l;i++)if(i>14||(ex?n[i]!==k:n[i]<k))return false;return true};
function cls(cs){const m=cs.length,n=dc(cs),R=range(18).filter(i=>n[i]),mx=Math.max(...n),lo=R[0],l=R.length;if(!m)return null;const o=(k,r,L)=>({k:''+k,r,l:L||1,n:m});
  if(m===2&&n[16]&&n[17])return o('r',17);if(l===1)return m<4?o(m,lo):m===4?o('b',lo):null;
  if(mx===1)return m>=5&&chain(n,lo,m,1,1)?o('s',lo,m):null;if(mx===2&&m>=6&&m===l*2&&chain(n,lo,l,2,1))return o('ps',lo,l);
  if(m===4&&mx===3)return o(31,n.indexOf(3));if(m===5&&mx===3&&l===2)return o(32,n.indexOf(3));
  const jk=n[16]&&n[17];for(const[w,k]of[[3,'ts'],[4,'ts1'],[5,'ts2']]){const L=m/w;if(L<2||L%1)continue;for(let a=15-L;a>=3;a--)if(chain(n,a,L,3,1)){const x=n.map((v,i)=>i>=a&&i<a+L?0:v);if(w===3||w===4&&!jk||w===5&&x.every(v=>v%2===0)&&x.every(v=>v<4))return o(k,a,L)}}
  const q=n.lastIndexOf(4);if(q>0){if(m===6&&!jk)return o(42,q);if(m===8&&R.filter(i=>i!==q).every(i=>n[i]===2)&&l===3)return o(44,q)}return null}
const beats=(a,b)=>!b?true:a.k==='r'?true:b.k==='r'?false:a.k==='b'?b.k!=='b'||a.r>b.r:a.k===b.k&&a.l===b.l&&a.n===b.n&&a.r>b.r;
/* 出せる組を集める。つける札は、いちばん惜しくない札だけ */
function gen(h,last){const n=dc(h),by=range(18,()=>[]);h.forEach(c=>by[dw(c)].push(c));const O=[],T=(r,k)=>by[r].slice(0,k),add=cs=>{const t=cls(cs);if(t&&beats(t,last))O.push({c:cs,t})},R=range(18).filter(i=>n[i]);
  const kick=(ex,m,pr)=>{if(pr){const L=R.filter(i=>!ex.includes(i)&&n[i]>=2&&n[i]<4&&i<16).sort((a,b)=>(n[a]-n[b])*6+a-b);return L.length<m?null:L.slice(0,m).flatMap(i=>T(i,2))}
    const L=[];R.filter(i=>!ex.includes(i)).sort((a,b)=>([0,0,14,20,60][n[a]]+a)-([0,0,14,20,60][n[b]]+b)).forEach(i=>by[i].forEach(c=>L.push(c)));const o=[];for(const c of L){if(o.length===m)break;if((c===52&&o.includes(53))||(c===53&&o.includes(52)))continue;o.push(c)}return o.length<m?null:o};
  const w=k=>!last||last.k===k;
  R.forEach(i=>{if(w('1'))add(T(i,1));if(n[i]>1&&w('2'))add(T(i,2));if(n[i]>2){if(w('3'))add(T(i,3));[['31',0],['32',1]].forEach(([k,p])=>{if(!w(k))return;const x=kick([i],1,p);if(x)add(T(i,3).concat(x))})}
    if(n[i]===4){add(T(i,4));[['42',0],['44',1]].forEach(([k,p])=>{if(!w(k))return;const x=kick([i],2,p);if(x)add(T(i,4).concat(x))})}});
  if(n[16]&&n[17])add([52,53]);
  [['s',1,5],['ps',2,3],['ts',3,2]].forEach(([k,m,mn])=>{if(last&&!last.k.startsWith(k))return;for(let a=3;a<=14;a++)for(let l=mn;a+l<=15&&chain(n,a,l,m);l++){if(last&&last.l!==l)continue;const cs=range(l,j=>T(a+j,m)).flat();if(w(k))add(cs);if(k==='ts')[['ts1',0],['ts2',1]].forEach(([kk,p])=>{if(!w(kk))return;const x=kick(range(l,j=>a+j),l,p);if(x)add(cs.concat(x))})}});
  return O}
/* 手札の強さ：出しきるまでの回数が少なく、強い札が多いほど高い */
let memo=new Map();
function leaf(n){let v=0,s=[],p=[],t=0;if(n[16]&&n[17])v+=13;else if(n[16])s.push(16);else if(n[17])s.push(17);for(let i=3;i<16;i++){if(n[i]===1)s.push(i);else if(n[i]===2)p.push(i);else if(n[i]===3){t++;v+=i-17}else if(n[i]===4)v+=i-3}
  while(t&&s.length&&s[0]<15){s.shift();t--}while(t&&p.length&&p[0]<14){p.shift();t--}return v+sum(s.map(i=>i-17))+sum(p.map(i=>i-17))}
function val(n,d=0){const k=n.join('');if(memo.has(k))return memo.get(k);let b=leaf(n);if(d<4)for(const[m,mn]of[[1,5],[2,3],[3,2]])for(let a=3;a<=14;a++)for(let l=mn;a+l<=15&&chain(n,a,l,m);l++){const x=n.slice();for(let i=a;i<a+l;i++)x[i]-=m;let v=val(x,d+1)+Math.max(a+l-1-10,-2)-7;if(m===3){let q=l;for(let i=3;i<15&&q;i++)if(x[i]===1){x[i]=0;q--}v=Math.max(v,val(x,d+1)+(a+l-11)-7)}if(v>b)b=v}
  if(memo.size>60000)memo=new Map();memo.set(k,b);return b}
FD.dou={w:dw,cls,beats,gen,KN,val:h=>val(dc(h))};
FD.reg({
  id:'dou',cat:'trump',name:'闘地主',min:3,max:3,n:3,sub:'3人',lv:true,opts:[{k:'len',l:'回数',c:[[1,'1回'],[3,'3回'],[6,'6回']],d:3}],
  all:S=>[S.hand,S.phase==='bid'?S.kit:[],S.dead],
  init(S){S.first=rnd(S)*3|0;this.deal(S)},
  deal(S){S.round++;const d=shuffle(S,range(54));S.hand=range(3,()=>dsort(d.splice(0,17)));S.kit=dsort(d);S.dead=[];S.lord=-1;S.bid=[null,null,null];S.top=0;S.last=null;S.act=[null,null,null];S.pl=[0,0,0];S.mul=1;S.sum=null;S.turn=S.first;S.first=(S.first+1)%3;S.phase='bid';ev(S,'deal')},
  actors(S){return S.phase==='bid'||S.phase==='play'?[S.turn]:[]},auto(S){return S.phase==='kit'?2300:S.phase==='flow'?1500:0},
  def(S,p){return S.phase==='bid'?{t:'bid',n:0}:S.last?{t:'pass'}:null},
  act(S,p,a){if(p!==S.turn)bad();
    if(S.phase==='bid'&&a.t==='bid'){const n=a.n|0;if(n<0||n>3||n&&n<=S.top)bad('前の人より大きい数を言ってください');S.bid[p]=n;ev(S,n?'say':'pass',p,n?n+'点！':'パス');if(n){S.top=n;S.lord=p}
      if(n===3||S.bid.every(x=>x!==null)){if(!S.top){ev(S,'say',-1,'全員パス。配りなおし');S.round--;this.deal(S);return}S.turn=S.lord;S.hand[S.lord].push(...S.kit);dsort(S.hand[S.lord]);S.phase='kit';ev(S,'cut',S.lord,'地主！');return}S.turn=(p+1)%3;return}
    if(S.phase!=='play')bad();
    if(a.t==='pass'){if(!S.last)bad('好きな札を出してください');S.act[p]='pass';ev(S,'pass',p,'パス');S.turn=(p+1)%3;if(S.turn===S.last.s)S.phase='flow';return}
    if(a.t==='play'){if(!Array.isArray(a.c)||new Set(a.c).size!==a.c.length||a.c.some(c=>!S.hand[p].includes(c)))bad();const t=cls(a.c);if(!t)bad('その組み合わせは出せません');if(!beats(t,S.last&&S.last.t))bad('同じ形で、もっと強い札を出してください');
      a.c.forEach(c=>take(S.hand[p],c));const c=dsort(a.c.slice());S.dead.push(...c);S.last={s:p,c,t};S.act[p]=c;S.pl[p]++;const B=t.k==='b'||t.k==='r';if(B)S.mul*=2;ev(S,B?'rev':'play',p,B?KN[t.k]+'！':S.hand[p].length&&S.hand[p].length<3?`あと${S.hand[p].length}枚`:'');
      if(!S.hand[p].length){this.end(S,p);return}S.turn=(p+1)%3;S.act[S.turn]=null;return}bad()},
  step(S){if(S.phase==='kit'){S.phase='play';return}if(S.phase==='flow'){S.last=null;S.act=[null,null,null];S.phase='play'}},
  end(S,p){const L=S.lord,w=p===L,sp=w?S.pl.every((x,q)=>q===L||!x):S.pl[L]===1;if(sp)S.mul*=2;const x=S.top*S.mul,d=[0,1,2].map(q=>(q===L?2:1)*(w===(q===L)?x:-x));d.forEach((v,q)=>S.tot[q]+=v);S.sum={d,w,p,x,sp,h:S.hand.map(h=>h.slice())};S.phase='end';ev(S,'win',p,'',{d});if(S.round>=S.o.len)FD.finish(S,S.tot)},next,
  view(S,p){const V=clone(S);V.rs=0;V.hand=S.hand.map((h,q)=>q===p||S.phase==='end'?h:h.length);if(S.phase==='bid')V.kit=S.kit.map(()=>null);return V},
  cpu(V,p,r,lv){const h=V.hand[p],nz=[15,1.5,0][lv],N=q=>q===p?h.length:V.sim?V.hand[q].length:V.hand[q],N2=24;
    if(V.phase==='bid'){const e=val(dc(h))+(r()-.5)*nz*2,n=e>-37?3:e>-45?2:e>-52?1:0;return{t:'bid',n:n>V.top?n:0}}
    const L=V.lord,en=q=>(q===L)!==(p===L),E=Math.min(...[0,1,2].filter(q=>q!==p&&en(q)).map(N)),nx=(p+1)%3,M=gen(h,V.last&&V.last.t),e0=val(dc(h)),rest=c=>val(dc(h.filter(x=>!c.includes(x)))),isB=t=>t.k==='b'||t.k==='r';
    const fin=M.find(m=>m.c.length===h.length);if(fin)return{t:'play',c:fin.c};
    if(lv>1&&!V.sim){/* つよい：見えない札を配りなおして、最後まで打ってみる */
      const G=FD.games.dou,sc=M.map(m=>({a:{t:'play',c:m.c},h:rest(m.c)-e0+m.c.length*.5-((m.t.k==='b'||m.t.k==='r')?8:0)})).sort((x,y)=>y.h-x.h).slice(0,V.last?4:6);if(V.last)sc.push({a:{t:'pass'},h:0});if(sc.length<2)return sc[0].a;
      const un=range(54).filter(c=>!h.includes(c)&&!V.dead.includes(c)),oth=[0,1,2].filter(q=>q!==p),kt=V.kit.filter(c=>un.includes(c));sc.forEach(x=>x.v=0);
      for(let i=0;i<N2;i++){const u=shuffle({rs:r()*2**31|0},un.filter(c=>!kt.includes(c))),H=[0,0,0];H[p]=h;oth.forEach(q=>{const k=q===L?kt.slice():[];H[q]=dsort(k.concat(u.splice(0,V.hand[q]-k.length)))});
        sc.forEach(x=>{const S=clone(V);S.hand=H.map(y=>y.slice());S.sim=1;S.ev=[];S.o={len:9};S.round=1;const t0=S.tot[p];G.act(S,p,x.a);for(let t=0;t<120&&S.phase!=='end';t++){if(S.phase==='flow'){G.step(S);continue}S.ev.length=0;G.act(S,S.turn,G.cpu(S,S.turn,r,2))}x.v+=(S.tot[p]-t0)/V.top})}
      return sc.reduce((a,b)=>b.v/N2+b.h*.02>a.v/N2+a.h*.02?b:a).a}
    let b=null,bs=-1e9;
    if(!V.last){M.forEach(m=>{let v=rest(m.c)+m.c.length*.7+r()*nz;if(isB(m.t))v-=16;if(m.c.length===E){v-=m.t.k==='1'?(17-m.t.r)*2.2:m.t.k==='2'?(15-m.t.r)*2:0}if(!en(nx)&&N(nx)===1&&m.t.k==='1')v+=24-m.t.r;if(!en(nx)&&N(nx)===2&&m.t.k==='2')v+=16-m.t.r;if(v>bs){bs=v;b=m}});return{t:'play',c:b.c}}
    const fr=!en(V.last.s);M.forEach(m=>{const d=rest(m.c)-e0;let v=d+r()*nz-(isB(m.t)?E<=5?2:9:0);if(E<=2&&!fr)v+=20+m.t.r;else if(E<=6&&!fr)v+=7;if(fr)v-=N(V.last.s)<4?40:m.t.r>11||V.last.t.r>10?14:6;if(!fr&&h.length<=6)v+=4;if(v>bs){bs=v;b=m}});
    return b&&bs>=1&&(lv||r()>.2)?{t:'play',c:b.c}:{t:'pass'}}
});

/* ================= クリベッジ ================= */
const pv=c=>Math.min(10,rank(c));
/* 4枚＋めくった1枚の点。crib はフラッシュが5枚そろいだけ */
function csc(h,cut,crib){const a=h.concat(cut),L=[];let f=0,p=0;for(let m=1;m<32;m++){let s=0;for(let i=0;i<5;i++)if(m>>i&1)s+=pv(a[i]);if(s===15)f++}for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)if(rank(a[i])===rank(a[j]))p++;
  if(f)L.push([`15が${f}組`,f*2]);if(p)L.push([`ペア${p>1?p+'組':''}`,p*2]);const n=Array(15).fill(0);a.forEach(c=>n[rank(c)]++);for(let i=1;i<14;){if(!n[i]){i++;continue}let l=0,m=1;while(n[i+l]){m*=n[i+l];l++}if(l>2)L.push([`連番${l}枚${m>1?`×${m}`:''}`,l*m]);i+=l||1}
  const s=suit(h[0]);if(h.every(c=>suit(c)===s)){if(suit(cut)===s)L.push(['同じマーク5枚',5]);else if(!crib)L.push(['同じマーク4枚',4])}if(h.some(c=>rank(c)===11&&suit(c)===suit(cut)))L.push(['めくった札と同じマークのJ',1]);return{L,p:sum(L.map(x=>x[1]))}}
/* 出し合いの点 */
function pgs(run,cnt){const L=[];if(cnt===15)L.push(['15',2]);if(cnt===31)L.push(['31',2]);let k=1;const m=run.length,t=rank(run[m-1]);while(k<m&&rank(run[m-1-k])===t)k++;if(k>1)L.push([k===2?'ペア':k===3?'3枚そろい':'4枚そろい',k*(k-1)]);
  if(k===1)for(let l=m;l>2;l--){const x=run.slice(m-l).map(rank).sort((a,b)=>a-b);if(x.every((v,i)=>!i||v===x[i-1]+1)){L.push([`連番${l}枚`,l]);break}}return L}
const cribE=(a,b)=>{const x=rank(a),y=rank(b),d=Math.abs(x-y);return 4+(x===5)*1.5+(y===5)*1.5+(pv(a)+pv(b)===15?1.8:0)+(d===0?2:d===1?.9:d===2?.5:0)};
FD.crib={sc:csc,pg:pgs,v:pv};
FD.reg({
  id:'cribbage',cat:'trump',name:'クリベッジ',min:2,max:2,n:2,sub:'2人',lv:true,opts:[{k:'goal',l:'ゴール',c:[[61,'61点'],[121,'121点']],d:61}],
  all:S=>[S.hand,S.deck,S.crib,S.cut==null?[]:[S.cut],S.pd],
  init(S){S.bk=[0,0];S.dl=rnd(S)*2|0;this.deal(S)},
  deal(S){S.round++;S.dl=1-S.dl;const d=shuffle(S,range(52));S.hand=range(2,()=>d.splice(0,6).sort((a,b)=>rank(a)-rank(b)||a-b));S.deck=d;S.crib=[];S.cut=null;S.kp=null;S.pd=[];S.run=[];S.cnt=0;S.go=[false,false];S.sel=[false,false];S.sum=null;S.lst=null;S.turn=1-S.dl;S.phase='lay';ev(S,'deal')},
  actors(S){return S.phase==='lay'?[0,1].filter(q=>!S.sel[q]):S.phase==='peg'?[S.turn]:[]},auto(S){return S.phase==='cut'?1700:S.phase==='reset'?1500:S.phase==='count'?900:0},
  add(S,p,L){const n=sum(L.map(x=>x[1]));if(!n)return false;S.bk[p]=S.tot[p];S.tot[p]=Math.min(S.o.goal,S.tot[p]+n);S.lst={s:p,L,n};return S.tot[p]>=S.o.goal},
  fin(S,p){S.phase='end';if(!S.sum)S.sum={w:p,P:[]};FD.finish(S,S.tot)},
  can:(S,q)=>S.hand[q].some(c=>pv(c)+S.cnt<=31),
  act(S,p,a){
    if(S.phase==='lay'&&a.t==='lay'&&!S.sel[p]){if(!Array.isArray(a.c)||a.c.length!==2||a.c[0]===a.c[1]||a.c.some(c=>!S.hand[p].includes(c)))bad('2枚選んでください');a.c.forEach(c=>{take(S.hand[p],c);S.crib.push(c)});S.sel[p]=true;ev(S,'put',p);if(S.sel.every(x=>x)){S.kp=S.hand.map(h=>h.slice());S.phase='count'}return}
    if(S.phase!=='peg'||p!==S.turn||a.t!=='play'||!S.hand[p].includes(a.c))bad();if(pv(a.c)+S.cnt>31)bad('31を超えてしまいます');take(S.hand[p],a.c);S.run.push(a.c);S.pd.push(a.c);S.by=(S.by||[]).slice(0,S.run.length-1).concat(p);S.cnt+=pv(a.c);const L=pgs(S.run,S.cnt);ev(S,'play',p,L.length?`${L.map(x=>x[0]).join('・')} ＋${sum(L.map(x=>x[1]))}`:'');S.lst=null;if(this.add(S,p,L)){this.fin(S,p);return}
    const q=1-p;if(S.cnt===31){S.phase='reset';return}if(this.can(S,q)){S.turn=q;return}if(this.can(S,p)){if(S.hand[q].length)ev(S,'say',q,'ゴー');return}
    if(this.add(S,p,[[S.hand[0].length+S.hand[1].length?'最後に出した':'最後の1枚',1]])){this.fin(S,p);return}S.phase='reset'},
  step(S){
    if(S.phase==='count'){S.cut=S.deck.pop();S.phase='cut';ev(S,'flip',-1);if(rank(S.cut)===11){ev(S,'say',S.dl,'Jで＋2');if(this.add(S,S.dl,[['Jがめくれた',2]]))this.fin(S,S.dl)}return}
    if(S.phase==='cut'){S.phase='peg';S.turn=1-S.dl;S.lst=null;return}
    if(S.phase==='reset'){const q=1-S.by[S.by.length-1];S.run=[];S.by=[];S.cnt=0;S.lst=null;if(!S.hand[0].length&&!S.hand[1].length){this.show(S);return}S.turn=S.hand[q].length?q:1-q;S.phase='peg'}},
  show(S){const nd=1-S.dl,P=[[nd,S.kp[nd],0],[S.dl,S.kp[S.dl],0],[S.dl,S.crib,1]];S.sum={P:[],w:-1};S.phase='end';for(const[q,h,b]of P){const x=csc(h,S.cut,b);S.sum.P.push({s:q,h:h.slice(),b,L:x.L,p:x.p});if(this.add(S,q,x.L)){S.sum.w=q;this.fin(S,q);return}}ev(S,'win',-1)},next,
  view(S,p){const V=clone(S),E=S.phase==='end';V.rs=0;V.deck=S.deck.length;V.hand=S.hand.map((h,q)=>q===p?h:h.length);V.kp=S.kp&&(E?S.kp:S.kp.map((h,q)=>q===p?h:null));if(!E)V.crib=S.crib.length;return V},
  cpu(V,p,r,lv){const h=V.hand[p];if(V.phase==='lay'){const D=V.dl===p?1:-1,un=range(52).filter(c=>!h.includes(c));let b=null,bs=-1e9;for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){const k=h.filter((_,x)=>x!==i&&x!==j),v=sum(un.map(c=>csc(k,c,0).p))/46+(lv?D*cribE(h[i],h[j]):0)+(r()-.5)*[9,3,0][lv];if(v>bs){bs=v;b=[h[i],h[j]]}}return{t:'lay',c:b}}
    const L=h.filter(c=>pv(c)+V.cnt<=31),un=range(52).filter(c=>!h.includes(c)&&!V.pd.includes(c)&&c!==V.cut&&!(V.kp&&V.kp[p].includes(c)));let b=L[0],bs=-1e9;L.forEach(c=>{const run=V.run.concat(c),n=V.cnt+pv(c);let v=sum(pgs(run,n).map(x=>x[1]));if(lv){const N=V.hand[1-p];if(N){let s=0;un.forEach(d=>{if(n+pv(d)<=31)s+=sum(pgs(run.concat(d),n+pv(d)).map(x=>x[1]))});v-=s/un.length*Math.min(2.4,N*.8)}if(!V.run.length&&rank(c)===5)v-=1;v+=pv(c)*.03}v+=(r()-.5)*[3,.5,0][lv];if(v>bs){bs=v;b=c}});return{t:'play',c:b}}
});

/* ================= ドゥラーク ================= 36枚。守る人だけが、すべての攻撃を受ける */
const D36=range(4,s=>[0,5,6,7,8,9,10,11,12].map(r=>s*13+r)).flat(),kills=(S,d,a)=>suit(d)===suit(a)?hi(d)>hi(a):suit(d)===S.su,ranks=S=>S.tb.flatMap(x=>x.d==null?[x.a]:[x.a,x.d]).map(rank);
const ksort=(S,h)=>h.sort((a,b)=>(suit(a)===S.su)-(suit(b)===S.su)||suit(a)-suit(b)||hi(a)-hi(b)),cost=(S,c)=>hi(c)+(suit(c)===S.su?14:0);
FD.dur={kills,can:(S,q)=>S.tb.length<S.lim?S.hand[q].filter(c=>ranks(S).includes(rank(c))):[]};
FD.reg({
  id:'durak',cat:'trump',name:'ドゥラーク',min:2,max:5,n:3,sub:'2〜5人',lv:true,opts:[],
  all:S=>[S.hand,S.deck,S.tb.flatMap(x=>x.d==null?[x.a]:[x.a,x.d]),S.dead],
  init(S){const d=shuffle(S,D36.slice());S.hand=range(S.n,()=>d.splice(0,6));S.deck=d;S.tc=d[0];S.su=suit(S.tc);S.hand.forEach(h=>ksort(S,h));S.dead=[];S.fin=[];S.tb=[];S.round=1;let w=-1,m=99;S.hand.forEach((h,q)=>h.forEach(c=>{if(suit(c)===S.su&&hi(c)<m){m=hi(c);w=q}}));S.atk=w<0?0:w;S.low=w<0?null:m;this.bout(S);ev(S,'deal')},
  nx(S,q){for(let i=1;i<=S.n;i++){const x=(q+i)%S.n;if(!S.fin.includes(x)&&(S.hand[x].length||S.deck.length))return x}return q},
  bout(S){S.dfn=this.nx(S,S.atk);S.tb=[];S.lim=Math.min(6,S.hand[S.dfn].length);S.turn=S.atk;S.ps=[];S.tk=false;S.res='';S.phase='atk'},
  actors(S){return['atk','def','add'].includes(S.phase)?[S.turn]:[]},auto(S){return S.phase==='clear'?1500:0},
  def(S,p){return S.phase==='def'?{t:'take'}:S.phase==='add'?{t:'pass'}:null},
  delay(S,q,r){return S.phase==='add'?500+r()*500:800+r()*650},
  /* 守りきったあと、または引き取ると決めたあと、まわりが札を足せる */
  ask(S){const L=range(S.n,i=>(S.atk+i)%S.n).filter(q=>q!==S.dfn&&!S.ps.includes(q)&&S.hand[q].length&&FD.dur.can(S,q).length);if(!L.length||(!S.tk&&!S.hand[S.dfn].length)){S.res=S.tk?'take':'ok';S.phase='clear';ev(S,S.tk?'take':'cut',S.tk?S.dfn:-1,S.tk?`${S.tb.length+S.tb.filter(x=>x.d!=null).length}枚引き取り`:'');return}S.turn=L[0];S.phase='add'},
  act(S,p,a){if(p!==S.turn)bad();const h=S.hand[p];
    if(a.t==='play'&&(S.phase==='atk'||S.phase==='add')){if(!h.includes(a.c))bad();if(S.phase==='add'&&!FD.dur.can(S,p).includes(a.c))bad('場に出ている数字だけ足せます');take(h,a.c);S.tb.push({a:a.c,d:null,s:p});S.ps=[];ev(S,'play',p,S.phase==='add'?'追加！':'');if(S.tk)this.ask(S);else{S.phase='def';S.turn=S.dfn}return}
    if(S.phase==='add'&&a.t==='pass'){S.ps.push(p);this.ask(S);return}
    if(S.phase==='def'){const x=S.tb[S.tb.length-1];if(a.t==='take'){S.tk=true;S.ps=[];ev(S,'pass',p,'引き取る');this.ask(S);return}if(a.t==='play'){if(!h.includes(a.c)||!kills(S,a.c,x.a))bad('その札では守れません');take(h,a.c);x.d=a.c;S.ps=[];ev(S,'play',p);this.ask(S);return}}bad()},
  step(S){if(S.phase!=='clear')return;const T=S.tb.flatMap(x=>x.d==null?[x.a]:[x.a,x.d]);if(S.tk)S.hand[S.dfn].push(...T);else S.dead.push(...T);S.tb=[];
    range(S.n,i=>(S.atk+i)%S.n).filter(q=>q!==S.dfn).concat(S.dfn).forEach(q=>{if(S.fin.includes(q))return;while(S.hand[q].length<6&&S.deck.length)S.hand[q].push(S.deck.pop());ksort(S,S.hand[q])});
    range(S.n,i=>(S.atk+i)%S.n).forEach(q=>{if(!S.deck.length&&!S.hand[q].length&&!S.fin.includes(q)){S.fin.push(q);ev(S,'rev',q,'ぬけた！')}});
    const A=range(S.n).filter(q=>!S.fin.includes(q));if(A.length<2){S.lose=A.length?A[0]:-1;S.phase='end';const sc=range(S.n,q=>S.fin.includes(q)?S.fin.indexOf(q)+1:S.n);if(S.lose<0){const m=S.n;S.fin.slice(-1).forEach(q=>sc[q]=m-1)}FD.finish(S,sc,true,q=>q===S.lose?'負け':S.fin.indexOf(q)+1+'番目');return}
    S.round++;S.atk=S.tk?this.nx(S,S.dfn):S.fin.includes(S.dfn)?this.nx(S,S.dfn):S.dfn;this.bout(S)},
  next(){},leave(){},
  view(S,p){const V=clone(S);V.rs=0;V.deck=S.deck.length;V.dead=S.dead.length;V.dd=S.dead.slice();V.hand=S.hand.map((h,q)=>q===p||S.phase==='end'?h:h.length);return V},
  cpu(V,p,r,lv){const h=V.hand[p],nz=()=>r()*[9,2,.4][lv],dk=V.deck,min=(L,f)=>L.reduce((a,c)=>{const v=f(c)+nz();return!a||v<a[1]?[c,v]:a},null),N=q=>typeof V.hand[q]==='number'?V.hand[q]:V.hand[q].length;
    if(V.phase==='atk')return{t:'play',c:min(h,c=>cost(V,c)-(h.filter(x=>rank(x)===rank(c)).length-1)*2.5)[0]};
    if(V.phase==='add'){const L=FD.dur.can(V,p),m=min(L,c=>cost(V,c));/* 終盤や、引き取らせるときは、いらない札を足していく */const lim=V.tk?(dk>6?11:dk?12.5:16):dk>6?12:dk?14:N(V.dfn)<3?40:18;return m&&m[1]<=lim?{t:'play',c:m[0]}:{t:'pass'}}
    const x=V.tb[V.tb.length-1].a,L=h.filter(c=>kills(V,c,x));if(!L.length)return{t:'take'};const R=ranks(V),m=min(L,c=>cost(V,c)-(R.includes(rank(c))?2.5:0));const pay=suit(m[0])===V.su&&suit(x)!==V.su;if(lv&&dk>7&&pay&&hi(m[0])>11&&V.tb.length<3)return{t:'take'};if(!lv&&r()<.12)return{t:'take'};return{t:'play',c:m[0]}}
});

/* ================= 八八 ================= 3人。1貫＝12文 */
const HK=c=>month(c)===10?3:FD.hana.kind(c),KW=12;
function te(h){const m=Array(12).fill(0);h.forEach(c=>m[month(c)]++);const n=[0,1,2,3].map(k=>h.filter(c=>HK(c)===k).length),A=[],T=range(12).filter(i=>m[i]===3),F=range(12).filter(i=>m[i]===4),D=range(12).filter(i=>m[i]===2);
  /* 桐は、カス3枚のときだけ立三本 */
  const st=i=>[3,4,6].includes(i)||i===11&&h.filter(c=>month(c)===11).every(c=>FD.hana.kind(c)===3),ts=T.filter(st).length,cs=L=>h.filter(c=>L.includes(month(c)));
  if(F.length&&T.length)A.push(['四三',20,h.slice()]);else if(F.length&&D.length)A.push(['一二四',8,cs(F.concat(D))]);else if(F.length)A.push(['手四',6,cs(F)]);else if(T.length===2)A.push(ts===2?['二立三本',8,cs(T)]:ts?['三本立三本',7,cs(T)]:['二三本',6,cs(T)]);else if(T.length&&D.length===2)A.push(['はねけん',7,h.slice()]);else if(T.length)A.push(ts?['立三本',3,cs(T)]:['三本',2,cs(T)]);else if(D.length===3)A.push(['食付',4,cs(D)]);
  let B=null;if(n[3]===7)B=['空巣',4];else if(n[3]===6)B=n[0]?['光一',4]:n[1]?['十一',3]:['短一',3];else if(!n[0]&&!n[1])B=['赤',2];if(B)A.push(B.concat([h.filter(c=>HK(c)===3)]));return A}
function dk(cap){const h=c=>cap.includes(c),L=[],l=[0,8,28,44].every(h);if(l)L.push(h(40)?['五光',12]:['四光',10]);if([1,5,9].every(h))L.push(['赤短',7]);if([21,33,37].every(h))L.push(['青短',7]);if(cap.filter(c=>FD.hana.kind(c)===2&&c!==42).length>=7)L.push(['七短',10]);return L}
const kan=n=>{const a=Math.abs(n),k=a/KW|0,m=a%KW;return(n<0?'−':'')+(k?k+'貫':'')+(m||!k?m+'文':'')};
FD.hachi={te,dk,kan};const HF=FD.hana.flow,PT=c=>FD.hana.PT[FD.hana.kind(c)];
FD.reg(Object.assign({},HF,{
  id:'hachi',cat:'hana',name:'八八',min:3,max:3,n:3,sub:'3人',lv:true,opts:[{k:'len',l:'長さ',c:[[3,'3か月'],[6,'6か月'],[12,'12か月']],d:3}],
  init(S){S.dealer=rnd(S)*3|0;S.cq=[];this.deal(S)},
  deal(S){S.round++;S.sum=null;S.turn=S.dealer;FD.hana.dealHana(S,7,6);const f=S.field;S.cq=S.cq.concat(f.filter(c=>c===40||c===44).map(()=>4),f.filter(c=>[0,8,28].includes(c)).map(()=>2)).sort((a,b)=>b-a);S.mul=S.cq.shift()||1;S.cq=S.cq.slice(0,3);S.te=S.hand.map(te);S.open=S.te.map(t=>[...new Set(t.flatMap(x=>x[2]))]);S.sg=[[],[],[]];S.had=[[],[],[]];S.g0=S.tot.slice();
    /* 手役は、配られたところで払う */
    const v=S.te.map(t=>sum(t.map(x=>x[1]))*KW*S.mul),al=sum(v);S.td=v.map(x=>x*3-al);S.td.forEach((x,q)=>S.tot[q]+=x);S.four=S.te.some(t=>t.some(x=>x[0]==='四三'));S.phase='te';ev(S,'deal')},
  auto(S){return S.phase==='te'?(S.te.some(t=>t.length)?3800:S.mul>1?1900:700):HF.auto(S)},
  step(S){if(S.phase==='te'){if(S.four){this.end(S,{k:'四三'});return}S.phase='play';return}HF.step(S)},
  act(S,p,a){if(HF.play(S,p,a))return;if(a.t==='koi'&&S.phase==='koi'&&p===S.turn){const N=dk(S.cap[p]);if(a.go){S.sg[p]=N;S.had[p]=N.map(x=>x[0]);ev(S,'koi',p,'サゲ！');this.pass(S)}else this.win(S,p,N);return}bad()},
  after(S){const p=S.turn,N=dk(S.cap[p]);if(N.some(x=>!S.had[p].includes(x[0]))){if(!S.hand[p].length)this.win(S,p,N);else{S.phase='koi';ev(S,'yaku',p)}}else this.pass(S)},
  /* 役を作った人の勝ち。先にサゲていた人がいれば、その人がまとめて払う */
  win(S,p,N){const k=sum(N.map(x=>x[1])),x=k*KW*S.mul,B=range(3).filter(q=>q!==p&&S.sg[q].length),d=[0,0,0];if(B.length)B.forEach(q=>{d[q]-=x*2/B.length;d[p]+=x*2/B.length});else range(3).forEach(q=>{if(q!==p){d[q]-=x;d[p]+=x}});this.end(S,{k:'yaku',w:p,L:N,d,B})},
  pass(S){S.turn=(S.turn+1)%3;S.phase='play';if(S.hand[S.turn].length)return;const pt=S.cap.map(c=>sum(c.map(PT))),d=[0,0,0],m=S.mul,L=[],pay=(q,k,n)=>{L.push([q,n,k]);const x=k*KW*m;range(3).forEach(z=>d[z]+=z===q?x*2:-x)};
    const kas=S.cap.map(c=>c.filter(x=>HK(x)===3).length);range(3).forEach(q=>{if(kas[q]>=16)pay(q,Math.min(20,12+(kas[q]-16)*2),'素十六');if(pt[q]>=168)pay(q,10+pt[q]-168,'二八')});if(pt.every(x=>x===88))pay(S.dealer,10,'総八');
    if(!L.length){const avg=sum(pt)/3;pt.forEach((x,q)=>d[q]+=Math.round(x-avg)*m)}range(3).forEach(q=>{if(S.sg[q].length){const x=sum(S.sg[q].map(y=>y[1]))*KW*m/2;range(3).forEach(z=>d[z]+=z===q?x*2:-x)}});this.end(S,{k:'pt',pt,L,d})},
  end(S,x){const d=x.d||[0,0,0],D=[0,1,2].map(q=>{S.tot[q]+=d[q];return S.tot[q]-S.g0[q]}),w=x.w!=null?x.w:D.indexOf(Math.max(...D));S.dealer=w;S.sum=Object.assign(x,{w,D,d});S.phase='end';ev(S,'win',w,x.k==='yaku'?'勝負！':'',{d:D});if(S.round>=S.o.len)FD.finish(S,S.tot,false,q=>kan(S.tot[q]))},next,
  view(S,p){const V=HF.view(S,p);V.open=S.open.map((o,q)=>o.filter(c=>S.hand[q].includes(c)));V.te=S.te.map(t=>t.map(x=>[x[0],x[1],x[2]]));return V},
  cpu(V,p,r,lv){if(V.phase==='pick')return FD.hana.pickBest(V,p);if(V.phase==='koi'){const n=V.hand[p].length,t=V.cap[p].filter(c=>FD.hana.kind(c)===2&&c!==42).length,g=[0,8,28,44].filter(c=>V.cap[p].includes(c)).length;return{t:'koi',go:lv===0?r()<.3:n>=4&&(t>=5||g>=3)&&V.cap.every((c,q)=>q===p||[0,8,28,44].filter(x=>c.includes(x)).length<3)}}return FD.hana.best(V,p,r,lv===0?12:lv===1?3:.3)}
}));
})();
