/* トランプ：大富豪・七並べ・ババ抜き・ダウト・神経衰弱・スピード・セブンブリッジ */
(function(){
'use strict';
const FD=globalThis.FD,{ev,bad,take,rnd,shuffle,range,suit,rank,clone,combos}=FD;
const hide=(S,p,V)=>{V.hand=S.hand.map((h,i)=>i===p||S.phase==='end'?h:h.length);V.rs=0;return V};
const nx=(S,s,ok)=>{for(let k=1;k<=S.n;k++){const q=(s+k)%S.n;if(ok(q))return q}return -1};
const LEN={k:'len',l:'回数',c:[[1,'1回'],[3,'3回'],[5,'5回']],d:3};

/* ================= 大富豪 ================= */
const st=c=>suit(c)===4?13:(rank(c)+10)%13; // 3→0 … K→10, A→11, 2→12, ジョーカー→13
const isJ=c=>suit(c)===4;
const byst=(a,b)=>st(a)-st(b)||a-b;
FD.dfSort=h=>h.slice().sort(byst);
function forms(cs){
  const j=cs.filter(isJ).length,r=cs.filter(c=>!isJ(c)),n=cs.length,F=[];if(!n)return F;
  if(!r.length)return n<=2?[{t:'set',n,v:13}]:[];
  if(r.every(c=>rank(c)===rank(r[0])))F.push({t:'set',n,v:st(r[0])});
  if(n>=3&&r.every(c=>suit(c)===suit(r[0]))){const v=r.map(st).sort((a,b)=>a-b);if(new Set(v).size===v.length&&v[v.length-1]-v[0]<n)for(let s=Math.max(0,v[v.length-1]-n+1);s<=Math.min(v[0],13-n);s++)F.push({t:'seq',n,v:s})}
  return F;
}
/* 出せるなら形を返す。場がないときは一番強い形 */
function fit(S,cs){
  const F=forms(cs).filter(f=>f.t!=='seq'||S.o.kaidan),f=S.field,up=!(S.rev!==S.jb);if(!F.length)return null;
  const su=cs.filter(c=>!isJ(c)).map(suit);
  if(!f)return F.sort((a,b)=>up?b.v-a.v:a.v-b.v)[0];
  if(f.t==='set'&&f.n===1&&f.v===13)return S.o.sp3&&cs.length===1&&cs[0]===2?{t:'set',n:1,v:0,sp3:1}:null;
  if(S.o.suna&&f.t==='set'&&f.n===3&&cs.length===3&&cs.every(c=>rank(c)===3))return{t:'set',n:3,v:st(cs[0]),suna:1};
  if(S.lock&&(f.t==='seq'?su.some(s=>s!==S.lock[0]):su.some(s=>!S.lock.includes(s))||new Set(su).size!==su.length))return null;
  return F.filter(x=>x.t===f.t&&x.n===f.n&&(x.v===13||(S.nl?x.v===f.v+(up?1:-1):up?x.v>f.v:x.v<f.v))).sort((a,b)=>up?a.v-b.v:b.v-a.v)[0]||null;
}
FD.dfFit=fit;
/* なぜ出せないか */
FD.dfWhy=(S,cs)=>{const F=forms(cs).filter(f=>f.t!=='seq'||S.o.kaidan),f=S.field,up=S.rev===S.jb,su=cs.filter(c=>!isJ(c)).map(suit);if(!F.length)return'その組み合わせは出せません';if(!f)return'';
  if(cs.length!==f.n)return cs.length<f.n?`あと${f.n-cs.length}枚`:`場は${f.n}枚です`;if(!F.some(x=>x.t===f.t))return f.t==='seq'?'階段で返します':'同じ数字でそろえます';
  if(S.lock&&(f.t==='seq'?su.some(s=>s!==S.lock[0]):su.some(s=>!S.lock.includes(s))))return'しばり中。'+S.lock.map(s=>FD.SU[s]).join('')+'だけ出せます';if(S.nl)return'数字しばり中。次の番号だけ出せます';return up?'場より弱い札です':'いまは逆。場より小さい数字を出します'};
FD.dfNeed=S=>{const f=S.field;if(!f)return'好きな札を出す';const up=S.rev===S.jb,r=f.v>12?'ジョーカー':FD.RN[(f.v+2)%13+1];return f.t==='seq'?`場より${up?'強い':'小さい'}階段を${f.n}枚`:f.v>12?(S.o.sp3?'勝てるのは♠3だけ':'これより強い札はありません'):`${r}より${up?'強い':'小さい'}札を${f.n}枚`};
function dfAll(S,h){
  const o=[],js=h.filter(isJ),by={};h.forEach(c=>{if(!isJ(c))(by[rank(c)]=by[rank(c)]||[]).push(c)});
  const f=S.field,add=cs=>{if(fit(S,cs))o.push(cs)};
  js.length&&add([js[0]]);js.length>1&&add(js.slice());
  Object.values(by).forEach(g=>{for(let k=1;k<=g.length+js.length;k++){if(f&&(f.t!=='set'||f.n!==k))continue;for(let j=0;j<=Math.min(js.length,k-1);j++)if(k-j<=g.length)combos(g,k-j).forEach(x=>add(x.concat(js.slice(0,j))))}});
  if(S.o.kaidan&&(!f||f.t==='seq'))for(let s=0;s<4;s++){const m={};h.forEach(c=>{if(suit(c)===s)m[st(c)]=c});
    for(let a=0;a<=10;a++)for(let n=3;a+n<=13;n++){if(f&&f.n!==n)continue;const cs=[];let j=0;for(let v=a;v<a+n;v++)if(m[v]!==undefined)cs.push(m[v]);else j++;if(j<=js.length&&cs.length>1)add(cs.concat(js.slice(0,j)))}}
  return o;
}
FD.dfAll=dfAll;
const TT={3:['大富豪','平民','大貧民'],4:['大富豪','富豪','貧民','大貧民'],5:['大富豪','富豪','平民','貧民','大貧民'],6:['大富豪','富豪','平民','平民','貧民','大貧民']};
const DF=[['rev','革命',1,'4枚で強さが逆に'],['kaidan','階段',1,'同じマークの続き'],['srev','階段革命',0,'階段4枚でも革命'],['shiba','しばり',1,'同じマークが続く'],['nshiba','数字しばり',0,'続き番号が続く'],['sp3','スペ3返し',1,'ジョーカーに勝つ'],['suna','砂嵐',0,'3が3枚で最強'],
  ['five','5スキップ',0,'次の人をとばす'],['roku','ろくろ首',0,'6が2枚で流れる'],['seven','7渡し',0,'次の人に渡す'],['eight','8切り',1,'場が流れる'],['nine','9リバース',0,'逆回りになる'],['amb','救急車',0,'9が2枚で流れる'],['ten','10捨て',0,'いらない札を捨てる'],['jback','11バック',0,'流れるまで逆に'],['queen','12ボンバー',0,'言った数字を全員捨てる'],
  ['foul','反則あがり',0,'8・2・ジョーカー'],['miyako','都落ち',0,'大富豪が1位を逃す'],['geko','下剋上',0,'大貧民が1位で逆転'],['repass','パスしても出せる',0,'何度でも戻れる'],['ex','カード交換',1,'2回目から']];
const pre=on=>Object.fromEntries(DF.map(([k])=>[k,on.includes(k)]));
const pw0=S=>S.rev===S.jb?st:c=>12-st(c);
const nOf=(f,cs,r)=>f.t==='set'?f.v===st(r-1)&&cs.some(c=>rank(c)===r)?f.n:0:cs.some(c=>rank(c)===r)?1:0;
const isRev=(S,f)=>f.t==='set'?S.o.rev&&f.n>=4:S.o.srev&&f.n>=4;
const cutBy=(S,f,cs)=>f.sp3?'スペ3返し！':S.o.eight&&nOf(f,cs,8)?'8切り！':f.t!=='set'?'':S.o.amb&&f.n===2&&nOf(f,cs,9)?'救急車！':S.o.roku&&f.n===2&&nOf(f,cs,6)?'ろくろ首！':S.o.suna&&f.n===3&&cs.every(c=>rank(c)===3)?'砂嵐！':'';
const foulC=(S,c)=>isJ(c)||(S.o.eight&&rank(c)===8)||rank(c)===(S.rev?3:2);
FD.reg({
  id:'daifugo',cat:'trump',name:'大富豪',min:3,max:6,n:4,sub:'3〜6人',lv:true,
  opts:[LEN,{k:'jk',l:'ジョーカー',c:[[0,'なし'],[1,'1枚'],[2,'2枚']],d:2}].concat(DF.map(([k,l,d,s])=>({k,l,b:1,d:!!d,s}))),
  pre:[['かんたん',pre(['rev','ex'])],['ふつう',pre(DF.filter(x=>x[2]).map(x=>x[0]))],['全部',pre(DF.map(x=>x[0]).filter(k=>k!=='repass'))]],
  all:S=>[S.hand,S.dead,S.pile.map(x=>x.c)],
  init(S){S.title=null;this.deal(S)},
  deal(S){S.round++;const n=S.n,d=shuffle(S,range(52+S.o.jk));S.hand=range(n,()=>[]);const o=rnd(S)*n|0;d.forEach((c,i)=>S.hand[(i+o)%n].push(c));S.hand=S.hand.map(FD.dfSort);
    S.dead=[];S.field=null;S.pile=[];S.pass=Array(n).fill(false);S.fin=[];S.low=[];S.rev=false;S.jb=false;S.lock=null;S.nl=false;S.dir=1;S.q=[];S.skip=0;S.cut='';S.last=-1;S.sum=null;S.give=null;S.prev=S.title?S.title.slice():null;ev(S,'deal');
    if(!S.title){S.turn=S.hand.findIndex(h=>h.includes(28));S.phase='play';return}
    const T=TT[n],w=t=>S.title.indexOf(t);S.turn=w('大貧民');if(!S.o.ex){S.phase='play';return}S.give=[];
    const ex=(a,b,k)=>{if(a<0||b<0)return;const g=S.hand[b].slice(-k);g.forEach(c=>{take(S.hand[b],c);S.hand[a].push(c)});S.hand[a].sort(byst);S.give.push({a,b,k,got:g,done:null})};
    ex(w('大富豪'),w('大貧民'),2);if(n>3)ex(w('富豪'),w('貧民'),1);S.phase='xchg'},
  actors(S){return S.phase==='xchg'?S.give.filter(g=>!g.done).map(g=>g.a):['play','seven','ten','queen'].includes(S.phase)?[S.turn]:[]},
  auto(S){return S.phase==='clear'?900:0},
  step(S){if(S.phase==='clear'){S.phase='play';this.clear(S)}},
  alive(S,q){return S.hand[q].length>0},
  nxt(S,s,ok){for(let k=1;k<=S.n;k++){const q=(s+S.dir*k+S.n*k)%S.n;if(ok(q))return q}return -1},
  clear(S){S.dead.push(...S.pile.flatMap(p=>p.c));S.pile=[];S.field=null;S.lock=null;S.nl=false;S.jb=false;S.skip=0;S.pass.fill(false);if(!this.alive(S,S.turn))S.turn=this.nxt(S,S.turn,q=>this.alive(S,q));S.last=-1},
  act(S,p,a){
    if(S.phase==='xchg'&&a.t==='give'){const g=S.give.find(x=>x.a===p&&!x.done);if(!g||a.c.length!==g.k||new Set(a.c).size!==g.k)bad(g?g.k+'枚選んでください':'');a.c.forEach(c=>take(S.hand[p],c));S.hand[g.b].push(...a.c);S.hand[g.b].sort(byst);g.done=a.c;if(S.give.every(x=>x.done))S.phase='play';return}
    if(p!==S.turn)bad();
    if(S.phase==='seven'||S.phase==='ten'){if(a.t!=='toss')bad();const n=S.q[0].n;if(a.c.length>n||new Set(a.c).size!==a.c.length)bad(n+'枚までです');a.c.forEach(c=>{if(!S.hand[p].includes(c))bad()});a.c.forEach(c=>take(S.hand[p],c));
      if(S.phase==='seven'){const q=S.q[0].to;S.hand[q].push(...a.c);S.hand[q].sort(byst);S.passed={from:p,to:q,c:a.c};ev(S,'draw',p,a.c.length?`${a.c.length}枚渡した`:'渡さない')}else{S.dead.push(...a.c);ev(S,'put',p,a.c.length?`${a.c.length}枚捨てた`:'捨てない')}
      S.q.shift();this.flow(S);return}
    if(S.phase==='queen'){if(a.t!=='bomb'||!a.r.length||a.r.length>S.q[0].n||new Set(a.r).size!==a.r.length||a.r.some(r=>!(r>=1&&r<=13)))bad('数字を選んでください');S.hand=S.hand.map(h=>h.filter(c=>{if(isJ(c)||!a.r.includes(rank(c)))return true;S.dead.push(c);return false}));ev(S,'rev',p,a.r.map(r=>FD.RN[r]).join('・')+' ボンバー！');S.q.shift();this.flow(S);return}
    if(S.phase!=='play')bad();
    if(a.t==='pass'){if(!S.field)bad('最初は何か出してください');S.pass[p]=true;ev(S,'pass',p,'パス');this.adv(S);return}
    if(a.t!=='play')bad();
    if(new Set(a.c).size!==a.c.length||a.c.some(c=>!S.hand[p].includes(c)))bad();
    const f=fit(S,a.c);if(!f)bad();
    const pf=S.field,up=S.rev===S.jb;a.c.forEach(c=>take(S.hand[p],c));const nj=a.c.every(c=>!isJ(c)),su=a.c.map(suit).sort(),was=S.pile[S.pile.length-1];
    S.pile.push({s:p,c:f.t==='seq'?seqOrder(a.c,f):a.c.slice().sort(byst)});S.last=p;S.passed=null;ev(S,'play',p);if(S.o.repass)S.pass.fill(false);
    if(S.o.shiba&&!S.lock&&was&&nj&&was.c.every(c=>!isJ(c))){const q=f.t==='seq'?[su[0]]:su,w=f.t==='seq'?[suit(was.c[0])]:was.c.map(suit).sort();if(q.join()===w.join()){S.lock=q;ev(S,'say',p,'しばり')}}
    if(S.o.nshiba&&!S.nl&&pf&&f.t==='set'&&pf.v<13&&f.v<13&&f.v===pf.v+(up?1:-1)){S.nl=true;ev(S,'say',p,'数字しばり')}
    S.field=f;
    if(isRev(S,f)){S.rev=!S.rev;ev(S,'rev',p,S.rev?'革命！':'革命返し！')}
    if(S.o.jback&&f.t==='set'&&nOf(f,a.c,11)){S.jb=!S.jb;ev(S,'say',p,'11バック')}
    if(S.o.nine&&nOf(f,a.c,9)){S.dir=-S.dir;ev(S,'say',p,'9リバース')}
    if(S.o.five&&nOf(f,a.c,5)){S.skip=nOf(f,a.c,5);ev(S,'say',p,`${S.skip}人スキップ`)}
    S.cut=cutBy(S,f,a.c);if(S.cut)ev(S,'cut',p,S.cut);
    S.foul=!S.hand[p].length&&S.o.foul&&a.c.some(c=>foulC(S,c));S.q=[];
    if(S.hand[p].length){const n7=S.o.seven?nOf(f,a.c,7):0,n10=S.o.ten?nOf(f,a.c,10):0,n12=S.o.queen?nOf(f,a.c,12):0;if(n7)S.q.push({k:'seven',n:n7});if(n10)S.q.push({k:'ten',n:n10});if(n12)S.q.push({k:'queen',n:n12})}
    this.flow(S)},
  /* 札の効果を順に片づけてから、あがりと次の番を決める */
  flow(S){const p=S.last;while(S.q.length){const e=S.q[0];if(e.k==='seven')e.to=this.nxt(S,p,q=>q!==p&&this.alive(S,q));if(!S.hand[p].length||(e.k==='seven'&&e.to<0)){S.q.shift();continue}S.turn=p;S.phase=e.k;return}
    S.phase='play';
    for(let k=0;k<S.n;k++){const q=(p+S.dir*k+S.n*k)%S.n;if(S.hand[q].length||S.fin.includes(q)||S.low.includes(q))continue;
      if(q===p&&S.foul){S.low.unshift(q);ev(S,'say',q,'反則あがり');continue}
      S.fin.push(q);ev(S,'out',q,'あがり！');if(S.fin.length>1||!S.prev)continue;
      if(S.o.geko&&S.prev[q]==='大貧民'){ev(S,'rev',q,'下剋上！');const T=TT[S.n],used={},ix=S.prev.map((t,s)=>{let i=T.indexOf(t);while(used[i])i++;used[i]=1;return i});this.end(S,range(S.n).sort((a,b)=>ix[b]-ix[a]));return}
      if(S.o.miyako&&S.prev[q]!=='大富豪'){const m=S.prev.indexOf('大富豪');if(m>=0&&S.hand[m].length){S.dead.push(...S.hand[m]);S.hand[m]=[];S.low.push(m);ev(S,'say',m,'都落ち')}}}
    const al=range(S.n).filter(q=>this.alive(S,q));if(al.length<=1){this.end(S,S.fin.concat(al,S.low));return}
    if(S.cut){S.turn=p;S.phase='clear';return}
    S.turn=p;this.adv(S)},
  adv(S){for(let k=1;k<=S.n;k++){const q=(S.turn+S.dir*k+S.n*k)%S.n;if(q===S.last)break;if(!this.alive(S,q)||S.pass[q])continue;if(S.skip>0){S.skip--;ev(S,'pass',q,'とばされた');continue}S.turn=q;return}
    S.skip=0;S.turn=S.last;S.phase='clear'},
  end(S,r){S.title=Array(S.n);r.forEach((p,i)=>{S.title[p]=TT[S.n][i];S.tot[p]+=S.n-1-i});S.sum={r,left:S.hand.map(h=>h.slice())};S.dead.push(...S.pile.flatMap(p=>p.c));S.pile=[];S.q=[];S.phase='end';ev(S,'win',r[0]);if(S.round>=S.o.len)FD.finish(S,S.tot)},
  next(S){if(S.phase==='end'&&!S.over)this.deal(S)},
  view(S,p){const V=hide(S,p,clone(S));V.dead=[];if(S.phase!=='end'&&V.give)V.give=V.give.map(g=>g.a===p||g.b===p?g:{a:g.a,b:g.b,k:g.k,done:!!g.done});if(V.passed&&V.passed.from!==p&&V.passed.to!==p)V.passed=null;return V},
  cpu(V,p,r,lv){
    const h=V.hand[p];if(V.phase==='xchg'){const g=V.give.find(x=>x.a===p&&!x.done);return{t:'give',c:giveUp(h,g.k,st)}}
    const up=V.rev===V.jb,pv=V.rev?c=>12-st(c):st;
    if(V.phase==='seven'||V.phase==='ten')return{t:'toss',c:lv===0&&r()<.4?h.slice(0,1):giveUp(h,V.q[0].n,pv).filter(c=>h.length<=V.q[0].n||(!isJ(c)&&pv(c)<9))};
    if(V.phase==='queen'){const m={};h.forEach(c=>{if(!isJ(c))m[rank(c)]=(m[rank(c)]||0)+1});const o=range(13,i=>i+1).map(k=>[pv(k-1)-(m[k]?6+(m[k]===1?2:0):0)+(m[k]&&pv(k-1)>8?12:0)+r()*(lv?1:9),k]).sort((a,b)=>a[0]-b[0]);return{t:'bomb',r:o.slice(0,V.q[0].n).map(x=>x[1])}}
    const M=dfAll(V,h);if(!M.length)return{t:'pass'};
    if(lv===0&&V.field&&r()<.18)return{t:'pass'};
    const pw=c=>isJ(c)?13:up?st(c):12-st(c),base=turns(h,pw,V),opp=Math.min(...V.hand.map((x,i)=>i===p||!x?99:x));
    let b=null,bs=-1e9;
    M.forEach(c=>{const rest=h.filter(x=>!c.includes(x)),f=fit(V,c);if(!rest.length){if(!(V.o.foul&&c.some(x=>foulC(V,x)))){bs=1e6;b=c}return}
      const top=c.reduce((m,x)=>Math.max(m,pw(x)),0),cut=!!cutBy(V,f,c),t=turns(rest,pw,V);
      let s=(base-t)*10-top*(V.field?.9:.7)+c.length*1.5-c.filter(isJ).length*7;
      if(top>=11)s-=lv===2?6:3;if(cut)s+=t<=3?8:-2;
      if(V.o.seven)s+=nOf(f,c,7)*4;if(V.o.ten)s+=nOf(f,c,10)*4;if(V.o.queen)s+=nOf(f,c,12)*3;if(V.o.five&&opp<=2)s+=nOf(f,c,5)*4;
      if(isRev(V,f)){const w=rest.reduce((m,x)=>m+(isJ(x)?0:pw(x)-6),0);s+=w<0?12:-14}
      if(lv===2){if(t<=2)s+=8+(top>=11?8:0);if(opp<=2)s+=V.field?6+top*.8:c.length>opp?10:top*1.4;if(V.o.foul&&rest.every(x=>foulC(V,x)))s-=25}
      s+=r()*(lv===2?.5:lv===1?3:26);if(s>bs){bs=s;b=c}});
    if(!b)b=M[0];
    if(V.field&&bs<(lv===2?-9:-6)&&opp>2)return{t:'pass'};
    return{t:'play',c:b}}
});
function seqOrder(cs,f){const js=cs.filter(isJ),o=[];for(let v=f.v;v<f.v+f.n;v++){const c=cs.find(x=>!isJ(x)&&st(x)===v);o.push(c===undefined?js.pop():c)}return o}
/* 手札を出しきるのにおよそ何回かかるか */
function turns(h,pw,V){const m={};let j=0;h.forEach(c=>{if(isJ(c))j++;else m[rank(c)]=(m[rank(c)]||0)+1});let t=0;Object.values(m).forEach(()=>t++);
  if(V.o.kaidan)for(let s=0;s<4;s++){const v=h.filter(c=>suit(c)===s&&m[rank(c)]===1).map(st).sort((a,b)=>a-b);let k=1;for(let i=1;i<=v.length;i++)if(v[i]===v[i-1]+1)k++;else{if(k>=3)t-=k-1;k=1}}
  return Math.max(h.length?1:0,t-j*.4)}
function giveUp(h,k,pv){const m={};h.forEach(c=>m[rank(c)]=(m[rank(c)]||0)+1);const v=c=>isJ(c)?40:pv(c)+(m[rank(c)]-1)*4+(rank(c)===8?6:0);return h.slice().sort((a,b)=>v(a)-v(b)).slice(0,k)}

/* ================= 七並べ ================= */
const nOk=(S,c)=>{const s=suit(c),r=rank(c),b=S.board;if(b[c])return false;for(let i=r<7?r+1:7;i<(r<7?7:r);i++)if(!b[s*13+i-1])return false;return true};
FD.shOk=nOk;
FD.reg({
  id:'shichi',cat:'trump',name:'七並べ',min:3,max:6,n:4,sub:'3〜6人',lv:true,
  opts:[{k:'ps',l:'パス',c:[[3,'3回まで'],[5,'5回まで']],d:3},LEN],
  all:S=>[S.hand,S.board.map((b,i)=>b?i:null)],
  init(S){this.deal(S)},
  deal(S){S.round++;const d=shuffle(S,range(52)),o=rnd(S)*S.n|0;S.hand=range(S.n,()=>[]);d.forEach((c,i)=>S.hand[(i+o)%S.n].push(c));S.turn=S.hand.findIndex(h=>h.includes(32));
    S.board=Array(52).fill(0);S.hand=S.hand.map(h=>h.filter(c=>rank(c)!==7||!(S.board[c]=1)).sort((a,b)=>a-b));S.ps=Array(S.n).fill(0);S.fin=[];S.low=[];S.sum=null;S.phase='play';S.hot=-1;ev(S,'deal')},
  actors(S){return S.phase==='play'?[S.turn]:[]},auto(){return 0},step(){},
  act(S,p,a){if(S.phase!=='play'||p!==S.turn)bad();
    if(a.t==='play'){if(!S.hand[p].includes(a.c)||!nOk(S,a.c))bad('まだ置けません');take(S.hand[p],a.c);S.board[a.c]=1;S.hot=a.c;ev(S,'play',p);if(!S.hand[p].length){S.fin.push(p);ev(S,'out',p,'あがり！')}}
    else if(a.t==='pass'){if(S.ps[p]>=S.o.ps){S.hand[p].forEach(c=>S.board[c]=1);S.hand[p]=[];S.low.unshift(p);ev(S,'rev',p,'脱落')}else{S.ps[p]++;ev(S,'pass',p,'パス '+S.ps[p])}}
    else bad();
    const al=range(S.n).filter(q=>S.hand[q].length);
    if(al.length<=1){const r=S.fin.concat(al,S.low);r.forEach((q,i)=>S.tot[q]+=S.n-1-i);S.sum={r};S.phase='end';ev(S,'win',r[0]);if(S.round>=S.o.len)FD.finish(S,S.tot);return}
    S.turn=nx(S,p,q=>S.hand[q].length)},
  next(S){if(S.phase==='end'&&!S.over)this.deal(S)},
  view(S,p){return hide(S,p,clone(S))},
  cpu(V,p,r,lv){const h=V.hand[p],m=h.filter(c=>nOk(V,c));if(!m.length)return{t:'pass'};if(lv===0)return{t:'play',c:m[r()*m.length|0]};
    const sc=c=>{const s=suit(c),k=rank(c),d=k<7?-1:1;let v=0,o=0;for(let i=k+d;i>=1&&i<=13;i+=d){const x=s*13+i-1;if(h.includes(x))v+=3+Math.abs(i-7)*.4;else if(!V.board[x])o++}
      return v-(v?0:o*1.3)+(k===1||k===13?1.5:0)+r()*(lv===2?.2:1.5)};
    const b=m.map(c=>[sc(c),c]).sort((x,y)=>y[0]-x[0])[0];
    if(lv===2&&b[0]<-3.5&&V.ps[p]<V.o.ps-1&&h.length>3)return{t:'pass'};return{t:'play',c:b[1]}}
});

/* ================= ババ抜き ================= */
const pairs=(h,out)=>{const m={};h.forEach(c=>{const k=isJ(c)?'J':rank(c);(m[k]=m[k]||[]).push(c)});const keep=[];Object.values(m).forEach(g=>{while(g.length>1)out.push([g.pop(),g.pop()]);keep.push(...g)});return keep};
FD.reg({
  id:'baba',cat:'trump',name:'ババ抜き',tn:'ババ抜き<br>ジジ抜き',min:2,max:6,n:4,sub:'2〜6人',
  opts:[{k:'jiji',l:'種類',c:[[0,'ババ抜き'],[1,'ジジ抜き']],d:0},Object.assign({},LEN,{d:1})],
  all:S=>[S.hand,S.dead,S.off==null?[]:[S.off]],
  init(S){this.deal(S)},
  deal(S){S.round++;const d=shuffle(S,range(S.o.jiji?52:53));S.off=S.o.jiji?d.pop():null;const o=rnd(S)*S.n|0;S.hand=range(S.n,()=>[]);d.forEach((c,i)=>S.hand[(i+o)%S.n].push(c));
    S.dead=[];S.hand=S.hand.map(h=>{const x=[];const k=pairs(h,x);S.dead.push(...x.flat());return shuffle(S,k)});S.fin=[];S.sum=null;S.got=null;S.pair=null;S.phase='play';S.turn=nx(S,o,q=>S.hand[q].length);S.from=nx(S,S.turn,q=>S.hand[q].length);ev(S,'deal');this.chk(S)},
  chk(S){range(S.n).forEach(q=>{if(!S.hand[q].length&&!S.fin.includes(q)){S.fin.push(q);ev(S,'out',q,'あがり！')}});
    const al=range(S.n).filter(q=>S.hand[q].length);if(al.length>1)return false;const r=S.fin.concat(al);r.forEach((q,i)=>S.tot[q]+=S.n-1-i);S.sum={r,off:S.off};S.phase='end';ev(S,'win',r[0]);if(S.round>=S.o.len)FD.finish(S,S.tot);return true},
  actors(S){return S.phase==='play'?[S.turn]:[]},auto(S){return S.phase==='got'?1000:0},
  step(S){if(S.phase!=='got')return;S.phase='play';S.got=null;S.pair=null;if(this.chk(S))return;const t=S.turn;S.turn=nx(S,t,q=>S.hand[q].length);S.from=nx(S,S.turn,q=>S.hand[q].length);shuffle(S,S.hand[S.from])},
  act(S,p,a){if(S.phase!=='play'||p!==S.turn||a.t!=='draw')bad();const f=S.hand[S.from];if(!(a.i>=0&&a.i<f.length))bad();
    const c=f.splice(a.i,1)[0];S.got=c;ev(S,'draw',p);const x=[];const k=pairs(S.hand[p].concat(c),x);if(x.length){S.dead.push(...x[0]);S.pair=x[0];S.hand[p]=S.hand[p].filter(y=>!x[0].includes(y));ev(S,'pair',p)}else S.hand[p].splice(rnd(S)*(S.hand[p].length+1)|0,0,c);S.phase='got'},
  next(S){if(S.phase==='end'&&!S.over)this.deal(S)},
  view(S,p){const V=hide(S,p,clone(S));V.dead=S.dead.length;if(S.phase!=='end'){V.off=S.off==null?null:-1;if(p!==S.turn&&p!==S.from&&!S.pair)V.got=null}return V},
  cpu(V,p,r){return{t:'draw',i:r()*V.hand[V.from]|0}}
});

/* ================= ダウト ================= */
FD.reg({
  id:'doubt',cat:'trump',name:'ダウト',min:3,max:6,n:4,sub:'3〜6人',lv:true,
  opts:[{k:'mx',l:'出せる枚数',c:[[1,'1枚ずつ'],[4,'1〜4枚']],d:4},{k:'out',l:'終わり方',c:[[1,'1人あがったら'],[2,'2人あがったら']],d:1},{k:'lap',l:'長さの上限',c:[[10,'10周'],[20,'20周'],[40,'40周']],d:20},LEN],
  all:S=>[S.hand,S.pile],
  init(S){this.deal(S)},
  deal(S){S.round++;S.out=[];S.lap=0;const d=shuffle(S,range(52)),o=rnd(S)*S.n|0;S.hand=range(S.n,()=>[]);d.forEach((c,i)=>S.hand[(i+o)%S.n].push(c));S.hand.forEach(h=>h.sort((a,b)=>rank(a)-rank(b)||a-b));S.pile=[];S.num=1;S.turn=S.first=o;S.last=null;S.open=null;S.sum=null;S.phase='play';ev(S,'deal')},
  actors(S){return S.phase==='play'?[S.turn]:S.phase==='call'?range(S.n).filter(q=>q!==S.last.s&&S.ans[q]===null):[]},
  auto(S){return S.phase==='show'?2300:0},
  limit(S){return S.phase==='call'?9000:0},
  def(S,p){return S.phase==='call'?{t:'call',d:false}:null},
  act(S,p,a){
    if(S.phase==='play'&&p===S.turn&&a.t==='play'){if(!a.c.length||a.c.length>S.o.mx||new Set(a.c).size!==a.c.length)bad(S.o.mx===1?'1枚選んでください':'1〜4枚選んでください');a.c.forEach(c=>{if(!S.hand[p].includes(c))bad()});a.c.forEach(c=>take(S.hand[p],c));S.pile.push(...a.c);S.last={s:p,k:a.c.length,num:S.num};S.lc=a.c.slice();S.ans=range(S.n,q=>S.out.includes(q)?false:null);S.phase='call';ev(S,'play',p,FD.RN[S.num]+(a.c.length>1?` ${a.c.length}枚`:''));return}
    if(S.phase==='call'&&p!==S.last.s&&S.ans[p]===null&&a.t==='call'){S.ans[p]=!!a.d;
      if(a.d){const ok=S.lc.every(c=>rank(c)===S.last.num);S.open={by:p,s:S.last.s,c:S.lc,ok,to:ok?p:S.last.s};S.phase='show';ev(S,'doubt',p,'ダウト！');return}
      if(range(S.n).every(q=>q===S.last.s||S.ans[q]!==null))this.adv(S);return}
    bad()},
  step(S){if(S.phase!=='show')return;const t=S.open.to;S.hand[t].push(...S.pile);S.hand[t].sort((a,b)=>rank(a)-rank(b)||a-b);S.pile=[];ev(S,'take',t);this.adv(S)},
  adv(S){const p=S.last.s;S.open=null;
    if(!S.hand[p].length){S.out.push(p);if(S.out.length>=S.o.out){this.fin(S);ev(S,'win',p,'あがり！');return}ev(S,'cut',p,'あがり！')}
    let q=p;do{q=(q+1)%S.n;if(q===S.first)S.lap++}while(S.out.includes(q));
    if(S.o.lap&&S.lap>=S.o.lap){this.fin(S);ev(S,'win',-1,`${S.o.lap}周で終了`);return}
    S.num=S.num%13+1;S.turn=q;S.phase='play'},
  /* 順位：あがった順、そのあとは残りの少ない順 */
  fin(S){const k=S.hand.map(h=>h.length),v=k.map((x,q)=>S.out.includes(q)?S.out.indexOf(q)-9:x),r=range(S.n).sort((a,b)=>v[a]-v[b]);S.sum={r,k,e:v.filter(x=>x===v[r[0]]).length>1};r.forEach(q=>S.tot[q]+=S.n-1-v.filter(x=>x<v[q]).length);S.phase='end';if(S.round>=S.o.len)FD.finish(S,S.tot)},
  next(S){if(S.phase==='end'&&!S.over)this.deal(S)},
  view(S,p){const V=hide(S,p,clone(S));V.pile=S.pile.length;V.lc=null;return V},
  cpu(V,p,r,lv){const h=V.hand[p];
    if(V.phase==='call'){const L=V.last,mine=h.filter(c=>rank(c)===L.num).length,left=V.hand[L.s];if(mine+L.k>4)return{t:'call',d:lv>0||r()<.6};
      let q=.03+mine*.07+L.k*.05-V.pile*.004;if(left===0)q=.55+mine*.15;else if(left<=2)q+=.12;if(lv===0)q=.12+r()*.3;return{t:'call',d:r()<q/(V.n-V.out.length-1)*1.6}}
    const t=h.filter(c=>rank(c)===V.num);const far=h.filter(c=>rank(c)!==V.num).sort((a,b)=>((rank(b)-V.num+13)%13)-((rank(a)-V.num+13)%13));
    if(V.o.mx===1)return{t:'play',c:[t.length?t[0]:far[0]]};
    if(t.length){const c=t.slice(0,4);if(lv&&c.length<3&&far.length&&r()<.14)c.push(far[0]);return{t:'play',c}}
    return{t:'play',c:far.slice(0,r()<.12&&far.length>1?2:1)}}
});

/* ================= 神経衰弱 ================= */
FD.reg({
  id:'shinkei',cat:'trump',name:'神経衰弱',min:1,max:4,n:2,sub:'1〜4人',lv:true,
  opts:[{k:'k',l:'枚数',c:[[20,'20枚'],[32,'32枚'],[52,'52枚']],d:32}],
  all:S=>[S.pos],
  init(S){const N=S.o.k,ks=shuffle(S,range(13)).slice(0,Math.ceil(N/4)),d=[];ks.forEach((k,i)=>{const s=shuffle(S,range(4));const m=N-d.length>=4?4:N-d.length;s.slice(0,m).forEach(x=>d.push(x*13+k))});S.pos=shuffle(S,d);S.gone=Array(N).fill(-1);S.open=[];S.seen={};S.k=0;S.turn=rnd(S)*S.n|0;S.phase='play';S.miss=0;ev(S,'deal')},
  actors(S){return S.phase==='play'?[S.turn]:[]},auto(S){return S.phase==='miss'?1300:S.phase==='hit'?750:0},
  act(S,p,a){if(S.phase!=='play'||p!==S.turn||a.t!=='flip')bad();const i=a.i;if(!(i>=0&&i<S.pos.length)||S.gone[i]>=0||S.open.includes(i))bad();S.open.push(i);S.seen[i]=++S.k;ev(S,'flip',p);
    if(S.open.length===2)S.phase=rank(S.pos[S.open[0]])===rank(S.pos[i])?'hit':'miss'},
  step(S){if(S.phase==='hit'){S.open.forEach(i=>S.gone[i]=S.turn);S.tot[S.turn]+=2;ev(S,'pair',S.turn);S.open=[];S.phase='play';if(S.gone.every(g=>g>=0)){S.phase='end';if(S.n===1){S.rank=[{s:0,v:S.miss,l:'ミス '+S.miss+'回',r:1}];S.over=true;ev(S,'over',0)}else FD.finish(S,S.tot,false,s=>S.tot[s]+'枚')}}
    else if(S.phase==='miss'){S.miss++;S.open=[];S.turn=(S.turn+1)%S.n;S.phase='play'}},
  next(){},
  view(S,p,cpu){const V=clone(S);V.rs=0;V.pos=S.pos.map((c,i)=>S.gone[i]>=0||S.open.includes(i)||S.over||(cpu&&S.seen[i])?c:-1);if(!cpu)V.seen=0;return V},
  cpu(V,p,r,lv){const on=range(V.pos.length).filter(i=>V.gone[i]<0&&!V.open.includes(i)),keep=[.8,.93,.985][lv];
    /* 覚えている札。時間がたつほど忘れる（席と場所で決まるので、手番の中では変わらない） */
    const mem=on.filter(i=>{if(!V.seen[i])return false;const h=Math.abs(Math.sin(i*12.9+p*78.2+V.seen[i]*3.7)*43758.5)%1;return h<Math.pow(keep,V.k-V.seen[i])}),un=on.filter(i=>!V.seen[i]),any=a=>a[r()*a.length|0];
    if(V.open.length){const c=V.pos[V.open[0]],m=mem.find(i=>rank(V.pos[i])===rank(c));if(m!==undefined)return{t:'flip',i:m};const u=un.length?un:on.filter(i=>!mem.includes(i));return{t:'flip',i:any(u.length?u:on)}}
    for(const i of mem){const j=mem.find(x=>x!==i&&rank(V.pos[x])===rank(V.pos[i]));if(j!==undefined)return{t:'flip',i}}
    return{t:'flip',i:any(un.length?un:on)}}
});

/* ================= スピード ================= */
const adj=(a,b)=>{const d=Math.abs(rank(a)-rank(b));return d===1||d===12};
const spM=(S,p)=>{const o=[];S.hand[p].forEach((c,i)=>{if(c!==null)[0,1].forEach(q=>{const t=S.pile[q];if(t.length&&adj(c,t[t.length-1]))o.push({t:'put',i,p:q})})});return o};
FD.spM=spM;
FD.reg({
  id:'speed',cat:'trump',name:'スピード',min:2,max:2,n:2,sub:'2人',lv:true,live:true,
  opts:[{k:'lit',l:'出せる札を光らせる',b:1,d:true}],
  all:S=>[S.stock,S.hand,S.pile],
  init(S){S.stock=[0,1].map(p=>shuffle(S,range(52).filter(c=>[1,2].includes(suit(c))===(p===0))));S.hand=S.stock.map(s=>s.splice(-4));S.pile=[[],[]];S.phase='flip';S.wait=1;ev(S,'deal')},
  actors(S){return S.phase==='play'?[0,1].filter(p=>spM(S,p).length):[]},
  auto(S){return S.phase==='flip'?(S.wait?3000:1300):S.phase==='play'&&![0,1].some(p=>spM(S,p).length)?700:0},
  /* 開始のカウントダウンは、CPUの速さの設定によらず同じ長さ */
  even:S=>S.phase==='flip'&&!!S.wait,
  step(S){if(S.phase==='play'){S.phase='flip';S.wait=0;ev(S,'say',-1,'せーの');return}
    [0,1].forEach(p=>{let c;if(S.stock[p].length)c=S.stock[p].pop();else{const i=S.hand[p].findIndex(x=>x!==null);if(i<0)return;c=S.hand[p][i];S.hand[p][i]=null}S.pile[p].push(c)});S.phase='play';S.wait=0;ev(S,'flip');this.chk(S)},
  left:(S,p)=>S.stock[p].length+S.hand[p].filter(c=>c!==null).length,
  chk(S){const L=[0,1].map(p=>this.left(S,p));if(L[0]&&L[1])return;S.phase='end';const w=L[0]===L[1]?-1:L[0]?1:0;FD.finish(S,L,true,s=>L[s]?'のこり'+L[s]+'枚':w<0?'同時':'出しきり')},
  act(S,p,a){if(S.phase!=='play'||a.t!=='put')bad();const c=S.hand[p][a.i],t=S.pile[a.p];if(c==null||!t||!adj(c,t[t.length-1]))bad('');S.hand[p][a.i]=S.stock[p].length?S.stock[p].pop():null;t.push(c);ev(S,'play',p,'',{q:a.p});this.chk(S)},
  next(){},
  view(S,p){const V=clone(S);V.rs=0;V.stock=S.stock.map(s=>s.length);V.pile=S.pile.map(q=>q.slice(-3));V.pn=S.pile.map(q=>q.length);return V},
  delay:(V,p,r,lv)=>[2600,1650,1000][lv]*(.65+r()*.7),
  cpu(V,p,r,lv){const m=spM(V,p);if(!m.length)return null;if(lv<2)return m[r()*m.length|0];const h=V.hand[p];return m.map(a=>[h.filter((c,i)=>c!==null&&i!==a.i&&adj(c,h[a.i])).length+r()*.5,a]).sort((x,y)=>y[0]-x[0])[0][1]}
});

/* ================= セブンブリッジ ================= */
const seqOk=(cs,m)=>{const v=cs.map(rank).sort((a,b)=>a-b);return cs.every(c=>suit(c)===suit(cs[0]))&&v.every((x,i)=>!i||x===v[i-1]+1)&&(cs.length>=3||cs.some(c=>rank(c)===7))};
const setOk=cs=>cs.every(c=>rank(c)===rank(cs[0]))&&(cs.length>=3||rank(cs[0])===7);
const mOk=cs=>cs.length>0&&(setOk(cs)||seqOk(cs));
const mSort=cs=>cs.slice().sort((a,b)=>rank(a)-rank(b)||a-b);
FD.sbOk=mOk;
const pen=c=>Math.min(10,rank(c)===1?10:rank(c));
function findMeld(h){let b=null;const by={};h.forEach(c=>(by[rank(c)]=by[rank(c)]||[]).push(c));Object.values(by).forEach(g=>{if(g.length>=3&&(!b||g.length>b.length))b=g.slice()});
  for(let s=0;s<4;s++){const v=h.filter(c=>suit(c)===s).sort((x,y)=>x-y);let r=[];v.forEach((c,i)=>{if(r.length&&c===r[r.length-1]+1)r.push(c);else r=[c];if((r.length>=3||(r.length===2&&r.some(x=>rank(x)===7)))&&(!b||r.length>b.length))b=r.slice()})}
  if(!b){const s=h.find(c=>rank(c)===7);if(s!==undefined)b=h.filter(c=>rank(c)===7)}return b}
FD.sbFind=findMeld;
const layTo=(M,c)=>M.findIndex(m=>mOk(m.c.concat(c)));
FD.sbLay=layTo;
FD.reg({
  id:'seven',cat:'trump',name:'セブンブリッジ',min:2,max:5,n:4,sub:'2〜5人',lv:true,
  opts:[LEN,{k:'dbl',l:'7の残りは2倍',b:1,d:true}],
  all:S=>[S.hand,S.deck,S.dis,S.meld.map(m=>m.c)],
  init(S){S.dealer=rnd(S)*S.n|0;this.deal(S)},
  deal(S){S.round++;const d=shuffle(S,range(52));S.hand=range(S.n,()=>d.splice(0,7));S.deck=d;S.dis=[];S.meld=[];S.sum=null;S.claim=null;S.first=S.n;S.got=null;S.turn=(S.dealer+1)%S.n;S.phase='draw';S.shuf=0;ev(S,'deal')},
  actors(S){return S.phase==='draw'||S.phase==='meld'?[S.turn]:S.phase==='claim'?range(S.n).filter(q=>S.claim.can[q]&&S.claim.ans[q]===null):[]},
  auto(){return 0},step(){},
  limit(S){return S.phase==='claim'?12000:0},def(S){return S.phase==='claim'?{t:'claim',c:null}:null},
  opts4(S,q){const c=S.dis[S.dis.length-1],h=S.hand[q],o=[];const m=h.filter(x=>rank(x)===rank(c));if(m.length>=2)combos(m,2).slice(0,3).forEach(x=>o.push({k:'pon',c:x}));
    if(q===(S.turn+1)%S.n){const g=v=>h.find(x=>suit(x)===suit(c)&&rank(x)===v),r=rank(c);[[r-2,r-1],[r-1,r+1],[r+1,r+2]].forEach(p=>{const a=p.map(g);if(a.every(x=>x!==undefined))o.push({k:'chi',c:a})});[r-1,r+1].forEach(v=>{const a=g(v);if(a!==undefined&&seqOk([a,c]))o.push({k:'chi',c:[a]})})}return o},
  act(S,p,a){
    if(S.phase==='claim'&&a.t==='claim'){const C=S.claim;if(!C.can[p]||C.ans[p]!==null)bad();if(a.c){const o=C.can[p].find(x=>x.c.slice().sort().join()===a.c.slice().sort().join());if(!o)bad();C.ans[p]=o}else C.ans[p]=false;
      const w=range(S.n).filter(q=>C.can[q]);const pon=w.find(q=>C.ans[q]&&C.ans[q].k==='pon');if(pon!==undefined)return this.grab(S,pon,C.ans[pon]);
      if(w.some(q=>C.ans[q]===null))return;const chi=w.find(q=>C.ans[q]);if(chi!==undefined)return this.grab(S,chi,C.ans[chi]);S.claim=null;this.turnTo(S,(S.turn+1)%S.n);return}
    if(p!==S.turn)bad();
    if(S.phase==='draw'&&a.t==='draw'){if(!S.deck.length){const t=S.dis.pop();S.deck=shuffle(S,S.dis);S.dis=[t];S.shuf++;ev(S,'say',-1,'山札を切りなおし')}
      if(!S.deck.length){this.end(S,-1);return}
      const c=S.deck.pop();S.hand[p].push(c);S.got=c;S.phase='meld';ev(S,'draw',p);return}
    if(S.phase!=='meld')bad();
    if(a.t==='meld'){if(new Set(a.c).size!==a.c.length||!a.c.every(c=>S.hand[p].includes(c))||!mOk(a.c))bad('その組み合わせは出せません');a.c.forEach(c=>take(S.hand[p],c));S.meld.push({s:p,c:mSort(a.c)});ev(S,'meld',p);if(!S.hand[p].length)this.end(S,p);return}
    if(a.t==='lay'){if(!S.meld.some(m=>m.s===p))bad('先に自分の組を出してください');const m=S.meld[a.m];if(!m||!S.hand[p].includes(a.c)||!mOk(m.c.concat(a.c)))bad('そこには付けられません');take(S.hand[p],a.c);m.c=mSort(m.c.concat(a.c));ev(S,'play',p);if(!S.hand[p].length)this.end(S,p);return}
    if(a.t==='drop'){take(S.hand[p],a.c);S.dis.push(a.c);S.got=null;ev(S,'put',p);if(!S.hand[p].length){this.end(S,p);return}
      if(S.first>0)S.first--;const can=range(S.n,q=>{if(q===p||S.first>0)return null;const o=this.opts4(S,q);return o.length?o:null});
      if(can.some(Boolean)){S.claim={can,ans:Array(S.n).fill(null)};S.phase='claim'}else this.turnTo(S,(p+1)%S.n);return}
    bad()},
  turnTo(S,q){S.turn=q;S.phase='draw'},
  grab(S,q,o){const c=S.dis.pop();o.c.forEach(x=>take(S.hand[q],x));S.meld.push({s:q,c:mSort(o.c.concat(c))});S.claim=null;S.turn=q;S.phase='meld';ev(S,'meld',q,o.k==='pon'?'ポン':'チー');if(!S.hand[q].length)this.end(S,q)},
  end(S,w){const pt=S.hand.map((h,q)=>{if(q===w)return 0;let v=FD.sum(h.map(pen));if(S.o.dbl&&h.some(c=>rank(c)===7))v*=2;if(!S.meld.some(m=>m.s===q))v*=2;return w<0?0:v});pt.forEach((v,q)=>S.tot[q]+=v);S.sum={w,pt};S.phase='end';if(w>=0){S.dealer=(w+S.n-1)%S.n;ev(S,'win',w,'あがり！')}else ev(S,'draw');if(S.round>=S.o.len)FD.finish(S,S.tot,true)},
  next(S){if(S.phase==='end'&&!S.over)this.deal(S)},
  view(S,p){const V=hide(S,p,clone(S));V.deck=S.deck.length;if(V.claim){V.claim={can:S.claim.can.map((x,q)=>q===p?x:null),ans:S.claim.ans.map((x,q)=>q===p?x:null)}}if(p!==S.turn)V.got=null;return V},
  cpu(V,p,r,lv){const h=V.hand[p];
    if(V.phase==='claim'){const o=V.claim.can[p];if(lv===0&&r()<.5)return{t:'claim',c:null};const w=V.dis[V.dis.length-1];const rest=x=>{const k=h.filter(c=>!x.c.includes(c));return k};
      const b=o.slice().sort((a,c)=>c.c.length-a.c.length)[0];const own=findMeld(h);if(own&&own.length>2&&b.c.some(c=>own.includes(c)))return{t:'claim',c:null};return{t:'claim',c:b.c}}
    if(V.phase==='draw')return{t:'draw'};
    const m=findMeld(h);if(m){if(m.length===h.length||m.length<h.length)return{t:'meld',c:m}}
    if(V.meld.some(x=>x.s===p))for(const c of h){const k=layTo(V.meld,c);if(k>=0)return{t:'lay',c,m:k}}
    const val=c=>{let v=-pen(c);h.forEach(x=>{if(x===c)return;if(rank(x)===rank(c))v+=5;if(suit(x)===suit(c)&&Math.abs(rank(x)-rank(c))<=2)v+=Math.abs(rank(x)-rank(c))===1?5:3});if(rank(c)===7)v+=lv?14:0;
      if(lv===2){const seen=V.dis.concat(...V.meld.map(x=>x.c));if(seen.filter(x=>rank(x)===rank(c)).length>=2)v-=2}return v+r()*(lv===0?14:1)};
    return{t:'drop',c:h.map(c=>[val(c),c]).sort((x,y)=>x[0]-y[0])[0][1]}}
});
})();
