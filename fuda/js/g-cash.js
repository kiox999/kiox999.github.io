/* カシスを賭けるゲーム：ポーカー・ブラックジャック */
(function(){
'use strict';
const FD=globalThis.FD,{ev,bad,take,rnd,shuffle,range,suit,rank,clone,combos}=FD;
const BUY={k:'buy',l:'持ちこみ',c:[[50,'50'],[100,'100'],[300,'300'],[500,'500']],d:100},STK={k:'stake',l:'カシスを賭ける',b:1,d:true};
const hv=c=>rank(c)===1?14:rank(c);

/* ---- 役の強さ：5〜7枚から。大きいほど強い ---- */
const HN=['ハイカード','ワンペア','ツーペア','スリーカード','ストレート','フラッシュ','フルハウス','フォーカード','ストレートフラッシュ','ロイヤルフラッシュ'];
const strt=m=>{for(let h=14;h>=5;h--){let k=0;while(k<5&&m[h-k===1?14:h-k])k++;if(k===5)return h}return 0};
function val(cs){
  const c=Array(15).fill(0),s=[[],[],[],[]];cs.forEach(x=>{c[hv(x)]++;s[suit(x)].push(hv(x))});
  const pk=(cat,k)=>{let v=cat;for(let i=0;i<5;i++)v=v*15+(k[i]||0);return v};
  const f=s.find(x=>x.length>=5);
  if(f){const m=Array(15).fill(0);f.forEach(v=>m[v]=1);const h=strt(m);if(h)return pk(h===14?9:8,[h])}
  const g=[[],[],[],[],[]];for(let v=14;v>=2;v--)g[c[v]].push(v);
  const one=ex=>{const o=[];for(let v=14;v>=2;v--)if(c[v]&&!ex.includes(v))o.push(v);return o};
  if(g[4].length)return pk(7,[g[4][0],one([g[4][0]])[0]]);
  if(g[3].length&&(g[3].length>1||g[2].length))return pk(6,[g[3][0],Math.max(g[3][1]||0,g[2][0]||0)]);
  if(f)return pk(5,f.slice().sort((a,b)=>b-a).slice(0,5));
  const h=strt(c);if(h)return pk(4,[h]);
  if(g[3].length)return pk(3,[g[3][0],...one([g[3][0]]).slice(0,2)]);
  if(g[2].length>1)return pk(2,[g[2][0],g[2][1],one(g[2].slice(0,2))[0]]);
  if(g[2].length)return pk(1,[g[2][0],...one([g[2][0]]).slice(0,3)]);
  return pk(0,one([]).slice(0,5));
}
FD.pkVal=val;FD.pkName=v=>HN[Math.floor(v/759375)];

const live=S=>range(S.n).filter(s=>!S.out[s]),inh=S=>range(S.n).filter(s=>S.on[s]&&!S.fold[s]);
FD.reg({
  id:'poker',cat:'trump',
  def(S,p){return S.phase==='bet'?{t:S.cur>S.bet[p]?'fold':'call'}:S.phase==='swap'?{t:'swap',c:[]}:null},name:'ポーカー',min:2,max:6,n:5,sub:'2〜6人',cash:true,lv:true,
  opts:[{k:'type',l:'種類',c:[['holdem','テキサスホールデム'],['draw','ファイブドロー']],d:'holdem'},BUY,STK],
  all:S=>[S.deck,S.hole,S.board,S.muck],
  init(S){S.bb=Math.max(2,Math.round(S.o.buy/50));S.chip=Array(S.n).fill(S.o.buy);S.out=Array(S.n).fill(false);S.re=Array(S.n).fill(0);S.hm=S.hm||Array(S.n).fill(false);S.btn=rnd(S)*S.n|0;this.deal(S)},
  deal(S){const n=S.n;S.round++;S.sum=null;S.board=[];S.muck=[];S.street=0;S.on=range(n,s=>!S.out[s]&&S.chip[s]>0);S.fold=range(n,s=>!S.on[s]);S.bet=Array(n).fill(0);S.in=Array(n).fill(0);S.acted=Array(n).fill(false);S.say=Array(n).fill('');S.sw=Array(n).fill(null);
    S.deck=shuffle(S,range(52));const h=S.o.type==='draw'?5:2;S.hole=range(n,s=>S.on[s]?S.deck.splice(0,h):[]);if(h===5)S.hole.forEach(x=>x.sort((a,b)=>hv(b)-hv(a)||a-b));
    S.btn=this.nxt(S,S.btn);const two=S.on.filter(Boolean).length===2,sb=two?S.btn:this.nxt(S,S.btn),bb=this.nxt(S,sb);this.pay(S,sb,S.bb/2|0);this.pay(S,bb,S.bb);S.say[sb]='SB';S.say[bb]='BB';S.cur=S.bb;S.minr=S.bb;S.turn=bb;S.phase='bet';ev(S,'deal');this.adv(S)},
  nxt(S,s){for(let k=1;k<=S.n;k++){const q=(s+k)%S.n;if(S.on[q])return q}return s},
  pay(S,s,x){x=Math.min(x,S.chip[s]);S.chip[s]-=x;S.bet[s]+=x;S.in[s]+=x;return x},
  pot:S=>FD.sum(S.in),
  actors(S){return S.phase==='bet'?[S.turn]:S.phase==='swap'?inh(S).filter(s=>!S.sw[s]):[]},
  auto(S){return S.phase==='deal'?750:0},
  act(S,p,a){
    if(S.phase==='swap'&&a.t==='swap'&&!S.fold[p]&&!S.sw[p]){if(new Set(a.c).size!==a.c.length||!a.c.every(c=>S.hole[p].includes(c)))bad();const h=S.hole[p];a.c.forEach(c=>{take(h,c);S.muck.push(c)});
      a.c.forEach(()=>{if(!S.deck.length){S.deck=shuffle(S,S.muck.filter(c=>!a.c.includes(c)));S.muck=a.c.slice()}h.push(S.deck.pop())});h.sort((x,y)=>hv(y)-hv(x)||x-y);S.sw[p]={k:a.c.length};S.say[p]=a.c.length?a.c.length+'枚交換':'交換なし';ev(S,'draw',p,S.say[p]);if(inh(S).every(s=>S.sw[s]))this.street(S);return}
    if(S.phase!=='bet'||p!==S.turn)bad();
    const to=S.cur-S.bet[p];
    if(a.t==='fold'){S.fold[p]=true;S.muck.push(...S.hole[p]);S.hole[p]=[];S.say[p]='フォールド';ev(S,'pass',p,'フォールド')}
    else if(a.t==='call'){const x=this.pay(S,p,to);S.say[p]=S.chip[p]===0&&x?'オールイン':to?'コール':'チェック';ev(S,to?'chip':'check',p,S.say[p])}
    else if(a.t==='raise'){const all=S.bet[p]+S.chip[p],t=Math.min(a.to|0,all);if(t<=S.cur||(t<S.cur+S.minr&&t<all))bad('レイズは'+Math.min(all,S.cur+S.minr)+'からです');const first=S.cur===0;S.minr=Math.max(S.minr,t-S.cur);this.pay(S,p,t-S.bet[p]);S.cur=t;S.acted.fill(false);S.say[p]=S.chip[p]===0?'オールイン':(first?'ベット ':'レイズ ')+t;ev(S,'chip',p,S.say[p])}
    else bad();
    S.acted[p]=true;this.adv(S)},
  adv(S){const A=inh(S);if(A.length===1){this.pays(S);return}
    for(let k=1;k<=S.n;k++){const q=(S.turn+k)%S.n;if(!S.on[q]||S.fold[q]||!S.chip[q])continue;if(!S.acted[q]||S.bet[q]<S.cur){
      /* 自分以外が全員オールインで、もう払う必要がないなら聞かない */
      if(S.bet[q]>=S.cur&&A.filter(s=>S.chip[s]>0).length===1)continue;S.turn=q;return}}
    S.phase='deal'},
  street(S){S.bet.fill(0);S.cur=0;S.minr=S.bb;S.acted.fill(false);S.say=S.say.map((t,s)=>S.fold[s]&&S.on[s]?'フォールド':S.on[s]&&!S.chip[s]?'オールイン':'');S.turn=S.btn;S.phase='bet';this.adv(S)},
  step(S){if(S.phase!=='deal')return;S.street++;
    if(S.o.type==='draw'){if(S.street===1){S.bet.fill(0);S.cur=0;S.phase='swap';ev(S,'say',-1,'カード交換');return}this.pays(S);return}
    if(S.street>3){this.pays(S);return}
    S.board.push(...S.deck.splice(0,S.street===1?3:1));ev(S,'flip');this.street(S)},
  pays(S){const A=inh(S),win=Array(S.n).fill(0),show=A.length>1,V=S.hole.map((h,s)=>A.includes(s)&&show?val(h.concat(S.board)):0);
    let left=S.in.slice(),guard=0;while(left.some(x=>x>0)&&guard++<20){const lv=Math.min(...left.filter(x=>x>0));let pot=0;const el=[];left=left.map((x,s)=>{if(x<=0)return x;pot+=lv;if(!S.fold[s])el.push(s);return x-lv});
      const E=el.length?el:A,top=Math.max(...E.map(s=>V[s])),w=E.filter(s=>V[s]===top),sh=Math.floor(pot/w.length);w.forEach(s=>win[s]+=sh);let odd=pot-sh*w.length;for(let k=1;odd>0;k++){const q=(S.btn+k)%S.n;if(w.includes(q)){win[q]++;odd--}}}
    win.forEach((x,s)=>S.chip[s]+=x);const net=win.map((x,s)=>x-S.in[s]),wn=range(S.n).filter(s=>net[s]>0&&win[s]>0);
    S.sum={win,net,show,name:V.map(v=>v?FD.pkName(v):''),w:wn.length?wn:range(S.n).filter(s=>win[s]>0)};S.phase='end';ev(S,'settle',S.sum.w[0],show?S.sum.name[S.sum.w[0]]:'',{d:net})},
  next(S){if(S.phase!=='end'||S.over)return;range(S.n).forEach(s=>{if(!S.out[s]&&S.chip[s]<1){if(S.hm[s]){S.out[s]=true;ev(S,'say',s,'チップ切れ')}else{S.chip[s]=S.o.buy;S.re[s]++;}}});
    if(live(S).length<2||(S.hm.some(Boolean)&&!range(S.n).some(s=>S.hm[s]&&!S.out[s]))){this.quit(S);return}this.deal(S)},
  quit(S){FD.finish(S,S.chip.map((c,s)=>c-S.o.buy*(1+S.re[s])),false,s=>{const d=S.chip[s]-S.o.buy*(1+S.re[s]);return(d>=0?'+':'')+d})},
  leave(S,p){if(S.phase!=='end'&&S.on[p]&&!S.fold[p]){if(S.phase==='bet'&&S.turn===p)this.act(S,p,{t:'fold'});else{S.fold[p]=true;S.muck.push(...S.hole[p]);S.hole[p]=[];const A=inh(S);if(A.length===1)this.pays(S);else if(S.phase==='swap'&&A.every(s=>S.sw[s]))this.street(S)}}S.out[p]=true},
  view(S,p){const V=clone(S);V.rs=0;V.deck=0;V.muck=0;const sh=S.phase==='end'&&S.sum.show;V.hole=S.hole.map((h,s)=>s===p||(sh&&!S.fold[s])?h:h.map(()=>null));return V},
  cpu(V,p,r,lv){
    const h=V.hole[p],draw=V.o.type==='draw';
    if(V.phase==='swap'){const m={};h.forEach(c=>(m[hv(c)]=m[hv(c)]||[]).push(c));const v=val(h),cat=Math.floor(v/759375);if(cat>=4)return{t:'swap',c:[]};const pr=Object.values(m).filter(g=>g.length>1).flat();if(pr.length)return{t:'swap',c:h.filter(c=>!pr.includes(c)).slice(0,cat===7?0:3)};
      for(let s=0;s<4;s++){const f=h.filter(c=>suit(c)===s);if(f.length===4)return{t:'swap',c:h.filter(c=>suit(c)!==s)}}
      const k=h.filter(c=>hv(c)>=12).slice(0,2);return{t:'swap',c:h.filter(c=>!k.includes(c)).slice(0,lv?5:3)}}
    const op=inh(V).filter(s=>s!==p).length,known=new Set(h.concat(V.board)),D=range(52).filter(c=>!known.has(c)),N=lv===2?260:140;let w=0;
    for(let i=0;i<N;i++){let k=0;const pop=()=>{const j=k+(r()*(D.length-k)|0);[D[k],D[j]]=[D[j],D[k]];return D[k++]};const b=V.board.slice();if(!draw)while(b.length<5)b.push(pop());const me=val(h.concat(b));let win=1;
      for(let q=0;q<op&&win>0;q++){let o;if(draw){o=val([pop(),pop(),pop(),pop(),pop()]);if(V.street>=1)o=Math.max(o,val([pop(),pop(),pop(),pop(),pop()]))}else o=val([pop(),pop()].concat(b));if(o>me)win=0;else if(o===me)win*=.5}w+=win}
    let eq=w/N+(r()-.5)*[.3,.12,.05][lv];const pot=FD.sum(V.in),to=Math.min(V.cur-V.bet[p],V.chip[p]),fair=1/(op+1),odds=to/(pot+to),all=V.bet[p]+V.chip[p];
    const raise=f=>{let t=Math.round(V.cur+Math.max(V.minr,(pot+to)*f));if(t>all*.8)t=all;return t>V.cur?{t:'raise',to:t}:{t:'call'}};
    if(!to){if(eq>fair+.17&&r()<.75)return raise(.45+r()*.4);if(V.street>0&&r()<[.03,.07,.1][lv])return raise(.5);return{t:'call'}}
    eq-=Math.min(.16,to/Math.max(1,pot)*.13)*(lv===0?.3:1);
    if(eq>fair+.24&&eq>.5&&r()<.6)return raise(.6+r()*.5);
    if(eq>=odds+(V.street?.03:0)&&(eq>=fair*.82||to<=V.bb))return{t:'call'};
    if(lv===0&&r()<.25&&to<=pot*.5)return{t:'call'};
    return{t:'fold'}}
});

/* ================= ブラックジャック ================= 6組、ディーラーは17以上で止まる */
const bj=cs=>{let t=0,a=0;cs.forEach(c=>{const r=rank(c);t+=r===1?11:Math.min(10,r);if(r===1)a++});while(t>21&&a){t-=10;a--}return{t,soft:a>0}};
FD.bj=bj;const nat=h=>h.c.length===2&&!h.sp&&bj(h.c).t===21;
const bjM=(S,p)=>{const H=S.hands[p],h=H[S.hi];if(!h||h.done)return[];const m=['hit','stand'];if(h.c.length===2){if(S.chip[p]>=h.b){m.push('double');if(Math.min(10,rank(h.c[0]))===Math.min(10,rank(h.c[1]))&&H.length<4)m.push('split')}if(!h.sp)m.push('sur')}return m};
FD.bjM=bjM;
FD.reg({
  id:'blackjack',cat:'trump',name:'ブラックジャック',min:1,max:5,n:1,sub:'1〜5人',cash:true,
  opts:[BUY,STK],reshuffles:true,
  init(S){S.chip=Array(S.n).fill(S.o.buy);S.out=Array(S.n).fill(false);S.shoe=[];this.deal(S)},
  deal(S){S.round++;if(S.shoe.length<80){S.shoe=shuffle(S,range(312,i=>(i%52)+100*(i/52|0)));if(S.round>1)ev(S,'say',-1,'カードを切りなおし')}S.hands=range(S.n,()=>[]);S.dl=[];S.bets=Array(S.n).fill(0);S.skip=Array(S.n).fill(false);S.phase='bet';S.turn=-1;S.hi=0;S.sum=null;ev(S,'deal')},
  live,
  actors(S){return S.phase==='bet'?live(S).filter(s=>!S.bets[s]&&!S.skip[s]):S.phase==='play'?[S.turn]:[]},
  auto(S){return S.phase==='go'?450:S.phase==='dealer'?800:0},
  def(S,p){return S.phase==='bet'?{t:'skip'}:{t:'stand'}},
  act(S,p,a){
    if(S.phase==='bet'&&a.t==='skip'&&!S.bets[p]&&!S.out[p]){S.skip[p]=true;ev(S,'pass',p,'見送り');this.ready(S);return}
    if(S.phase==='bet'&&a.t==='bet'&&!S.bets[p]&&!S.skip[p]&&!S.out[p]){const x=a.x|0;if(x<1||x>S.chip[p])bad('賭ける数を確かめてください');S.bets[p]=x;S.chip[p]-=x;ev(S,'chip',p);this.ready(S);return}
    if(S.phase!=='play'||p!==S.turn||!bjM(S,p).includes(a.t))bad();
    const H=S.hands[p],h=H[S.hi],d=()=>h.c.push(S.shoe.pop());
    if(a.t==='hit'){d();ev(S,'flip',p)}else if(a.t==='stand'){h.done=1;ev(S,'check',p,'スタンド')}
    else if(a.t==='double'){S.chip[p]-=h.b;h.b*=2;h.db=1;d();h.done=1;ev(S,'chip',p,'ダブル')}
    else if(a.t==='sur'){h.done=1;h.sur=1;ev(S,'pass',p,'降りる')}
    else{const ace=rank(h.c[0])===1;S.chip[p]-=h.b;const n={c:[h.c.pop()],b:h.b,sp:1};h.sp=1;h.c.push(S.shoe.pop());n.c.push(S.shoe.pop());H.splice(S.hi+1,0,n);if(ace){h.done=1;n.done=1}ev(S,'chip',p,'スプリット')}
    if(bj(h.c).t>=21)h.done=1;if(bj(h.c).t>21)ev(S,'bust',p,'バースト');this.adv(S)},
  ready(S){if(live(S).some(s=>!S.bets[s]&&!S.skip[s]))return;if(!live(S).length)return;S.hands=S.bets.map(b=>b?[{c:[S.shoe.pop(),S.shoe.pop()],b}]:[]);S.dl=[S.shoe.pop(),S.shoe.pop()];ev(S,'flip');S.hands.forEach(H=>H.forEach(h=>{if(nat(h))h.done=1}));S.phase='go';S.turn=-1;S.hi=0},
  adv(S){const H=S.hands[S.turn];if(H){while(S.hi<H.length&&H[S.hi].done)S.hi++;if(S.hi<H.length)return}
    if(nat({c:S.dl})){S.phase='dealer';return}
    for(let q=S.turn+1;q<S.n;q++){const i=S.hands[q].findIndex(h=>!h.done);if(i>=0&&!S.out[q]){S.turn=q;S.hi=i;S.phase='play';return}}S.turn=-1;S.phase='dealer';S.shown=0},
  step(S){if(S.phase==='go'){this.adv(S);return}if(S.phase!=='dealer')return;
    if(!S.shown){S.shown=1;ev(S,'flip');return}
    const alive=S.hands.some(H=>H.some(h=>!h.sur&&bj(h.c).t<=21&&!nat(h)));if(alive&&bj(S.dl).t<17){S.dl.push(S.shoe.pop());ev(S,'flip');return}
    S.shown=0;const D=bj(S.dl).t,DN=nat({c:S.dl}),d=S.hands.map((H,s)=>{let net=0;H.forEach(h=>{const t=bj(h.c).t;let g=0;if(h.sur){g=Math.floor(h.b/2);h.r='降り'}else if(t>21)h.r='バースト';else if(nat(h)){g=DN?h.b:h.b+Math.ceil(h.b*1.5);h.r=DN?'引き分け':'ブラックジャック'}else if(DN)h.r='負け';else if(D>21||t>D){g=h.b*2;h.r='勝ち'}else if(t===D){g=h.b;h.r='引き分け'}else h.r='負け';S.chip[s]+=g;net+=g-h.b});return net});
    S.sum={d};S.phase='end';ev(S,'settle',-1,'',{d});S.chip.forEach((c,s)=>{if(c<1)S.out[s]=true});if(!live(S).length)this.quit(S)},
  quit(S){FD.finish(S,S.chip.map(c=>c-S.o.buy),false,s=>(S.chip[s]>=S.o.buy?'+':'')+(S.chip[s]-S.o.buy))},
  leave(S,p){if(S.phase==='bet'){S.out[p]=true;this.ready(S)}else{S.out[p]=true;if(S.phase==='play'&&S.turn===p){S.hands[p].forEach(h=>h.done=1);this.adv(S)}}},
  next(S){if(S.phase==='end'&&!S.over)this.deal(S)},
  view(S,p){const V=clone(S);V.rs=0;V.shoe=0;if(S.phase!=='end'&&!(S.phase==='dealer'&&S.shown))V.dl=S.dl.map((c,i)=>i?null:c);return V},
  cpu(V,p,r){if(V.phase==='bet')return{t:'bet',x:Math.max(1,Math.min(V.chip[p],Math.ceil(V.o.buy/20)*(1+(r()*3|0))))};
    const h=V.hands[p][V.hi],m=bjM(V,p),{t,soft}=bj(h.c),u=rank(V.dl[0])===1?11:Math.min(10,rank(V.dl[0])),q=rank(h.c[0]),can=x=>m.includes(x);
    if(can('split')&&(q===1||q===8||((q===2||q===3||q===7)&&u<=7)||(q===6&&u<=6)||(q===9&&u<=9&&u!==7)))return{t:'split'};
    if(can('sur')&&!soft&&((t===16&&u>=9)||(t===15&&u===10)))return{t:'sur'};
    if(can('double')&&!soft&&((t===11&&u<11)||(t===10&&u<10)||(t===9&&u>=3&&u<=6)))return{t:'double'};
    if(soft)return{t:t>=19||(t===18&&u<=8)?'stand':'hit'};return{t:t>=17||(t>=13&&u<=6)||(t===12&&u>=4&&u<=6)?'stand':'hit'}}
});
})();
