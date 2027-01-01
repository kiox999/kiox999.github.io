/* スペード・ゴニンカン */
(function(){
'use strict';
const FD=globalThis.FD,{ev,bad,take,rnd,shuffle,range,suit,rank,clone,sum}=FD,TR=FD.trk,hi=TR.hi;
const next=function(S){if(S.phase==='end'&&!S.over)this.deal(S)};

/* ================= スペード ================= 4人2組。何組取るかを言って、2人の合計を守る。切り札はいつも♠ */
const pal=q=>(q+2)%4;
/* 組 w の点：[この回の点, 取りすぎ（バッグ）, 宣言の合計, 宣言に数える組数, ニルの結果] */
function spScore(bid,got,w){let b=0,g=0,bg=0,d=0;const nil=[];[w,w+2].forEach(q=>{if(bid[q]===0){const ok=!got[q];d+=ok?100:-100;nil.push([q,ok]);if(!ok)bg+=got[q]}else{b+=bid[q];g+=got[q]}});if(g>=b){d+=10*b;bg+=g-b}else d-=10*b;return{d:d+bg,bg,b,g,nil}}
/* 取りたいか：ニルは逃げる。宣言に足りなければ取る。足りていれば、取りすぎを避ける */
const spWant=(S,q)=>{if(S.bid[q]===0)return-1;const p=pal(q),b=S.bid[q]+S.bid[p],g=S.got[q]+(S.bid[p]===0?0:S.got[p]);if(g<b||S.bid[p]===0&&!S.got[p])return 1;const o=(q+1)%4,ob=S.bid[o]+S.bid[pal(o)],og=S.got[o]+S.got[pal(o)],left=13-sum(S.got);return og<ob&&ob-og>=left-1?1:-1};
const spPal=S=>q=>S.bid[pal(q)]===0&&!S.got[pal(q)]?-1:pal(q);
function spEst(h){const n=[0,0,0,0];h.forEach(c=>n[suit(c)]++);let m=0;h.forEach(c=>{const v=hi(c),s=suit(c);if(s===0)m+=v===14?1:v===13?(n[0]>1?.95:.6):v===12?(n[0]>2?.8:.4):v===11?(n[0]>3?.6:.25):0;else m+=v===14?(n[s]<7?.92:.7):v===13?(n[s]>1&&n[s]<6?.62:.3):v===12?(n[s]>2&&n[s]<5?.25:.05):0});m+=Math.max(0,n[0]-3)*.8;[1,2,3].forEach(s=>{if(n[s]<2&&n[0]>1&&n[0]<5)m+=n[s]?.35:.7});return m}
const nilOk=h=>{const sp=h.filter(c=>suit(c)===0);return sp.length<4&&!sp.some(c=>hi(c)>10)&&!h.some(c=>hi(c)===14&&h.filter(x=>suit(x)===suit(c)).length<5)&&h.filter(c=>hi(c)===13).length<2};
FD.sp={score:spScore,est:spEst};
FD.reg(Object.assign({},TR.base,{
  id:'spades',cat:'trump',name:'スペード',min:4,max:4,n:4,sub:'4人',lv:true,
  opts:[{k:'goal',l:'終わり',c:[[100,'100点'],[250,'250点'],[500,'500点']],d:250},{k:'nil',l:'ニル（0組の宣言）',b:1,d:true},{k:'bag',l:'取りすぎ10組で−100点',b:1,d:true}],
  all:S=>[S.hand,S.trick.map(x=>x.c),S.used],
  init(S){S.dl=rnd(S)*4|0;S.bags=[0,0];this.deal(S)},
  deal(S){S.round++;S.dl=(S.dl+1)%4;const d=shuffle(S,range(52));S.hand=range(4,()=>TR.srt(d.splice(0,13)));S.su=0;S.tc=null;S.own=-1;S.brk=false;S.bid=Array(4).fill(null);S.trick=[];S.used=[];S.got=[0,0,0,0];S.vd=range(4,()=>[0,0,0,0]);S.sum=null;S.win=-1;S.turn=(S.dl+1)%4;S.phase='bid';ev(S,'deal')},
  act(S,p,a){if(p!==S.turn)bad();
    if(S.phase==='bid'&&a.t==='bid'){if(!(a.n>=(S.o.nil?0:1)&&a.n<=13))bad();S.bid[p]=a.n;ev(S,'bid',p,a.n?a.n+'組':'ニル！');if(S.bid.every(x=>x!=null)){S.turn=(S.dl+1)%4;S.phase='play'}else S.turn=(p+1)%4;return}
    if(S.phase!=='play'||a.t!=='play')bad();if(!S.trick.length&&!TR.legal(S,p).includes(a.c))bad('♠は、誰かが切り札として出すまで、最初には出せません');
    const fst=S.brk===false&&suit(a.c)===0;this.play(S,p,a);if(fst)S.brk=true},
  end(S){const r=[0,1].map(w=>spScore(S.bid,S.got,w)),pen=[0,0];r.forEach((x,w)=>{S.bags[w]+=x.bg;if(S.o.bag)while(S.bags[w]>=10){S.bags[w]-=10;pen[w]-=100}[w,w+2].forEach(q=>S.tot[q]+=x.d+pen[w])});
    S.sum={r,pen,bags:S.bags.slice()};S.phase='end';const nl=r.flatMap(x=>x.nil),nq=nl.find(x=>x[1])||nl[0];const a=S.tot[0],b=S.tot[1],g=S.o.goal;ev(S,'win',nq?nq[0]:r[0].d+pen[0]>r[1].d+pen[1]?0:1,nq?nq[1]?'ニル成功！':'ニル失敗':'');if(a!==b&&(Math.max(a,b)>=g||Math.min(a,b)<=-g||S.round>=25))FD.finish(S,S.tot)},
  cpu(V,p,r,lv){const h=V.hand[p];
    if(V.phase==='bid'){const m0=spEst(h);if(!lv)return{t:'bid',n:Math.max(1,Math.round(m0+(r()-.5)*2.4))};
      /* 札を配りなおして、ふつうに取り合ったときの組数をみる */
      const N=lv>1?40:16;let m=0;for(let i=0;i<N;i++){const S=TR.deal(V,p,r);S.bid=[9,9,9,9];S.brk=true;m+=TR.play(S,(V.dl+1)%4,null,r,()=>1,pal)[p]/N}m=m*.5+m0*.5;
      if(V.o.nil&&nilOk(h)&&m<2.3){let ok=0;for(let i=0;i<N;i++){const S=TR.deal(V,p,r);S.bid=V.bid.map((b,q)=>q===p?0:b==null?3:b);const P=spPal(S),G=TR.play(S,(V.dl+1)%4,null,r,spWant,P);if(!G[p])ok++}if(ok/N>.85)return{t:'bid',n:0}}
      const pb=V.bid[pal(p)];let n=Math.round(m-.1);if(pb&&pb+n>11)n=Math.max(1,11-pb);return{t:'bid',n:Math.max(1,Math.min(13,n))}}
    const L=TR.legal(V,p);if(L.length<2)return{t:'play',c:L[0]};if(!lv)return{t:'play',c:TR.pick(V,p,r,5,spWant(V,p),spPal(V)(p))};
    const g=TR.pick(V,p,r,.2,spWant(V,p),spPal(V)(p)),N=lv>1?30:10,w=p%2;let b=null,bs=-1e9;
    L.forEach(c=>{let s=c===g?2:0;for(let i=0;i<N;i++){const S=TR.deal(V,p,r),G=TR.play(S,p,c,r,spWant,q=>spPal(S)(q)),A=spScore(S.bid,G,w),B=spScore(S.bid,G,1-w),f=V.o.bag?-10:0;s+=(A.d+A.bg*f-(B.d+B.bg*f)*.8)/N}if(s>bs){bs=s;b=c}});return{t:'play',c:b}}
}));

/* ================= ゴニンカン ================= 津軽の5人ゲーム。切り札のAとジョーカーの2人（関係）が、ほかの3人（無関係）と絵札16枚を取り合う */
const JK=52,GD=range(53).filter(c=>c!==14&&c!==27&&c!==40),pic=c=>c!==JK&&(rank(c)===1||rank(c)>10),pn=a=>a.filter(pic).length;
const need=S=>S.no===2?8:9,tm=(S,q)=>S.kan.includes(q)?0:1,ls=S=>!S.trick.length?-1:S.trick[0].c===JK?S.js:suit(S.trick[0].c);
const gw=(T,tr,l)=>{let b=-1,w=0;T.forEach(x=>{const v=x.c===JK?99:suit(x.c)===tr?50+hi(x.c):suit(x.c)===l?hi(x.c):0;if(v>b){b=v;w=x.s}});return w};
/* ジョーカーは、最初の回と最後の回には出せない。9回目までに出す */
const gl=(S,p)=>{const h=S.hand[p],o=h.filter(c=>c!==JK),J=h.length>o.length;if(J&&S.tn===8)return[JK];const l=ls(S),f=l<0?o:o.filter(c=>suit(c)===l),a=f.length?f:o;return J&&S.tn>0?a.concat(JK):a};
const gsrt=(h,t)=>h.sort((a,b)=>(a===JK?-2:suit(a)===t?-1:suit(a))-(b===JK?-2:suit(b)===t?-1:suit(b))||hi(b)-hi(a));
const ltr=(S,c,su)=>{const T=S.trick.length?S.trick:[];return T.length?ls(S):c===JK?su:suit(c)};
/* ジョーカーで始めるときに言うマーク：相手が絵札を持っていそうな、自分の短いマーク */
const jsu=(S,p)=>{const h=S.hand[p].filter(c=>c!==JK),g=S.used;let b=0,bs=-9;range(4).forEach(s=>{const out=range(13).map(i=>s*13+i).filter(c=>pic(c)&&!g.includes(c)&&!h.includes(c)).length,v=out-h.filter(c=>suit(c)===s).length*.3+(s===S.tr?.8:0);if(v>bs){bs=v;b=s}});return b};
/* 手なりの打ち方。先読みの中でも使う */
function gp(S,p,R,nz){const L=gl(S,p);if(L.length<2)return L[0];const T=S.trick,h=S.hand[p],t=S.tr,me=tm(S,p),n0=T.length,last=n0===4,out=s=>{const g=S.used,a=[];for(let i=0;i<13;i++){const c=s*13+i;if(c!==14&&c!==27&&c!==40&&!g.includes(c)&&!h.includes(c)&&!T.some(x=>x.c===c))a.push(c)}return a},jg=S.used.includes(JK)||h.includes(JK);
  const pts=pn(T.map(x=>x.c)),cur=n0?gw(T,t,ls(S)):-1,ally=n0&&tm(S,cur)===me;let b=L[0],bs=-1e9;
  for(const c of L){const v=hi(c),pc=pic(c)?1:0,tp=c!==JK&&suit(c)===t;let g;
    if(!n0){if(c===JK)g=S.tn>5?3.5:1.2;else{const up=out(suit(c)).filter(x=>hi(x)>v).length,tr=tp?0:out(t).length;if(!up)g=(tp?4:tr>4?2:4.5)+(jg?1:-1);else g=(pc?-4:0)-v*.08+(tp?-1:0)-(up>2?0:.5)}}
    else{const l=ls(S),w=gw(T.concat({s:p,c}),t,l)===p,P=pts+pc;
      if(w){const safe=last||c===JK,up=safe?0:out(suit(c)).filter(x=>hi(x)>v).length+(tp||!out(t).length?0:2)+(jg?0:1);if(c===JK)g=(pts*2.1-3.2)+(ally?-4:0)+(S.tn>6?2:0);else if(ally&&last)g=pc*3-v*.05-(tp&&l!==t?3:0);else g=(safe?pts*2+pc*2.4:pts*1.3+pc*(up>1?-1.6:.8))-(tp&&l!==t?(pts?0:2.2):0)-v*.04+(ally?-1.2:0)}
      else g=ally?pc*(last?3:1.1)-v*.03-(tp?2:0):-pc*3.2-v*.07-(tp?1.5:0)}
    g+=R()*nz;if(g>bs){bs=g;b=c}}return b}
/* 見えない札の配りなおし。1戦目は、関係の2人が切り札のAとジョーカーを持っている */
function gd(V,p,R){const S=clone(V);S.ev=[];const seen=new Set(V.hand[p].concat(V.used,V.trick.map(x=>x.c))),un=GD.filter(c=>!seen.has(c)),nd=V.hand.map((h,q)=>q===p?0:h);
  for(let k=0;k<8;k++){const H=range(5,()=>[]),u=shuffle({rs:R()*2**31|0},un.slice());let ok=true;
    if(V.no===1){const ks=V.kan.filter(q=>q!==p),A=V.tr*13,sp=[A,JK].filter(c=>u.includes(c));const o=ks.slice();if(R()<.5)o.reverse();sp.forEach((c,i)=>{const q=o.length>1?(sp.length>1?o[i]:o.find(q=>H[q].length<nd[q]&&!(V.used.concat(V.trick.map(x=>x.c)).includes(c===A?JK:A)&&V.sp[q]))??o[0]):o[0];if(q!=null&&H[q].length<nd[q]){H[q].push(c);u.splice(u.indexOf(c),1)}})}
    for(const c of u){let o=range(5).filter(q=>H[q].length<nd[q]);if(!o.length)break;const f=c===JK?o:o.filter(q=>!V.vd[q][suit(c)]);if(f.length)o=f;else ok=false;H[o[R()*o.length|0]].push(c)}
    S.hand=H.map((h,q)=>q===p?V.hand[p].slice():h);if(ok)break}return S}
/* 最後まで打って、関係の点の見込みを返す */
function gplay(S,p,c0,su,R){let q=p,c=c0;const N=need(S);for(let i=0;i<60;i++){if(c==null)c=gp(S,q,R,1.1);const l=ls(S);if(!S.trick.length&&c===JK)S.js=su!=null&&i===0?su:jsu(S,q);take(S.hand[q],c);if(S.trick.length&&c!==JK&&suit(c)!==l)S.vd[q][l]=1;S.trick.push({s:q,c});
    if(S.trick.length===5){const w=gw(S.trick,S.tr,ls(S)),a=S.trick.map(x=>x.c);S.got[tm(S,w)]+=pn(a);S.used.push(...a);S.trick=[];S.tn++;q=w;const[k,m]=S.got;
      if(S.ju===1){if(m)return-16;if(k===16)return 9}else if(S.ju===2){if(k)return 32;if(m===16)return-16}else if(k>=N)return m?1.5:2.3;else if(m>=17-N)return k?-1.3:S.no===1?-10:-3}else q=(q+1)%5;if(!S.hand[q].length)break;c=null}return 0}
const val=(x,k)=>x+(k-8)*.02;
FD.kan={JK,GD,pic,pn,need,tm,ls,win:gw,legal:gl,srt:gsrt};
FD.reg({
  id:'gonin',cat:'trump',name:'ゴニンカン',min:5,max:5,n:5,sub:'5人',lv:true,
  opts:[{k:'len',l:'長さ',c:[[1,'1回'],[3,'3回'],[4,'4回（最後は♠）']],d:3},{k:'ju',l:'じゅうろくに挑める',b:1,d:true}],
  all:S=>[S.hand,S.trick.map(x=>x.c),S.used],
  init(S){S.dl=rnd(S)*5|0;S.won=true;S.no=3;this.deal(S)},
  /* 1回は最大3戦。関係が勝つかぎり、同じ組で続ける */
  deal(S){const nw=!S.won||S.no>=3;if(nw){S.round++;S.no=1;S.dl=(S.dl+1)%5;S.tr=[3,2,1,0][(S.round-1)%4];S.base=S.tot.slice()}else{S.no++;S.tr=-1}
    for(;;){const d=shuffle(S,GD.slice());S.hand=range(5,()=>d.splice(0,10));if(!nw)break;/* 1人が両方持ったときと、隣どうしのときは配りなおす */const a=S.hand.findIndex(h=>h.includes(S.tr*13)),j=S.hand.findIndex(h=>h.includes(JK)),k=(j-a+5)%5;if(k===2||k===3){S.kA=a;S.kJ=j;S.kan=[a,j].sort();break}}
    S.hand.forEach(h=>gsrt(h,S.tr));S.trick=[];S.used=[];S.got=[0,0];S.vd=range(5,()=>[0,0,0,0]);S.sp=range(5,()=>0);S.js=-1;S.tn=0;S.ju=0;S.sum=null;S.win=-1;
    if(nw){/* 次の2人がどちらも無関係の人から始める */S.turn=S.kan.find(q=>!S.kan.includes((q+1)%5)&&!S.kan.includes((q+2)%5));S.phase='show'}else{S.turn=S.no===2?S.kJ:S.kA;S.phase='call'}ev(S,'deal',-1,nw?'':S.no+'戦目')},
  actors:S=>['play','call','ju'].includes(S.phase)?[S.turn]:[],auto:S=>S.phase==='show'?2300:S.phase==='trick'?1350:0,
  act(S,p,a){if(p!==S.turn)bad();
    if(S.phase==='call'&&a.t==='call'){if(!(a.su>=0&&a.su<4))bad();S.tr=a.su;S.hand.forEach(h=>gsrt(h,S.tr));S.phase='play';ev(S,'bid',p,'切り札は'+FD.SN[a.su]);return}
    if(S.phase==='ju'&&a.t==='ju'){if(a.go){S.ju=tm(S,p)?2:1;S.phase='play';ev(S,'bid',p,'じゅうろく！')}else this.end(S,tm(S,p)?'g':'s');return}
    if(S.phase!=='play'||a.t!=='play'||!S.hand[p].includes(a.c))bad();if(!gl(S,p).includes(a.c))bad(a.c===JK?'ジョーカーは、最初と最後の回には出せません':S.tn===8&&S.hand[p].includes(JK)?'最後の回には出せないので、ここでジョーカーを出します':'最初と同じマークを出してください');
    if(!S.trick.length)S.js=a.c===JK?(a.su>=0&&a.su<4?a.su:bad('マークを1つ言ってください')):-1;const l=ls(S);take(S.hand[p],a.c);if(S.trick.length&&a.c!==JK&&suit(a.c)!==l)S.vd[p][l]=1;S.trick.push({s:p,c:a.c});if(a.c===JK||a.c===S.tr*13)S.sp[p]=1;
    ev(S,'play',p,a.c===JK?'ジョーカー！':'');if(S.trick.length===5){S.win=gw(S.trick,S.tr,ls(S));S.phase='trick'}else S.turn=(p+1)%5},
  step(S){if(S.phase==='show'){S.phase='play';return}if(S.phase!=='trick')return;const w=S.win,a=S.trick.map(x=>x.c),t=tm(S,w);S.got[t]+=pn(a);S.used.push(...a);S.trick=[];S.js=-1;S.turn=w;S.tn++;S.phase='play';ev(S,'take',w);const[k,m]=S.got,N=need(S);
    if(S.ju===1){if(m)this.end(S,'jx');else if(k===16)this.end(S,'j');return}if(S.ju===2){if(k)this.end(S,'gjx');else if(m===16)this.end(S,'gj');return}
    /* 相手が絵札0枚のまま決まれば「スコンク」。2戦目からは、そのまま16枚に挑める */
    if(k>=N||m>=17-N){const z=k>=N?m:k;if(z)this.end(S,k>=N?'k':'m');else if(S.no>1&&S.o.ju&&z===0){S.phase='ju'}else this.end(S,k>=N?'s':'g')}},
  end(S,how){const K={k:1,s:2,j:9,jx:-16,m:-1,g:S.no===1?-10:-3,gj:-16,gjx:32}[how],win=['k','s','j','gjx'].includes(how),rs=how==='gj'||how==='g'&&S.no>1;let x=K;if(win&&S.no===3)x++;
    const d=range(5,q=>{const v=tm(S,q)?-x:x;return rs?S.base[q]+v-S.tot[q]:v});d.forEach((v,q)=>S.tot[q]+=v);S.won=win;S.sum={how,win,d,x,rs,got:S.got.slice(),no:S.no,need:need(S)};S.phase='end';
    ev(S,'win',win?S.kan[0]:range(5).find(q=>tm(S,q)),{s:'スコンク！',g:'逆スコンク！',j:'じゅうろく達成！',gj:'逆じゅうろく達成！',jx:'じゅうろく失敗',gjx:'逆じゅうろく失敗'}[how]||'');if((!win||S.no===3)&&S.round>=S.o.len)FD.finish(S,S.tot)},
  next,view:TR.base.view,
  cpu(V,p,r,lv){const h=V.hand[p],N=lv>1?40:lv?10:0;
    if(V.phase==='call'){let b=0,bs=-9;range(4).forEach(s=>{const a=h.filter(c=>c!==JK&&suit(c)===s);let v=a.length*1.1+a.reduce((x,c)=>x+(hi(c)===14?1.6:hi(c)===13?1:hi(c)>10?.5:0),0)+(lv?0:r()*3);if(v>bs){bs=v;b=s}});return{t:'call',su:b}}
    if(V.phase==='ju'){let s=0;const M=Math.max(N,20);for(let i=0;i<M;i++){const S=gd(V,p,r);S.phase='play';S.ju=tm(V,p)?2:1;const x=gplay(S,p,null,null,r);s+=tm(V,p)?(x<0?1:0):(x>0?1:0)}return{t:'ju',go:s/M>(lv?.78:.6)}}
    const L=gl(V,p),out=c=>c===JK&&!V.trick.length?{t:'play',c,su:jsu(V,p)}:{t:'play',c};if(L.length<2)return out(L[0]);const g=gp(V,p,r,lv?.2:3.2);if(!lv)return out(g);
    const me=tm(V,p);let b=null,bs=-1e9;L.forEach(c=>{let s=c===g?.12:0;for(let i=0;i<N;i++){const S=gd(V,p,r),x=gplay(S,p,c,c===JK&&!V.trick.length?jsu(V,p):null,r),k=S.got[0]-S.got[1];s+=((me?-1:1)*(Math.max(-4,Math.min(4,x))+k*.04))/N}if(s>bs){bs=s;b=c}});return out(b)}
});
})();
