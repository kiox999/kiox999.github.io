/* 導火線：正体かくし。同じマークを出せないと導火線の札がめくれ、ジョーカーが出たら爆発。爆弾魔はわざと外す */
(function(){
'use strict';
const FD=globalThis.FD,{ev,bad,take,rnd,shuffle,range,suit,rank,clone,sum}=FD;
const val=c=>rank(c)===1?11:rank(c),isX=c=>c>=52,len=h=>Array.isArray(h)?h.length:h;
/* 人数ごとの決まり：爆弾魔・手札・導火線の枚数・CPUが投票するめやす */
const MD={5:{b:2,h:6,f:[2,2,4],th:.5},4:{b:1,h:7,f:[2,2,2],th:.6}};
const SO=[0,1,3,2],srt=h=>h.sort((a,b)=>SO[suit(a)]-SO[suit(b)]||val(a)-val(b));
const act=S=>range(S.n).filter(q=>S.alive[q]),cards=S=>act(S).filter(q=>len(S.hand[q])),top=S=>S.stock.length?S.stock[S.stock.length-1]:null;
const has=(S,p,s)=>S.hand[p].some(c=>suit(c)===s),hide=S=>S.n===5&&S.o.hid;

/* ---------- 疑い：それぞれの人が、自分に見えている札だけで計算する ---------- */
const comb0=(U,r,n)=>{let p=1;for(let i=0;i<n;i++){if(U-i<=0)return 0;p*=Math.max(0,U-r-i)/(U-i)}return p};
const pVoid=(S,v,p,s,n)=>{const c=S.claim[p][s];if(S.B[v].gv[p][s]>0)return .08;if(c)return c.g===0?.95:Math.max(.3,.74**c.g);
  let a=0,t=0;const add=x=>{t++;if(suit(x)===s)a++};S.used.forEach(add);S.trick.forEach(x=>add(x.c));S.hand[v].forEach(add);if(top(S)!=null)add(top(S));return Math.max(.02,comb0(40-t,10-a,n))};
const bump=(S,v,p,lr)=>{if(v!==p&&S.B[v])S.B[v].L[p]+=Math.log(lr)};
function susp(S,v){const q=Array(S.n).fill(0),C=[],hd=hide(S);let fix=0;
  for(let p=0;p<S.n;p++)if(p!==v){if(S.alive[p]||hd)C.push(p);else if(S.role[p]===1){fix++;q[p]=1}}
  const k=MD[S.n].b-fix,n=act(S).length,w=C.map(p=>Math.exp(S.B[v].L[p]));let z=0;
  const add=(a,x)=>{const b=a.filter(i=>S.alive[C[i]]).length;if(hd&&(!b||n-b<=1))return;z+=x;a.forEach(i=>q[C[i]]+=x)};
  if(k===1)w.forEach((x,i)=>add([i],x));else for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++)add([i,j],w[i]*w[j]);
  return q.map((x,p)=>C.includes(p)?Math.min(.99,x/(z||1)):x)}
/* 1枚出たのを見て、みんなの疑いを直す */
function watch(S,p,c,st,lead,first,pre){const s=suit(c);act(S).forEach(v=>{if(v===p)return;
  if(first){const k=act(S).filter(q=>q!==p&&q!==v&&S.hand[q].length&&S.claim[q][s]&&S.claim[q][s].g===0).length;if(k)bump(S,v,p,1.3**k)}
  else if(!st){if(s===lead)bump(S,v,p,.85);else if(pre.top)bump(S,v,p,7);else{const x=pre.pv[v];bump(S,v,p,Math.min(8,(x+(1-x)*.4)/x))}}
  if(!st){const l=S.claim[p][s];if(l)bump(S,v,p,l.g===0?(l.top?4:40):1.5);if(S.B[v].gv[p][s]>0)S.B[v].gv[p][s]--}})}
const loose=(S,t)=>S.claim[t].forEach(x=>{if(x)x.g++});

/* ---------- 進行 ---------- */
const cpuS=(S,f)=>act(S).filter(q=>!S.hm[q]&&(!f||f(q))),any=(S,a)=>a[rnd(S)*a.length|0];
function fin(S,win,why){const B=S.o.bp,d=S.role.map((r,q)=>r?(win?B:0):win?0:S.cap[q]);d.forEach((x,q)=>S.tot[q]+=x);S.fl=null;S.sum={win,why,d,cap:S.cap.slice(),log:S.log,no:S.no};S.phase='end';
  ev(S,'win',-1,'',{d:S.role.map(r=>r===win?1:-1)});if(S.round>=S.o.len)FD.finish(S,S.tot)}
function start(S){if(!cards(S).length)return fin(S,0,'clear');while(!S.alive[S.ld]||!S.hand[S.ld].length)S.ld=(S.ld+1)%S.n;S.tn++;S.trick=[];S.lead=-1;S.k=0;S.turn=S.ld;S.phase='play'}
function go(S){S.fl=null;while(++S.k<S.n){const q=(S.ld+S.k)%S.n;if(S.alive[q]&&S.hand[q].length){S.turn=q;S.phase='play';return}}
  S.win=S.trick.filter(x=>suit(x.c)===S.lead).reduce((m,x)=>val(x.c)>val(m.c)?x:m).s;S.phase='trick'}
function flip(S,p){const c=S.fuse.shift();if(c==null)return go(S);if(S.safe)S.safe--;
  S.B.forEach(b=>{if(b.pk){b.pk.shift();if(!b.pk.length)b.pk=null}});
  /* 直前にQで見た人が「そのまま」にしていた */
  const w=S.wt;if(w){w.n--;if(isX(c))act(S).forEach(v=>bump(S,v,w.p,60));else if(!w.n)act(S).forEach(v=>bump(S,v,w.p,.7));if(!w.n||isX(c))S.wt=null}
  S.fl=c;S.fp=p;S.phase='flip';ev(S,'flip',p)}
function boom(S,no){S.no=no;S.gone.push(S.fl);ev(S,'boom',S.fp,'爆発！');fin(S,1,no.length?'no':'boom')}
function open(S){const c=S.fl,p=S.fp,r=rank(c);
  if(r===13){S.kings[p].push(c);S.vq=true;return go(S)}
  if(r===11){S.gone.push(c);const g=cards(S);if(!g.length||act(S).length<2)return go(S);S.ps=Array(S.n).fill(null);S.pw=g;S.rc=Array(S.n).fill(null);S.phase='pass';return}
  if(r===12){S.gone.push(c);if(!S.fuse.length)return go(S);S.turn=p;S.phase='peek';return}
  const H=act(S).filter(q=>S.kings[q].length);if(H.length<2)return boom(S,[]);S.df=Array(S.n).fill(null);S.pw=H;S.phase='defuse'}
const left=(S,q)=>{const A=act(S);return A[(A.indexOf(q)+1)%A.length]};
function exile(S,out){const A=act(S),pr=A.map(v=>susp(S,v)[out]),hd=hide(S),r=S.role[out];S.alive[out]=false;
  if(hd)A.forEach(q=>{if(q!==out)act(S).forEach(v=>{const x=pr[A.indexOf(v)],y=S.vt[q]===out;bump(S,v,q,x*(y?.5:1.6)+(1-x)*(y?1.25:1))})});
  else A.forEach(q=>act(S).forEach(v=>{if(r)bump(S,v,q,S.vt[q]===out?.5:1.6);else if(S.vt[q]===out)bump(S,v,q,1.25)}));
  const good=act(S).filter(q=>!S.role[q]).length,evil=act(S).length-good,w=!evil?0:good<=1?1:-1;
  ev(S,'rev',out,w>=0||!hd?r?'爆弾魔だった！':'市民だった…':'追放');
  if(w>=0)return fin(S,w,w?'few':'exile');
  const L=S.hand[out];S.hand[out]=[];S.gone.push(...S.kings[out]);S.kings[out]=[];const B=act(S);let i=Math.max(0,B.findIndex(x=>x>out));while(L.length){const t=B[i++%B.length];S.hand[t].push(L.pop());loose(S,t)}B.forEach(q=>srt(S.hand[q]));
  start(S)}
FD.fuse={val,isX,MD,top,act,left,hide,susp,len};

/* ---------- CPU ---------- */
function cpu(V,p,r,lv){const h=V.hand[p],evil=V.role[p]===1,liv=act(V).filter(q=>q!==p),of=s=>h.filter(c=>suit(c)===s).sort((a,b)=>val(a)-val(b)),cnt=range(4,s=>of(s).length),T=V.trick,l=V.lead,tp=top(V),pick=a=>a[r()*a.length|0],beg=!lv||lv===1&&r()<.3;
  const said=s=>V.claim[p][s]&&V.claim[p][s].g===0,allies=q=>V.role[q]===1;
  const gK=()=>act(V).filter(q=>!allies(q)&&V.kings[q].length).length;
  if(V.phase==='play'){
    if(l<0){if(beg)return{t:'play',c:pick(h)};let b=0,bs=-1e9;range(4).forEach(s=>{if(!cnt[s])return;let e=0;liv.forEach(q=>{if(len(V.hand[q])&&!(evil&&allies(q)))e+=pVoid(V,p,q,s,len(V.hand[q]))});if(tp!=null&&suit(tp)===s)e=Math.max(0,e-.9);
        let v=(evil?e:-e)+cnt[s]*.08+r()*.25;if(evil&&said(s))v-=3;if(v>bs){bs=v;b=s}});const a=of(b);return{t:'play',c:a[a.length-1]}}
    const own=of(l),oth=h.filter(c=>suit(c)!==l),tk=tp!=null&&suit(tp)===l,st={t:'play',c:-1};
    if(beg){if(evil&&own.length&&oth.length&&r()<.5)return{t:'play',c:pick(oth)};if(own.length)return{t:'play',c:pick(own)};return tk?st:{t:'play',c:pick(oth)}}
    const best=Math.max(...T.filter(x=>suit(x.c)===l).map(x=>val(x.c))),last=!liv.some(q=>len(V.hand[q])&&!T.some(x=>x.s===q));
    const mine=()=>{const w=own.filter(c=>val(c)>best);return w.length?(last?w[0]:w[w.length-1]):own[0]};
    const shed=()=>{let b=null,bs=-1e9;range(4).forEach(s=>{if(s===l||!cnt[s])return;const v=cnt[s]+r()*.5-(evil&&said(s)?6:0);if(v>bs){bs=v;b=s}});return b==null?null:of(b)[0]};
    if(!evil){if(own.length){const c=mine();/* 手札では取れないが、山札の札なら取れるとき */if(lv>1&&tk&&val(c)<=best&&val(tp)>best)return st;return{t:'play',c}}return tk?st:{t:'play',c:shed()}}
    const o=shed(),pk=V.B[p].pk,jk=pk&&isX(pk[0])&&gK()<2;
    if(own.length){if(o!=null&&jk)return{t:'play',c:o};let pv=0;liv.forEach(v=>{pv=Math.max(pv,1-evp(V,p,l,h.length))});pv=1-pv;
      let q=pv>.25?.85:pv>.12?.6:.25;q*=own.length===1?1:own.length===2?.6:.3;if(h.length<=2)q=Math.max(q,.7);if(tk)q*=.1;if(said(l))q=Math.max(q,.8);
      if(o!=null&&r()<q)return{t:'play',c:o};if(tk&&(said(l)||r()<.35))return st;return{t:'play',c:mine()}}
    if(tk)return o!=null&&(jk||r()<.12)?{t:'play',c:o}:st;
    return{t:'play',c:o}}
  if(V.phase==='pass'){if(beg)return{t:'pass',c:pick(h)};const q=left(V,p);let b=0,bs=-1e9;range(4).forEach(s=>{if(!cnt[s])return;let v=cnt[s]*.6+r()*.6;const c=V.claim[q][s];if(c)v+=evil?-1:1;if(evil&&said(s))v+=5;if(v>bs){bs=v;b=s}});return{t:'pass',c:of(b)[0]}}
  if(V.phase==='peek'){const x=V.B[p].pk.some(isX);return{t:'peek',mix:evil?!x&&r()<.35:x}}
  if(V.phase==='defuse')return{t:'def',yes:evil?V.pw.filter(q=>!allies(q)).length>=2:true};
  if(V.phase==='vote'){const s=susp(V,p);let b=-1,bv=0;
    if(beg){const C=evil?liv.filter(q=>!allies(q)):liv,m=Math.max(...C.map(q=>V.miss[q]));return{t:'vote',to:m?pick(C.filter(q=>V.miss[q]===m)):-1}}
    liv.forEach(q=>{if(evil&&allies(q))return;const v=s[q]+.06*(r()-.5);if(v>bv){bv=v;b=q}});
    return{t:'vote',to:evil?(bv>0?b:-1):bv>(lv>1?Math.min(.34,MD[V.n].th):MD[V.n].th)?b:-1}}}
/* 爆弾魔から見た「このマークを持っていないと言って、信じてもらえそうか」。ほかの人の手札は見ずに、出た札だけで数える */
function evp(V,p,s,n){const c=V.claim[p][s];if(c)return c.g===0?.95:Math.max(.3,.74**c.g);let a=0,t=0;const add=x=>{t++;if(suit(x)===s)a++};V.used.forEach(add);V.trick.forEach(x=>add(x.c));if(top(V)!=null)add(top(V));
  const me=V.hand[p].filter(x=>suit(x)===s).length;return Math.max(.02,comb0(40-t-n,Math.max(0,10-a-Math.max(0,me-1)*.5),n))}

FD.reg({
  id:'fuse',cat:'trump',name:'導火線',min:4,max:5,n:5,sub:'4〜5人',lv:true,
  opts:[{k:'len',l:'長さ',c:[[1,'1戦'],[3,'3戦'],[5,'5戦']],d:3},{k:'bp',l:'爆弾魔の勝ち点',c:[[5,'5点'],[7,'7点']],d:5},{k:'hid',l:'追放した人の正体を、最後まで伏せる（5人のとき）',b:1,d:true}],
  all:S=>[S.hand,S.stock,S.fuse,S.trick.map(x=>x.c),S.used,S.kings,S.gone,S.fl!=null&&!S.gone.includes(S.fl)&&!S.kings.some(k=>k.includes(S.fl))?[S.fl]:[]],
  init(S){S.ld=rnd(S)*S.n|0;this.deal(S)},
  deal(S){const n=S.n,M=MD[n];S.round++;const d=shuffle(S,range(4).flatMap(s=>range(10,i=>s*13+i)));S.hand=range(n,()=>srt(d.splice(0,M.h)));S.stock=d;
    const f=shuffle(S,M.f.flatMap((k,i)=>range(k,j=>[1,2,0,3][j]*13+10+i)));const up=f.splice(0,Math.ceil((f.length+2)/2));S.safe=up.length;S.fuse=up.concat(shuffle(S,f.concat(52,53)));S.f0=S.fuse.length;
    S.role=shuffle(S,range(n,i=>i<M.b?1:0));S.alive=Array(n).fill(true);S.kings=range(n,()=>[]);S.claim=range(n,()=>[null,null,null,null]);S.miss=Array(n).fill(0);S.cap=Array(n).fill(0);
    S.B=range(n,()=>({L:Array(n).fill(0),pk:null,gv:range(n,()=>[0,0,0,0])}));S.used=[];S.gone=[];S.log=[];S.fl=null;S.fp=-1;S.wt=null;S.vq=false;S.vt=null;S.ps=null;S.df=null;S.pw=[];S.rc=null;S.no=[];S.pt=Array(n).fill(-1);S.sum=null;S.win=-1;S.tn=0;S.out=-1;
    S.ld=(S.ld+1)%n;ev(S,'deal');start(S)},
  actors(S){return S.phase==='play'||S.phase==='peek'?[S.turn]:S.phase==='pass'?S.pw.filter(q=>S.ps[q]===null):S.phase==='defuse'?S.pw.filter(q=>S.df[q]===null):S.phase==='vote'?act(S).filter(q=>S.vt[q]===null):[]},
  auto(S){return S.phase==='trick'?1250:S.phase==='flip'?(isX(S.fl)?1900:2000):S.phase==='voted'?3000:0},
  /* 番でなくても、回ごとに1度だけ「あやしい」と言える */
  any:(S,q,a)=>a.t==='sus'&&['play','trick','flip'].includes(S.phase),
  act(S,p,a){
    if(a.t==='sus'){const t=a.to;if(!S.alive[p]||t===p||!S.alive[t])bad();if(S.pt[p]===S.tn)bad('「あやしい」は、1回に1人までです');S.pt[p]=S.tn;act(S).forEach(v=>{if(v!==p&&v!==t)bump(S,v,t,1+.7*(1-susp(S,v)[p]))});ev(S,'say',p,`{${t}}があやしい`);if(!S.hm[t])ev(S,'say',t,any(S,['えっ、わたし？','ちがうって','なんで？']));return}
    if(S.phase==='play'){if(p!==S.turn||a.t!=='play')bad();const first=S.lead<0,st=a.c===-1,tp=top(S);if(st?first||tp==null||suit(tp)!==S.lead:!S.hand[p].includes(a.c))bad();
      const c=st?S.stock.pop():a.c,s=suit(c),off=!first&&s!==S.lead,pre={top:!st&&!first&&tp!=null&&suit(tp)===S.lead,pv:{}};if(off)act(S).forEach(v=>{if(v!==p)pre.pv[v]=pVoid(S,v,p,S.lead,S.hand[p].length)});
      const l0=S.claim[p][s],lie=!st&&l0&&l0.g===0&&!l0.top,told=off?act(S).find(v=>v!==p&&!S.role[v]&&S.B[v].gv[p][S.lead]>0):null,had=off&&has(S,p,S.lead);
      if(off&&(had||pre.top))S.log.push({tn:S.tn,p,l:S.lead,c,had});if(!st)take(S.hand[p],c);if(first)S.lead=s;
      watch(S,p,c,st,S.lead,first,pre);if(told!=null)act(S).forEach(v=>{if(v!==told)bump(S,v,p,1.8)});
      if(!st&&l0){if(l0.g>0)l0.g--;else S.claim[p][s]=null}
      if(off){S.claim[p][S.lead]={g:0};S.miss[p]++}else if(st&&!(S.claim[p][S.lead]&&S.claim[p][S.lead].g===0))S.claim[p][S.lead]={g:0,top:true};
      S.trick.push({s:p,c,st,off});ev(S,'play',p,off?FD.SU[S.lead]+'がない':'');
      /* 気づいた人（CPU）が口をはさむ */
      const pal=q=>q!==p&&!(S.role[q]&&S.role[p]),W=cpuS(S,pal);if(told!=null&&!S.hm[told]&&pal(told))ev(S,'say',told,`${FD.SU[S.lead]}なら、さっき渡したよ`);else if(lie&&W.length)ev(S,'say',any(S,W),`{${p}}、${FD.SU[s]}ないって言ってなかった？`);else if(off&&pre.top&&W.length)ev(S,'say',any(S,W),`山札の${FD.SU[S.lead]}、使えたよね？`);
      if(off)flip(S,p);else go(S);return}
    if(S.phase==='pass'){if(a.t!=='pass'||!S.pw.includes(p)||S.ps[p]!==null||!S.hand[p].includes(a.c))bad();S.ps[p]=a.c;ev(S,'put',p);if(S.pw.some(q=>S.ps[q]===null))return;
      const to=range(S.n,q=>S.pw.includes(q)?left(S,q):-1);S.pw.forEach(q=>take(S.hand[q],S.ps[q]));S.pw.forEach(q=>{const t=to[q],c=S.ps[q];S.hand[t].push(c);S.rc[t]=c;loose(S,t);S.B[q].gv[t][suit(c)]++});act(S).forEach(q=>srt(S.hand[q]));S.ps=null;S.pw=[];go(S);return}
    if(S.phase==='peek'){if(p!==S.turn||a.t!=='peek')bad();if(a.mix){shuffle(S,S.fuse);S.safe=0;S.wt=null;S.B.forEach(b=>b.pk=null);act(S).forEach(v=>bump(S,v,p,.9))}else{S.wt={p,n:Math.min(2,S.fuse.length)};S.B[p].pk=S.fuse.slice(0,2)}ev(S,'say',p,a.mix?'混ぜた':'そのまま');go(S);return}
    if(S.phase==='defuse'){if(a.t!=='def'||!S.pw.includes(p)||S.df[p]!==null)bad();S.df[p]=!!a.yes;if(S.pw.some(q=>S.df[q]===null))return;
      const Y=S.pw.filter(q=>S.df[q]).sort((x,y)=>S.kings[y].length-S.kings[x].length),N=S.pw.filter(q=>!S.df[q]);if(Y.length<2)return boom(S,N);
      Y.slice(0,2).forEach(q=>S.gone.push(S.kings[q].pop()));S.gone.push(S.fl);N.forEach(n=>{act(S).forEach(v=>bump(S,v,n,50));ev(S,'say',n,'出さなかった')});ev(S,'cut',-1,'止まった！');go(S);return}
    if(S.phase==='vote'){if(a.t!=='vote'||!S.alive[p]||S.vt[p]!==null||a.to===p||a.to!==-1&&!S.alive[a.to])bad();S.vt[p]=a.to;if(act(S).some(q=>S.vt[q]===null))return;
      const t=Array(S.n).fill(0);let non=0;act(S).forEach(q=>S.vt[q]<0?non++:t[S.vt[q]]++);const m=Math.max(...t),w=range(S.n).filter(q=>t[q]===m);S.out=m>0&&w.length===1&&m>non?w[0]:-1;S.phase='voted';ev(S,'flip',-1);return}
    bad()},
  step(S){
    if(S.phase==='flip')return open(S);
    if(S.phase==='trick'){const w=S.win;S.cap[w]+=S.trick.length;S.used.push(...S.trick.map(x=>x.c));S.trick=[];S.ld=w;S.rc=null;ev(S,'take',w);
      if(S.vq){S.vq=false;S.vt=Array(S.n).fill(null);S.out=-1;S.phase='vote';return}
      if(rnd(S)<.3){const W=cpuS(S);if(W.length){const q=any(S,W),s=susp(S,q).map((x,i)=>S.alive[i]?x:0),b=s.indexOf(Math.max(...s));if(s[b]>.55&&!(S.role[q]&&S.role[b]))ev(S,'say',q,`{${b}}があやしい`)}}
      return start(S)}
    if(S.phase==='voted'){const o=S.out;if(o>=0)exile(S,o);else start(S);S.vt=null}},
  next(S){if(S.phase==='end'&&!S.over)this.deal(S)},
  view(S,p){const V=clone(S),E=S.phase==='end',ev1=S.role[p]===1;V.rs=0;V.hand=S.hand.map((h,q)=>q===p||E?h:h.length);
    V.role=S.role.map((r,q)=>q===p||E||ev1||!S.alive[q]&&!hide(S)?r:-1);V.sk=S.stock.length;V.stock=V.sk?[top(S)]:[];V.fuse=S.fuse.length;V.jk=S.fuse.filter(isX).length;
    V.B=S.B.map((b,q)=>q===p?b:null);if(S.phase==='peek'&&S.turn===p)V.B[p].pk=S.fuse.slice(0,2);if(S.wt)V.wt=null;
    V.log=E?S.log:[];if(S.vt&&S.phase==='vote')V.vt=S.vt.map((x,q)=>q===p||x===null?x:-2);if(S.ps)V.ps=S.ps.map((x,q)=>q===p||x===null?x:-2);if(S.df&&S.phase==='defuse')V.df=S.df.map((x,q)=>q===p||x===null?x:-2);
    if(S.rc)V.rc=S.rc.map((x,q)=>q===p?x:null);return V},
  cpu
});
})();
