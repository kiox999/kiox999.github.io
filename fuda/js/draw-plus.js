/* トランプクリケット・ドボン・インディアンポーカー・うすのろ・ジャーマンホイストの画面 */
(function(){
'use strict';
const FD=globalThis.FD,{suit,rank,range,sum,card,btn,env,UI}=FD,{hand,seats,num,who,table,sg,ruleS,money,chs,cashSum,SC,nm}=FD.uh;
const cn=FD.cname,meRow=(me,h)=>`<div class="me-row" data-z="s${me}">${h}</div>`,slot='<span class="c slot"></span>';

/* ---- トランプクリケット ---- 黒板の得点表。マークの付け方と大きい演出は元のアプリから */
const CR=FD.crk,ORD=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5],ang=i=>ORD.indexOf(CR.V[i])*Math.PI/10,at=(r,a)=>[500+r*Math.sin(a),500-r*Math.cos(a)],pt=(r,a)=>at(r,a).map(x=>x.toFixed(1)).join(' ');
const seg=(r1,r2,i,f,x='')=>{const a=(i-.5)*Math.PI/10,b=(i+.5)*Math.PI/10;return`<path d="M${pt(r1,a)}L${pt(r2,a)}A${r2} ${r2} 0 0 1 ${pt(r2,b)}L${pt(r1,b)}A${r1} ${r1} 0 0 0 ${pt(r1,a)}Z" fill="${f}" ${x}/>`};
const boardArt=lit=>{const A=['#e2c48c','#201514','#1f7a4c','#c3261c'];let s='<circle cx="500" cy="500" r="490" fill="#17100f"/>';
  ORD.forEach((n,i)=>{const e=i%2,[x,y]=at(440,i*Math.PI/10);s+=seg(40,380,i,A[e?0:1])+seg(222,246,i,A[e?2:3])+seg(370,396,i,A[e?2:3])+`<text x="${x.toFixed(0)}" y="${(y+19).toFixed(0)}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="54" fill="#cdb48b" stroke="none">${n}</text>`});
  s+=`<circle cx="500" cy="500" r="40" fill="${A[2]}"/><circle cx="500" cy="500" r="17" fill="${A[3]}"/>`;lit.forEach(t=>s+=t<6?seg(40,396,ORD.indexOf(CR.V[t]),'#ffd94a','class="lit"'):'<circle cx="500" cy="500" r="40" fill="#ffd94a" class="lit"/>');return`<g stroke="#8b7a60" stroke-width="1.5">${s}</g>`};
const DIN='<path d="M6 94L34 66" stroke="#aeb4b8" stroke-width="3"/><path d="M30 70L58 42" stroke="#5c6266" stroke-width="10" stroke-linecap="round"/><path d="M31 67L56 42" stroke="#c9ced1" stroke-width="3"/><path d="M58 42L74 26" stroke="#222" stroke-width="5"/><path d="M68 32L70 8L92 0L82 18Z" fill="#ffd94a"/><path d="M68 32L92 30L100 8L82 18Z" fill="#d99a12"/>',DART=`<svg class="dart" viewBox="0 0 100 100" aria-hidden="true">${DIN}</svg>`;
const stick=([x,y],i,z)=>`<g transform="translate(${x-.06*z} ${y-.94*z}) scale(${z/100})"><g class="d d${i}">${DIN}</g></g>`;
const MK=['M7 25L23 5','M7 5L23 25'],marks=(n,add=0)=>`<svg viewBox="0 0 30 30" role="img" aria-label="${n}マーク">${range(Math.min(3,n+add),i=>i<2?`<path d="${MK[i]}"${i>=n?' class="pv"':''}/>`:`<path d="M15 0.5C25 0 30 8 29.500 16C29 25 21 30 13 29C4 28 0 20 1 12C2 5 8 1 17 1.500"${i>=n?' class="pv"':''}/>`).join('')}</svg>`;
FD.crMarks=marks;
const BU='<svg viewBox="0 0 60 60" role="img" aria-label="ジョーカー"><circle cx="30" cy="30" r="27" fill="#1d8a55" stroke="#eef0e6" stroke-width="3"/><circle cx="30" cy="30" r="12" fill="#d92c20" stroke="#eef0e6" stroke-width="3"/></svg>';
/* 大きい演出 */
FD.cricketFx=(f,t,sub,win)=>{const z=(x,y,w)=>`${(x-w/2).toFixed(0)} ${(y-w/2).toFixed(0)} ${w} ${w}`,q=f.ts[0],[x,y]=q===6?[500,500]:at(234,ang(q));let s;
  if(f.k==='bed'){const a=ang(q);s=`<svg viewBox="${z(x,y,340)}">${boardArt([q])}${[-.09,0,.09].map((d,i)=>stick(q===6?[486+i*14,506-i*7]:at(234+(i-1)*4,a+d),i,110)).join('')}</svg>`}
  else if(f.k==='hat')s=`<svg viewBox="380 380 240 240">${boardArt([6])}${[[488,508],[512,506],[501,488]].map((p,i)=>stick(p,i,90)).join('')}</svg>`;
  else if(f.k==='horse')s=`<svg viewBox="0 0 1000 1000">${boardArt(f.ts)}${f.ts.map((t,i)=>stick(t===6?[500,500]:at(234,ang(t)),i,240)).join('')}</svg><div class="nag" aria-hidden="true">♞\uFE0E</div>`;
  else s=`<svg viewBox="0 0 1000 1000">${boardArt([q])}${stick([x,y],0,330)}</svg>${win?range(30,i=>`<s style="left:${(i*37)%100}%;background:${['#ffd94a','#c3261c','#1f9a5e','#f6ecd4'][i%4]};animation-delay:${(i*.13%.7).toFixed(2)}s"></s>`).join(''):''}`;
  return`<div class="cfa">${s}</div><strong>${t}</strong>${sub?`<span>${sub}</span>`:''}`};
UI.cricket={cw:80,draw(V,me,s){const E=V.phase==='end',op=1-me,my=V.phase==='play'&&V.turn===me,h=V.hand[me],th=['throw','tally','fx'].includes(V.phase),L=V.phase==='throw'?V.last:null;s.x=(s.x||[]).filter(c=>h.includes(c));
  if(V.phase==='cork'||V.phase==='corked'){const go=V.phase==='cork'&&V.turn===me;return{top:'',seats:seats(V,q=>({on:V.phase==='cork'&&V.turn===q})),fix:1,mid:`<div class="crk"><p class="ph">先手決め</p><div class="set" style="--cw:${Math.min(92*env.big,(env.TW-60)/5).toFixed(1)}px">${V.ck.map((c,i)=>{const q=V.got.indexOf(i);return`<span class="ckc${q>=0?q===me?' me':' op':''}">${card(c,{k:'ck'+i,a:go&&q<0?'cork:'+i:'',cls:go&&q<0?'glow':''})}<small>${q>=0?nm(q):''}</small></span>`}).join('')}</div><p class="ph">大きいほうが先手。ジョーカーがいちばん強い</p></div>`,low:meRow(me,'<span>あなた</span>'),msg:go?'1枚引く':V.phase==='cork'?who(V,V.turn):'',btns:'',hand:''}}
  const pm=Array(7).fill(0);let pts=0;if(my){const m=V.m[me].slice();h.filter(c=>!s.x.includes(c)).forEach(c=>pts+=CR.hit(m,V.m[op],c));m.forEach((x,i)=>pm[i]=x-V.m[me][i])}
  const rh=Math.max(21,Math.min(62,(env.H-(env.W>1000?env.H>880?630:576:env.H<700?448:520))/7)),cell=(p,i)=>{const a=V.m[p][i],f=L&&L.t===i&&L.p===p&&L.live;return`<div class="mk${a>2&&V.m[1-p][i]<3?' own':''}${f?' fl':''}">${marks(a,p===me?pm[i]:0)}${f&&L.call?`<u class="${L.call}">${L.call==='cut'?'CUT':'OPEN'}</u>`:a>2&&V.m[1-p][i]<3&&!f?`<i>+${CR.V[i]}</i>`:''}${f&&L.g?`<em class="crf" style="--dy:${-(i+.9)*rh-24}px">+${L.g}</em>`:''}</div>`};
  const face=(c,i,p)=>{const st=th&&V.turn===p&&i<V.stuck;return card(c,{k:c==null?'co'+i:undefined,cls:(p===me?'':'tiny ')+(c>51?'jb'+CR.k(c)+' ':'')+(st?'stk ':'')+(st&&L&&i===V.stuck-1&&!L.live?'fade':''),f:'deck'})+(st?i===V.stuck-1&&L?DART.replace('"dart"','"dart in"'):DART:'')};
  const cw=Math.min(112*env.big,env.TW/3.9,env.H*(env.H<700||env.W>1000?.128:.15)),two=V.hand[me].length;
  return{top:`${env.W<380?'R':'ROUND '}${V.round}`,seats:seats(V,q=>({on:!E&&V.turn===q,h:`<div class="hc crh">${V.hand[q].map((c,i)=>`<span>${face(c,i,q)}</span>`).join('')}</div>`})),fix:1,
    mid:`<div class="crb" style="--rh:${rh.toFixed(1)}px"><div class="crr ct0"><div class="${V.turn===me&&!E?'on':''}"><small>あなた</small><strong class="${L&&L.g&&L.p===me?'bump':''}">${V.sc[me]}</strong>${pts?`<em>+${pts}</em>`:''}</div><div></div><div class="${V.turn===op&&!E?'on':''}"><small>${nm(op)}</small><strong class="${L&&L.g&&L.p===op?'bump':''}">${V.sc[op]}</strong></div></div>${CR.R.map((r,i)=>`<div class="crr${V.m[0][i]>2&&V.m[1][i]>2?' dead':''}${L&&L.t===i&&L.g?' hitr':''}">${cell(me,i)}<div class="crn"><b>${i<6?r:BU}</b><small>${CR.V[i]}<span>点</span></small></div>${cell(op,i)}</div>`).join('')}${V.phase==='tally'&&V.gain?`<div class="crt"><small>${nm(V.turn)}</small><b>+${V.gain}</b><small>点</small></div>`:''}</div>`,
    low:meRow(me,`<span>あなた</span>${my&&V.sw?`<span class="hn">いらない札は交換できる　あと${V.sw}回</span>`:V.bank[me]?'<span class="hn">次は交換3回</span>':''}`),
    msg:my?s.x.length?'':CR.bed(h)?'3枚そろい！':!V.k?'先手の1回目は2枚、交換なし':V.sw?'':'投げよう':E||th?'':who(V,V.turn),
    btns:my?(V.sw?btn('sw',s.x.length?`${s.x.length}枚交換`:'交換','',!s.x.length):'')+btn('go','投げる'+(V.k&&!V.used?'<small>次は交換3回</small>':''),'pri',!!s.x.length):'',
    hand:`<div class="hand n9h crm" style="--cw:${cw.toFixed(1)}px">${h.map((c,i)=>`<span class="n9">${my&&V.sw?card(c,{a:'c:'+c,cls:s.x.includes(c)?'ex':'',f:'deck'}):face(c,i,me)}${c>51?`<small class="b${CR.k(c)}">${CR.k(c)>1?'ダブルブル':'ブル'}</small>`:''}</span>`).join('')}${two?'':range(3,()=>'<span class="n9"><span class="c slot"></span></span>').join('')}</div>`}},
  on(V,me,s,a,v){if(a==='cork')return{t:'cork',i:+v};if(a==='c'){v=+v;const i=s.x.indexOf(v);i<0?s.x.push(v):s.x.splice(i,1);return}if(a==='sw')return{t:'swap',c:s.x};if(a==='go')return{t:'go'}},
  tip(V,me,s,a){if(a.t==='cork')return['どれでも同じ','cork:'+a.i];if(a.t==='swap'){s.x=a.c.slice();return[a.c.length+'枚交換','sw']}s.x=[];return['このまま投げる','go']},
  sum(V,me){return{t:'',h:''}}};

/* ---- ドボン ---- */
UI.dobon={cw:92,why(V){return V.pen?'重ねられるのは2だけです':`${FD.SU[V.su]}か${FD.RN[rank(V.top)]}、または8なら出せます`},
  draw(V,me,s){const h=V.hand[me],my=V.phase==='play'&&V.turn===me,ok=my?h.filter(c=>FD.dob.ok(V,c)):[],pk=my&&s.c!=null&&rank(s.c)===8,t=FD.dob.sum(h),ch=V.phase==='chance'&&V.ans&&V.ans[me]===null,E=V.phase==='end',B=V.phase==='boom'&&V.win;
  return{top:`${V.round}回目`,seats:seats(V,q=>({on:V.turn===q&&V.phase==='play',dim:V.out[q],t:V.out[q]?'抜けた':`${num(ruleS(V,q),'枚')}`,h:(V.out[q]?'':`<i class="cnt">${V.chip[q]}</i>`)+(Array.isArray(V.hand[q])&&V.hand[q].length?`<div class="hc">${V.hand[q].map(c=>card(c,{cls:V.n>4?'mini':'tiny'})).join('')}</div>`:'')})),
    mid:`<div class="pgw"><button type="button" class="deck${my&&!ok.length&&V.dr===null?' glow':''}" data-z="deck" ${my&&V.dr===null?'data-a="draw"':'disabled'} aria-label="山札から引く">${V.deck?card(null,{k:'dk'}):slot}<small>${V.deck}</small></button><div class="pgp">${V.pile.map((c,i,a)=>card(c,{f:'last',cls:i<a.length-1?'od':B||ch?'hot':''})).join('')}</div></div>
      ${pk?`<p class="ph">どのマークにする？</p><div class="sus" role="group" aria-label="マーク">${range(4,x=>`<button type="button" data-a="su:${x}">${SC(x)}</button>`).join('')}</div>`:`<div class="chips">${suit(V.top)!==V.su?`<span class="chip done">いま ${SC(V.su)}</span>`:''}${V.pen?`<span class="chip red">＋${V.pen}枚</span>`:''}${V.dir<0?'<span class="chip">逆回り</span>':''}</div>`}`,
    low:meRow(me,`${money(V)}${h.length?`<span class="dbs${t<14?' on':''}">合計 <b>${t}</b>${t<14?`<small>${FD.RN[t]}でドボン</small>`:''}</span>`:''}`),
    msg:ch?`${FD.RN[rank(V.top)]}が出た。合計が同じ！`:my?pk?'':s.c!=null?'これで出せる':V.pen?ok.length?`2を重ねるか、${V.pen}枚引く`:`2がない。${V.pen}枚引く`:V.dr!==null?`${cn(V.dr)}を引いた。出せる`:ok.length?'光っている札が出せる':'出せる札がない。1枚引く':V.phase==='play'?who(V,V.turn):V.phase==='chance'?'…':'',
    btns:ch?btn('no','見のがす')+btn('dob','ドボン！','pri dbn'):my&&!pk?(V.dr===null?btn('draw',V.pen?`${V.pen}枚引く`:'引く',ok.length?'':'pri'):btn('pass','パス'))+(ok.length?btn('go','出す','pri',s.c==null):''):'',
    hand:hand(h,c=>card(c,{a:my?(ok.includes(c)?'c:':'no:')+c:'',f:'deck',cls:my?ok.includes(c)?s.c===c?'up':'can':'fade':''}))}},
  on(V,me,s,a,v){if(a==='dob')return{t:'dobon',d:true};if(a==='no')return{t:'dobon',d:false};v=+v;if(a==='c'){if(rank(v)!==8&&(env.quick||s.c===v))return{t:'play',c:v};s.c=s.c===v?null:v;return}if(a==='go')return{t:'play',c:s.c};if(a==='su')return{t:'play',c:s.c,su:v};if(a==='draw')return{t:'draw'};if(a==='pass')return{t:'pass'}},
  tip(V,me,s,a){if(a.t==='dobon')return['ドボン！','dob'];if(a.t==='play'){s.c=a.c;return[cn(a.c)+(a.su!=null?`で${FD.SU[a.su]}にする`:''),a.su!=null?'su:'+a.su:'go']}return[a.t==='draw'?'引く':'パス',a.t]},
  sum(V,me){const x=cashSum(V,me),w=V.sum.w,J=a=>a.map(nm).join('と');x.t=!w?'流れ':w.k==='up'?`${nm(w.W[0])}のあがり`:w.k==='re'?`${nm(w.W[0])}のドボン返し！`:`${J(w.W)}のドボン！`;if(w&&w.k!=='up')x.sub=`${J(w.L)}が${w.x}ずつ払う`.replace(/(.*)が(\d+)ずつ/,w.L.length*w.W.length>1?'$1が$2ずつ':'$1が$2');else if(w)x.sub='ほかの人は、残りの枚数だけ払う';return x}};

/* ---- インディアンポーカー ---- */
UI.indian={cw:80,draw(V,me,s){const E=V.phase==='end',op=E||V.phase==='show',my=V.phase==='bet'&&V.turn===me,need=V.cur-V.bet[me],cap=Math.min(...range(V.n).filter(q=>!V.fold[q]).map(q=>V.chip[q]+V.bet[q])),u=V.o.an,canR=my&&V.rz<4&&cap>V.cur,pot=sum(V.bet)+V.pf,O=range(V.n-1,i=>(me+1+i)%V.n);
  const col=O.length<4&&env.W>1000?O.length:Math.min(3,O.length),row=Math.ceil(O.length/col),PT=`<div class="pot" data-z="pot">${chs(pot,1)}<span>場 ${num(pot)}</span></div>`,cw=Math.max(34,Math.min((Math.min(env.TW,820)-24)/col*.62,(env.H-(env.W>1000?430:env.H<700?388:420)+(row>1?30:0)-row*62)/row/1.42,132*env.big));
  const P=q=>{const c=V.hand[q],w=E&&V.sum.w===q;return`<div class="idp${V.turn===q&&V.phase==='bet'?' on':''}${V.fold[q]&&!w?' dim':''}" data-z="s${q}">${c==null?slot:card(c<0?null:c,{k:'id'+q,cls:w?'hot':''})}<b>${nm(q)}</b><span>${V.out[q]&&c==null?'抜けた':`${num(V.chip[q])}${V.bet[q]?`<i>${chs(V.bet[q],1)}${V.bet[q]}</i>`:''}`}</span><em>${w?`＋${V.sum.pot}`:FD.esc(V.say[q])}</em></div>`},c=V.hand[me];
  return{top:`${V.round}回目`,seats:'',fix:1,mid:`<div class="idn"><div class="idg" style="--col:${col};--cw:${cw.toFixed(1)}px">${O.map(P).join('')}${row>1?PT:''}</div>${row>1?'':PT}</div>`,
    low:meRow(me,`${money(V)}<span>${V.bet[me]?`${chs(V.bet[me],1)}${V.bet[me]}`:''}${V.say[me]?` ${FD.esc(V.say[me])}`:''}</span>${E&&V.sum.w===me?`<span class="hn">＋${V.sum.pot}</span>`:''}`),
    msg:my?need>0?`続けるには、あと${Math.min(need,V.chip[me])}`:'まだ誰も上げていない':V.phase==='bet'?V.fold[me]?'降りています':who(V,V.turn):'',
    btns:my?btn('fold','降りる','',need<=0&&false)+btn('call',need>0?`コール<small>${Math.min(need,V.chip[me])}出す</small>`:'チェック<small>出さない</small>','pri')+(canR?[2,6].filter((x,i)=>!i||V.cur+x*u<=cap).map(x=>Math.min(cap,V.cur+x*u)).map(t=>btn('r:'+t,`＋${t-V.cur}<small>上げる</small>`)).join(''):''):'',
    hand:`<div class="hand n9h idm" style="--cw:${Math.min(96*env.big,env.H*.13).toFixed(1)}px">${c==null?slot:`<span class="n9">${card(c<0?null:c,{k:'id'+me,cls:E&&V.sum.w===me?'hot':V.fold[me]&&!op?'fade':''})}${c<0?'<u>？</u>':''}</span>`}</div>`}},
  on(V,me,s,a,v){if(a==='fold'||a==='call')return{t:a};if(a==='r')return{t:'raise',to:+v}},
  tip(V,me,s,a){return a.t==='fold'?['降りる','fold']:a.t==='call'?[V.cur>V.bet[me]?'コール':'チェック','call']:['上げる','r:'+Math.min(...[2,6].map(x=>V.cur+x*V.o.an).concat(a.to))]},
  sum(V,me){const S=V.sum,x=cashSum(V,me);x.t=`${nm(S.w)}の勝ち`;x.sub=S.alone?'ほかの人は全員降りた':`${cn(V.hand[S.w])}がいちばん強い`;return x}};

/* ---- うすのろ ---- */
const UL='うすのろ',let4=n=>`<i class="usl" aria-label="${n?UL.slice(0,n):'0文字'}">${range(4,i=>`<b class="${i<n?'on':''}">${UL[i]}</b>`).join('')}</i>`;
UI.usu={cw:80,draw(V,me,s){const E=V.phase==='end',h=V.hand[me],my=V.phase==='swap'&&V.sel[me]===null,tk=V.tk.includes(me),race=V.phase==='race',on=race&&!tk&&(V.tk.length||V.four),cw=Math.min(108*env.big,(Math.min(env.TW,700)-62)/4,env.H*.17),n=V.n-1;s.c=h.includes(s.c)?s.c:null;
  return{top:'',seats:seats(V,q=>({on:V.phase==='swap'&&V.sel[q]===null,t:V.tk.includes(q)?'<u>コイン取った</u>':'',h:let4(V.let[q])+(Array.isArray(V.hand[q])?`<div class="hc">${V.hand[q].map(c=>card(c,{cls:'tiny'})).join('')}</div>`:'')})),
    mid:`<div class="usu"><button type="button" class="ucs${race&&V.tk.length&&!tk?' go':''}" data-z="pot" ${!tk&&!['lost','end'].includes(V.phase)?'data-a="coin"':'disabled'} aria-label="コインを取る">${range(n,i=>`<i class="${i<V.coin?'':'x'}"></i>`).join('')}</button><p class="ph">${V.phase==='lost'||E?`${nm(V.lose)}に「${UL[V.let[V.lose]-1]||''}」がついた`:race&&V.tk.length?tk?'取れた！':'早い者勝ち！':`コインは${n}枚。1人だけ取れない`}</p></div>`,
    low:meRow(me,`<span>あなた</span>${let4(V.let[me])}${tk?'<span class="hn">コイン取った</span>':''}`),
    msg:V.four&&!tk?'4枚そろった！ コインを取る':my?`${nm((me+1)%V.n)}に渡す札をタップ`:'',
    btns:['lost','end'].includes(V.phase)||tk?'':btn('coin','コインを取る',on?'pri dbn':''),
    hand:`<div class="hand n9h ush" style="--cw:${cw.toFixed(1)}px">${h.map(c=>card(c,{a:my?'c:'+c:'',f:'s'+(me-1+V.n)%V.n,cls:(s.c===c||V.sel[me]===c?'up ':'')+(V.sel[me]!==null&&V.phase==='swap'&&V.sel[me]!==c?'fade':'')})).join('')}</div>`}},
  on(V,me,s,a,v){if(a==='coin')return{t:'coin'};if(a==='c')return{t:'pass',c:+v}},sum(){return{t:'',h:''}}};

/* ---- ジャーマンホイスト ---- */
const TR=FD.trk;
UI.gwhist={cw:78,why:V=>V.trick.length?`${FD.SU[suit(V.trick[0].c)]}を持っているので、${FD.SU[suit(V.trick[0].c)]}を出します`:'',draw(V,me,s){const E=V.phase==='end',op=1-me,my=V.phase==='play'&&V.turn===me,L=my?TR.legal(V,me):null,h=V.hand[me],one=V.half===1,T=q=>{const x=V.trick.find(x=>x.s===q);return x?card(x.c,{f:'s'+q,cls:V.phase==='trick'&&V.win===q?'hot':''}):slot};
  return{top:V.o.len>1?`${V.round}／${V.o.len}回`:'',seats:seats(V,q=>({on:V.phase==='play'&&V.turn===q,t:`${one?'':num(V.got[q],'組')+'・'}${num(ruleS(V,q),'枚')}`})),
    mid:`<div class="chips"><span class="chip done">切り札 ${SC(V.su)}</span><span class="chip">${one?'前半：手札づくり':'後半：取った数で勝負'}</span></div><div class="gwb">${one?`<div class="gwd"><div class="deck" data-z="deck">${card(null,{k:'dk'})}<small>${V.deck}</small></div><div class="gwp">${V.fc!=null?card(V.fc,{f:'deck'}):slot}<small>もらえる札</small></div></div>`:''}<div class="gwt"><div>${T(op)}<small>${nm(op)}</small></div><div>${T(me)}<small>あなた</small></div></div></div>`,
    low:meRow(me,`<span>あなた</span>${one?'':`<span>${num(V.got[me],'組')}</span><span class="hn">${V.got[me]>6?'勝ち！':`あと${7-V.got[me]}組`}</span>`}`),
    msg:V.phase==='half'?'山札がなくなった。ここから13組の勝負':V.phase==='trick'?one?V.win===me?'表の札をもらった':`${nm(op)}が表の札。あなたは裏の札`:nm(V.win)+'が取った':my?V.trick.length?h.some(c=>suit(c)===suit(V.trick[0].c))?`${FD.SU[suit(V.trick[0].c)]}を出す`:'何を出してもいい':one&&V.nw!=null?`${cn(V.nw)}が入った`:'好きな札から始める':E?'':who(V,V.turn),
    btns:my?btn('go','出す','pri',s.c==null):'',hand:hand(h,c=>card(c,{a:L?(L.includes(c)?'c:':'no:')+c:'',f:c===V.nw?'deck':'',cls:(s.c===c?'up ':'')+(c===V.nw?'nw ':'')+(L&&!L.includes(c)?'fade':'')}))}},
  on(V,me,s,a,v){if(a==='c'){v=+v;if(s.c===v||env.quick)return{t:'play',c:v};s.c=v;return}if(a==='go')return{t:'play',c:s.c}},
  sum(V,me){const S=V.sum;return{t:S.w===me?'あなたの勝ち':nm(S.w)+'の勝ち',sub:`${S.g[me]} − ${S.g[1-me]}`,h:table(V,['','取った組','勝った回'],[me,1-me].map(q=>({me:q===me,c:[nm(q),S.g[q]+'組',V.tot[q]+'回']})))}}};
})();
