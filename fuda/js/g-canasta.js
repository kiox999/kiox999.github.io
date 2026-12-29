/* カナスタ：同じ数字を集める。2人か、4人（向かいどうしがペア）。トランプ2組＋ジョーカー4枚 */
(function(){
'use strict';
const FD=globalThis.FD,{ev,bad,take,rnd,shuffle,range,suit,rank,clone,sum}=FD;
const id=c=>c%100,joker=c=>id(c)>=52,wild=c=>joker(c)||rank(c)===2,red=c=>rank(c)===3&&(suit(c)===1||suit(c)===2),blk=c=>rank(c)===3&&(suit(c)===0||suit(c)===3);
const cv=c=>joker(c)?50:rank(c)===2||rank(c)===1?20:rank(c)>=8?10:5;
const od=c=>joker(c)?20:rank(c)===2?19:rank(c)===1?14:rank(c),srt=h=>h.sort((a,b)=>od(b)-od(a)||id(a)-id(b));
const sd=q=>q%2,cans=M=>M.filter(m=>m.c.length>=7).length,need=S=>S.n===2?2:1,mins=t=>t<0?15:t<1500?50:t<3000?90:120;
const opened=(S,s)=>S.meld[s].length>0,wilds=a=>a.filter(wild).length;
/* 山を取れないほど固まっているか（s側から見て） */
const frozen=(S,s)=>!opened(S,s)||S.dis.some(c=>wild(c)||red(c));
/* 組 g=[{r,c}] を出せるか。だめなら理由。over：この手のあと残る手札の数 */
function check(S,s,g,left,black){if(!g.length)return'出す札を選んでください';const M=clone(S.meld[s]);let pts=0;
  for(const x of g){if(!x.c.length)return'出す札を選んでください';if(x.r===2||x.r<1||x.r>13)return'2とジョーカーだけの組は作れません';if(x.r===3){if(!black)return'黒い3は、あがるときだけ出せます';if(x.c.some(c=>!blk(c)))return'黒い3には、2やジョーカーを混ぜられません'}
    if(x.c.some(c=>!wild(c)&&rank(c)!==x.r))return'同じ数字の札を選んでください';let m=M.find(y=>y.r===x.r);if(!m){m={r:x.r,c:[]};M.push(m)}m.c.push(...x.c);const w=wilds(m.c);if(m.c.length<3)return'組は3枚からです';if(m.c.length-w<2)return'2やジョーカーのほかに、同じ数字が2枚は必要です';if(w>3)return'1つの組に、2とジョーカーは3枚までです';pts+=sum(x.c.map(cv))}
  if(!opened(S,s)&&pts<mins(S.tot[s]))return`最初に出すときは${mins(S.tot[s])}点から（いま${pts}点）`;
  if(left<=1&&cans(M)<need(S))return`あがるにはカナスタ（7枚の組）が${need(S)}つ必要。手札を2枚は残してください`;return''}
/* 選んだ札を組に分ける。2とジョーカーは、足りない組→いちばん長い組の順につける。to：つけたい組の数字 */
function parse(S,s,cs,to){const by={},W=cs.filter(wild).sort((a,b)=>cv(a)-cv(b)),M=S.meld[s];cs.filter(c=>!wild(c)).forEach(c=>(by[rank(c)]=by[rank(c)]||[]).push(c));const len=r=>(by[r]||[]).length+((M.find(m=>m.r===r)||{c:[]}).c.length),wn=r=>wilds(by[r]||[])+wilds((M.find(m=>m.r===r)||{c:[]}).c);
  if(to&&W.length)while(W.length&&wn(to)<3){(by[to]=by[to]||[]).push(W.shift())}
  while(W.length){const R=Object.keys(by).map(Number).filter(r=>r!==3&&wn(r)<3),T=R.filter(r=>len(r)<3)[0]||R.filter(r=>len(r)<7).sort((a,b)=>len(b)-len(a))[0]||R[0]||M.filter(m=>wn(m.r)<3&&m.r!==3&&m.c.length<7).sort((a,b)=>b.c.length-a.c.length).map(m=>m.r)[0];if(!T)return Object.keys(by).map(r=>({r:+r,c:by[r]})).concat([{r:2,c:W}]);(by[T]=by[T]||[]).push(W.shift())}
  return Object.keys(by).map(r=>({r:+r,c:by[r]}))}
/* はじめて場に出す組み合わせを探す（2・ジョーカーをなるべく使わない） */
function opening(h,min,base,left0){const by={};h.filter(c=>!wild(c)&&rank(c)!==3).forEach(c=>(by[rank(c)]=by[rank(c)]||[]).push(c));const W=h.filter(wild).sort((a,b)=>cv(a)-cv(b)),g=(base||[]).map(x=>({r:x.r,c:x.c.slice()}));let p=sum(g.map(x=>sum(x.c.map(cv))));
  g.forEach(x=>{if(by[x.r]){x.c.push(...by[x.r]);p+=sum(by[x.r].map(cv));delete by[x.r]}});const T=Object.keys(by).filter(r=>by[r].length>=3).sort((a,b)=>cv(by[b][0])-cv(by[a][0]));T.forEach(r=>{g.push({r:+r,c:by[r]});p+=sum(by[r].map(cv))});
  const P=Object.keys(by).filter(r=>by[r].length===2).sort((a,b)=>cv(by[b][0])-cv(by[a][0]));while(p<min&&P.length&&W.length){const r=P.shift(),w=W.shift();g.push({r:+r,c:by[r].concat(w)});p+=2*cv(by[r][0])+cv(w)}
  while(p<min&&W.length){const x=g.find(x=>wilds(x.c)<Math.min(3,x.c.length-wilds(x.c)));if(!x)break;const w=W.pop();x.c.push(w);p+=cv(w)}
  return p>=min&&g.length?g:null}
/* 捨て山を取る手（取れないときは null） */
function grab(S,p,cheap){const s=sd(p),h=S.hand[p],t=S.dis[S.dis.length-1];if(t===undefined||wild(t)||rank(t)===3||h.length===1&&S.dis.length===1)return null;const r=rank(t),nat=h.filter(c=>!wild(c)&&rank(c)===r),fz=frozen(S,s),op=opened(S,s),ok=(u,m)=>{const g=[{r,c:[t,...u]},...m],l=h.length-sum(g.map(x=>x.c.length))+1+S.dis.length-1;return check(S,s,g,l)===''?{t:'take',u,m}:null};
  if(!op){if(nat.length<2)return null;const g=opening(h.filter(c=>!nat.includes(c)),mins(S.tot[s]),[{r,c:[t,...nat]}]);if(!g)return null;const x=g.find(y=>y.r===r);return ok(x.c.filter(c=>c!==t),g.filter(y=>y!==x))}
  if(!fz&&S.meld[s].some(m=>m.r===r))return ok(nat,[]);if(nat.length>=2)return ok(nat,[]);const w=h.filter(wild).sort((a,b)=>cv(a)-cv(b))[0];return!fz&&nat.length&&w!==undefined?ok([nat[0],w],[]):null}
FD.can={wild,red,blk,cv,sd,cans,need,mins,opened,frozen,check,parse,opening,grab,nat:m=>m.c.length>=7&&!wilds(m.c)};

FD.reg({
  id:'canasta',cat:'trump',name:'カナスタ',min:2,max:4,n:2,ns:[2,4],sub:'2人・4人',lv:true,
  opts:[{k:'goal',l:'長さ',c:[[0,'1回'],[3000,'3000点'],[5000,'5000点']],d:0}],
  all:S=>[S.deck,S.hand,S.dis,S.red,S.meld.flat().map(m=>m.c)],
  init(S){S.dealer=rnd(S)*S.n|0;this.deal(S)},
  deal(S){S.round++;const d=shuffle(S,range(54).concat(range(54,i=>100+i)));S.red=[[],[]];S.meld=[[],[]];S.mel=Array(S.n).fill(false);S.hand=range(S.n,()=>d.splice(0,S.n===2?15:11));S.deck=d;S.dis=[];S.new=[];S.sum=null;S.big=0;S.fresh=false;
    S.hand.forEach((h,q)=>{for(let i=0;i<h.length;i++)while(red(h[i])){S.red[sd(q)].push(h[i]);h[i]=d.pop()}srt(h)});do S.dis.push(d.pop());while(wild(S.dis[S.dis.length-1])||red(S.dis[S.dis.length-1]));
    S.turn=(S.dealer+1)%S.n;S.phase='draw';ev(S,'deal')},
  actors(S){return S.phase==='draw'||S.phase==='meld'?[S.turn]:[]},auto(){return 0},step(){},
  act(S,p,a){if(!this.actors(S).includes(p))bad();const s=sd(p),h=S.hand[p];
    if(S.phase==='draw'&&a.t==='draw'){S.new=[];S.big=0;S.fresh=!S.mel[p];for(let i=0;i<(S.n===2?2:1);i++){for(;;){if(!S.deck.length){if(S.new.length)break;this.end(S,-1);return}const c=S.deck.pop();if(red(c)){S.red[s].push(c);ev(S,'say',p,'赤い3');if(!S.deck.length){this.end(S,-1);return}continue}h.push(c);S.new.push(c);break}}srt(h);S.phase='meld';ev(S,'draw',p);return}
    if(S.phase==='draw'&&a.t==='take'){const t=S.dis[S.dis.length-1],u=a.u||[],m=a.m||[],r=rank(t),all=u.concat(...m.map(x=>x.c));if(t===undefined||wild(t)||rank(t)===3)bad('いちばん上がこの札のときは、取れません');if(new Set(all).size!==all.length||!all.every(c=>h.includes(c)))bad();if(h.length===1&&S.dis.length===1)bad('手札1枚で、1枚だけの山は取れません');
      const nat=u.filter(c=>!wild(c)&&rank(c)===r).length,fz=frozen(S,s),has=S.meld[s].some(x=>x.r===r);if(nat<2&&(fz||!has&&!(nat&&u.length>1)))bad(opened(S,s)?'山が凍っています。手札に同じ数字が2枚必要です':'手札に同じ数字が2枚必要です');
      const g=[{r,c:[t,...u]},...m],e=check(S,s,g,h.length-all.length+S.dis.length-1);if(e)bad(e);S.big=0;S.fresh=!S.mel[p];S.dis.pop();all.forEach(c=>take(h,c));this.lay(S,p,g,true);const k=S.dis.length+1;S.dis.forEach(c=>red(c)?S.red[s].push(c):h.push(c));S.new=S.dis.slice();S.dis=[];srt(h);S.phase='meld';ev(S,'take',p,`山を取る（${k}枚）`);if(!h.length)this.end(S,p);return}
    if(S.phase==='meld'&&a.t==='meld'){const g=a.g,all=[].concat(...g.map(x=>x.c));if(new Set(all).size!==all.length||!all.every(c=>h.includes(c)))bad();const l=h.length-all.length,e=check(S,s,g,l,l<=1);if(e)bad(e);all.forEach(c=>take(h,c));this.lay(S,p,g);if(!h.length)this.end(S,p);return}
    if(S.phase==='meld'&&a.t==='drop'){if(!h.includes(a.c))bad();if(h.length===1&&cans(S.meld[s])<need(S))bad(`あがるにはカナスタが${need(S)}つ必要です`);take(h,a.c);S.dis.push(a.c);S.new=[];ev(S,'put',p,wild(a.c)?'山を凍らせる':'');if(!h.length){this.end(S,p);return}S.turn=(p+1)%S.n;S.phase='draw';return}
    bad()},
  lay(S,p,g,q){const s=sd(p);let done='';g.forEach(x=>{let m=S.meld[s].find(y=>y.r===x.r);if(!m){m={r:x.r,c:[]};S.meld[s].push(m)}const b=m.c.length;m.c.push(...x.c);m.c.sort((a,b)=>wild(a)-wild(b)||id(a)-id(b));if(b<7&&m.c.length>=7)done=wilds(m.c)?'カナスタ！':'赤いカナスタ！'});S.meld[s].sort((a,b)=>od(b.c[0])-od(a.c[0]));S.mel[p]=true;S.big=(S.big||0)+(done?1:0);if(done)ev(S,'yaku',p,done);else if(!q)ev(S,'meld',p)},
  end(S,p){const R=[0,1].map(s=>{const M=S.meld[s],nc=M.filter(m=>m.c.length>=7&&!wilds(m.c)).length,mc=cans(M)-nc,r=S.red[s].length,x={card:sum(M.map(m=>sum(m.c.map(cv)))),nc,mc,can:nc*500+mc*300,red:(r===4?800:r*100)*(M.length?1:-1),out:0,hand:-sum(range(S.n).filter(q=>sd(q)===s).map(q=>sum(S.hand[q].map(cv))))};if(p>=0&&sd(p)===s)x.out=S.fresh&&S.big?200:100;x.sum=x.card+x.can+x.red+x.out+x.hand;return x});
    R.forEach((x,s)=>range(S.n).forEach(q=>{if(sd(q)===s)S.tot[q]+=x.sum}));S.sum={w:p,R};S.phase='end';S.dealer=(S.dealer+1)%S.n;const b=R[0].sum===R[1].sum?-1:R[0].sum>R[1].sum?0:1;ev(S,'win',p>=0?p:b,p>=0?'あがり！':'山札がなくなった');if(!S.o.goal||(Math.max(S.tot[0],S.tot[1])>=S.o.goal&&S.tot[0]!==S.tot[1]))FD.finish(S,S.tot)},
  next(S){if(S.phase==='end'&&!S.over)this.deal(S)},
  view(S,p){const V=clone(S);V.rs=0;V.deck=S.deck.length;V.hand=S.hand.map((h,q)=>q===p||S.phase==='end'?h:h.length);if(p!==S.turn)V.new=[];return V},
  /* 時間切れ：引いて、いらない札を1枚捨てるだけ */
  def(S,p){return S.phase==='draw'?{t:'draw'}:{t:'drop',c:junk(S,p,()=>.5,1)}},
  cpu(V,p,r,lv){const s=sd(p),h=V.hand[p],op=opened(V,s);
    if(V.phase==='draw'){const g=grab(V,p);if(g){const k=V.dis.length;/* 小さい山は、引くより得にならない */
      if(lv===0?r()<.75:k>=(V.n===2?[0,3,6]:[0,2,4])[lv])return g}return{t:'draw'}}
    const g=lv===0&&op&&r()<.35?null:plan(V,p,r,lv);if(g)return{t:'meld',g};return{t:'drop',c:junk(V,p,r,lv)}}
});
/* 出す組を考える */
function plan(V,p,r,lv){const s=sd(p),h=V.hand[p],ok=(g,b)=>check(V,s,g,h.length-sum(g.map(x=>x.c.length)),b)==='';
  if(!opened(V,s)){const g=opening(h,mins(V.tot[s]));if(!g||!ok(g))return null;return g}
  const M=V.meld[s],by={};h.filter(c=>!wild(c)&&rank(c)!==3).forEach(c=>(by[rank(c)]=by[rank(c)]||[]).push(c));const g=[];Object.keys(by).forEach(k=>{const m=M.find(x=>x.r===+k);if(m||by[k].length>=3)g.push({r:+k,c:by[k].slice()})});
  const W=h.filter(wild).sort((a,b)=>cv(a)-cv(b)),st=M.map(m=>({r:m.r,c:m.c.slice()}));g.forEach(x=>{const m=st.find(y=>y.r===x.r);if(m)m.c.push(...x.c);else st.push({r:x.r,c:x.c.slice()})});
  const add=(k,w)=>{const x=g.find(y=>y.r===k);if(x)x.c.push(w);else g.push({r:k,c:[w]});st.find(y=>y.r===k).c.push(w)};
  /* 7枚に届く組に、2とジョーカーを足す */
  for(;;){const t=st.filter(m=>m.r!==3&&m.c.length<7&&7-m.c.length<=Math.min(W.length,3-wilds(m.c))&&(lv>1||m.c.length<6||r()<.7)).sort((a,b)=>b.c.length-a.c.length)[0];if(!t)break;while(t.c.length<7)add(t.r,W.shift())}
  /* あがれるか：残りを全部つけられるなら、つけてしまう */
  const left=()=>h.length-sum(g.map(x=>x.c.length));if(cans(st)>=need(V)&&left()>1){const pr=Object.keys(by).filter(k=>by[k].length===2&&!g.some(x=>x.r===+k));const b3=h.filter(blk),q=left()-W.length-pr.length*2-(b3.length>=3?b3.length:0);if(q<=1&&W.length>=pr.length){const G=g.map(x=>({r:x.r,c:x.c.slice()})),w=W.slice();pr.forEach(k=>G.push({r:+k,c:by[k].concat(w.shift())}));if(b3.length>=3)G.push({r:3,c:b3});while(w.length){const t=M.concat(G).filter(m=>m.r!==3).map(m=>m.r).find(k=>wilds((M.find(x=>x.r===k)||{c:[]}).c.concat((G.find(x=>x.r===k)||{c:[]}).c))<3);if(!t)break;const x=G.find(y=>y.r===t);if(x)x.c.push(w.shift());else G.push({r:t,c:[w.shift()]})}if(h.length-sum(G.map(x=>x.c.length))<=1&&ok(G,true))return G}}
  if(!g.length)return null;if(ok(g,left()<=1))return g;
  /* 手札を2枚残す */
  while(g.length){const x=g.slice().sort((a,b)=>sum(a.c.map(cv))-sum(b.c.map(cv)))[0];if(M.some(m=>m.r===x.r)&&x.c.length>1)x.c.pop();else g.splice(g.indexOf(x),1);if(g.length&&ok(g))return g}return null}
/* 捨てる札 */
function junk(V,p,r,lv){const s=sd(p),h=V.hand[p],o=1-s,cnt={};h.forEach(c=>cnt[rank(c)]=(cnt[rank(c)]||0)+1);const pile=V.dis.length,fzO=frozen(V,o),seen=c=>V.dis.concat(V.meld.flat().map(m=>m.c).flat(),h).filter(x=>!wild(x)&&rank(x)===rank(c)).length;let b=null,bs=-1e9;
  h.forEach(c=>{let v;if(wild(c))v=-60-cv(c)*.4+(pile>9&&!fzO&&lv>1?25:0);else if(blk(c))v=pile>4?9:3;else{const k=rank(c);v=-(cnt[k]-1)*6-cv(c)*.1;if(V.meld[s].some(m=>m.r===k))v-=9;if(!fzO&&V.meld[o].some(m=>m.r===k))v-=12+pile*2.5;else v-=Math.max(0,8-seen(c)-2)*(.25+pile*.12);if(V.dis.some(x=>rank(x)===k))v+=1.5}
    v+=r()*[24,7,.6][lv];if(h.length===1)v=0;if(v>bs){bs=v;b=c}});return b}
})();
