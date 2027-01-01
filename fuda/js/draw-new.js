/* たこ焼き・99・競馬・ゴルフ・ホイスト・オー・ヘル・ぶたのしっぽの画面 */
(function(){
'use strict';
const FD=globalThis.FD,{suit,rank,range,sum,card,btn,env,UI}=FD,{hand,seats,num,who,table,sg,ruleS,money,chipRow,chs,auto,cashSum,SC,nm}=FD.uh;
const cn=FD.cname,meRow=(me,h)=>`<div class="me-row" data-z="s${me}">${h}</div>`,rd=V=>`${V.round}／${V.o.len}回`,tx=c=>`<span class="tx u${suit(c)}">${suit(c)===4?'★':FD.RN[rank(c)]}<i>${suit(c)===4?'':FD.SU[suit(c)]}</i></span>`;
const slot='<span class="c slot"></span>',LB=['A','2','3','4','5','6','7','8','9','10'];
const best=(V,me,lab,ex,sub)=>{const d=V.sum.d||V.sum.k;return table(V,['',lab,'合計'],range(V.n).sort((a,b)=>V.tot[a]-V.tot[b]).map(q=>({me:q===me,c:[nm(q),ex?ex(q):d[q],V.tot[q]]})))};

/* ---- たこ焼き ---- */
UI.tako={cw:70,draw(V,me){const E=V.phase==='end',my=V.turn===me&&!E,jk=my&&V.phase==='joker',t=V.turn,g=V.bd[me],up=V.u[me],c=V.cur,ko=V.o.len<0;
  const cw=Math.min((Math.min(env.TW,760)-46)/5,(env.H-(env.W>1000?500:env.H<700?462:450))/3.25,104*env.big);
  const mini=q=>`<div class="tkm">${range(V.u[q].length,i=>`<i class="${V.u[q][i]?'on':''}${t===q&&V.at===i&&V.run?' at':''}">${LB[i]}</i>`).join('')}</div>`;
  return{top:ko?`${V.round}回目`:V.o.len>1?rd(V):'',seats:seats(V,q=>({on:t===q&&!E,t:num(V.u[q].filter(x=>x).length,'／'+V.u[q].length),h:mini(q)})),fix:1,
    mid:`<div class="tako" style="--cw:${cw.toFixed(1)}px"><div class="tkt"><button type="button" class="deck${my&&V.phase==='draw'?' glow':''}" data-z="deck" ${my&&V.phase==='draw'?'data-a="draw"':'disabled'} aria-label="山札から引く">${card(null,{k:'dk'})}<small>${V.deck}</small></button><div class="tkc">${c!=null?card(c,{f:V.run?t===me?'tp'+V.at:'s'+t:'deck',cls:(V.phase==='miss'?'fade':'hot')+(V.run?' tkf':'')}):slot}</div><p>${c!=null?`<b>${nm(t)}</b>${V.phase==='miss'?rank(c)>V.u[t].length?`${cn(c)}は返せない`:`${LB[rank(c)-1]}は、もう返してある`:V.phase==='joker'?c>=52?'ジョーカー！':'Jは、好きな場所へ':`${LB[rank(c)-1]}の場所へ`}`:E?'':my?'山札を1枚引く':nm(t)+'の番'}</p></div>
      <div class="tkg" data-z="tg"${g.length<5?` style="grid-template-columns:repeat(${g.length},var(--cw))"`:''}>${range(g.length,i=>`<span data-z="tp${i}" class="tkp${jk&&!up[i]?' can':''}${t===me&&V.at===i&&V.run?' at':''}"><small>${LB[i]}</small>${up[i]||E?card(g[i],{f:'deck',cls:up[i]?'':'dimc'}):card(null,{k:'tk'+i,a:jk?'put:'+i:'',cls:jk?'glow':''})}</span>`).join('')}</div></div>`,
    low:meRow(me,`<span>あなた</span><span>${num(up.filter(x=>x).length,'／'+up.length)}</span>${V.run>1&&t===me?`<span class="hn">${V.run}連続</span>`:''}`),
    msg:jk?'裏の札を1枚選んで、返せる':my?V.phase==='draw'?'':'':E?'':who(V,t),btns:my&&V.phase==='draw'?btn('draw','引く','pri'):'',hand:''}},
  on(V,me,s,a,v){if(a==='draw')return{t:'draw'};if(a==='put')return{t:'put',i:+v}},
  tip(V,me,s,a){return a.t==='draw'?['山札を引く','draw']:[`${LB[a.i]}の場所を返す`,'put:'+a.i]},
  sum(V,me){const w=V.sum.w,M=V.sum.m;if(M)return{t:w<0?'引き分け':w===me?'あなたの勝ち':nm(w)+'の勝ち',sub:w<0?'誰の場所も減りません':M[w]?`${w===me?'あなた':nm(w)}の場所が、1つ減って${M[w]}か所に`:`${w===me?'あなた':nm(w)}の場所が、全部なくなった`,h:table(V,['','返した数','残りの場所'],range(V.n).sort((a,b)=>M[a]-M[b]).map(q=>({me:q===me,c:[nm(q),V.sum.k[q]+'枚',M[q]+'か所']})))};
    return{t:w<0?'引き分け':w===me?'あなたの勝ち':nm(w)+'の勝ち',h:table(V,['','返した数','合計'],range(V.n).sort((a,b)=>V.tot[b]-V.tot[a]).map(q=>({me:q===me,c:[nm(q),V.sum.k[q]+'枚',V.tot[q]]})))}}};

/* ---- 99 ---- */
const NN=FD.nn,lab=m=>m.top?'99に':m.x>0?'＋'+m.x:m.x<0?'−'+-m.x:'±0';
UI.n99={cw:88,why(){return'その札を出すと、99を超えてしまいます'},draw(V,me,s){const my=V.phase==='play'&&V.turn===me,bu=V.phase==='bust',H=bu?V.hand[V.turn]:null,h=V.hand[me]||[],out=!V.life[me],p=V.t/99;s.c=h.includes(s.c)?s.c:null;const L=s.c!=null?NN.ok(V,s.c):[];
  const lf=q=>`<i class="lf" aria-label="ライフ${V.life[q]}">${range(V.o.life,i=>`<b class="${i<V.life[q]?'on':''}"></b>`).join('')}</i>`;
  const cw=Math.min(104*env.big,env.TW/3.9,env.H*.15);
  return{top:'',seats:seats(V,q=>({on:V.turn===q&&!['end'].includes(V.phase),dim:!V.life[q],t:V.life[q]?'':'脱落',h:lf(q)})),
    mid:`<div class="n99"><div class="nng${V.t>=90?' hot':''}" style="--p:${(p*100).toFixed(1)}"><strong>${V.t}</strong><small>／99</small></div><div class="pile" data-z="deck">${V.pile.length?V.pile.map((c,i)=>`<div class="set${i<V.pile.length-1?' old':''}">${card(c,{f:'last'})}</div>`).join(''):slot}</div><p class="ph">${bu?`${nm(V.turn)}は、もう出せない`:V.last||(V.pile.length?'':'0から始まる')}</p>${H&&V.turn!==me?`<div class="set">${H.map(c=>card(c,{cls:'mini',f:'s'+V.turn})).join('')}</div>`:''}</div>`,
    low:meRow(me,`<span>あなた</span>${out?'<span>脱落</span>':lf(me)}`),
    msg:out?'観戦中':my?s.c!=null&&L.length>1?'いくつにする？':'出す札を選ぶ':bu?'':V.phase==='play'?who(V,V.turn):'',
    btns:my&&s.c!=null?L.length>1?L.map(m=>btn('v:'+m.v,lab(m),'pri')).join(''):btn('go','出す','pri',!L.length):'',
    hand:out?'':`<div class="hand n9h" style="--cw:${cw.toFixed(1)}px">${h.map(c=>{const ok=NN.ok(V,c).length;return`<span class="n9">${card(c,{a:my?(ok?'c:':'no:')+c:'',f:'deck',cls:(s.c===c?'up ':'')+(my&&!ok?'fade':'')})}<small class="${my&&!ok?'x':''}">${NN.v(c,V.o).map(lab).join(' か ')}</small></span>`}).join('')}</div>`}},
  on(V,me,s,a,v){if(a==='c'){v=+v;const L=NN.ok(V,v);if(s.c===v&&L.length===1)return{t:'play',c:v};if(env.quick&&L.length===1)return{t:'play',c:v};s.c=s.c===v?null:v;return}if(a==='go')return{t:'play',c:s.c};if(a==='v')return{t:'play',c:s.c,v:+v}},
  tip(V,me,s,a){s.c=a.c;return[cn(a.c)+(a.v?`を＋${a.v}で`:''),a.v&&NN.ok(V,a.c).length>1?'v:'+a.v:'go']}};

/* ---- 競馬 ---- */
const KB=FD.keiba,od=x=>x>=100?Math.floor(x):x.toFixed(1),tkt=b=>b.p.map(x=>SC(x)).join(b.k===3?'<i>→</i>':b.k===2?'<i>−</i>':'');
UI.keiba={cw:60,draw(V,me,s){const bet=V.phase==='bet'&&!V.bets[me]&&!V.out[me],E=V.phase==='end';s.k=s.k||1;s.p=s.p||[];s.b=s.b||[];const t=sum(s.b.map(b=>b.x)),left=V.chip[me]-t,full=s.p.length===s.k,B=V.bets[me]||(bet?s.b:[]),cur=full?V.odds[s.k][KB.kk({k:s.k,p:s.p})]:0;
  const tk=B.length?`<div class="kbt">${B.map((b,i)=>`<span class="${E?b.w?'win':'lose':''}"><em>${KB.KN[b.k]}</em>${tkt(b)}${chs(b.x,1)}<b>${b.x}</b><small>${od(V.odds[b.k][KB.kk(b)])}倍</small>${E&&b.w?`<u>＋${b.w}</u>`:''}</span>`).join('')}</div>`:'';
  let mid;
  if(V.phase==='bet')mid=`<div class="kb"><div class="kbg"><p>抜いてある札<small>同じマークが多いほど、その馬は進みにくい</small></p><div class="set">${V.gone.map(c=>card(c,{cls:'mini'})).join('')}</div></div>${bet?`<div class="seg kbk" role="group" aria-label="買い方">${[1,2,3].map(k=>`<button type="button" class="${s.k===k?'on':''}" data-a="kd:${k}" aria-pressed="${s.k===k}">${KB.KN[k]}</button>`).join('')}</div><p class="ph kbh">${['','1着の馬を当てる','1着と2着を当てる。順番は問わない','1着・2着・3着を、順番どおりに当てる'][s.k]}</p>`:''}
    <div class="kbs">${range(4,i=>{const n=s.p.indexOf(i);return`<button type="button" class="kbn${n>=0?' on':''}" ${bet?`data-a="h:${i}"`:'disabled'} aria-pressed="${n>=0}">${card(i*13,{k:'h'+i})}<b>${od(V.odds[1][i])}<small>倍</small></b>${n>=0&&s.k>1?`<u>${s.k===3?n+1+'着':'✓'}</u>`:''}</button>`}).join('')}</div>${bet?`<p class="ph kbo">${full?`${KB.KN[s.k]} ${tkt({k:s.k,p:s.p})}　当たると <strong>${od(cur)}</strong>倍`:s.k===1?'馬を選ぶ':`あと${s.k-s.p.length}頭選ぶ`}</p>`:''}${tk}</div>`;
  else{const W=Math.min(env.TW-16,820),st=W/(KB.GOAL+1.15),cw=Math.min(st*.92,(env.H-(env.H<700?400:440)-Math.max(0,Math.min(B.length,5)-1)*34)/6.6,84),G=KB.GOAL;
    mid=`<div class="kr" style="--st:${st.toFixed(1)}px;--cw:${cw.toFixed(1)}px;--g:${G}"><div class="krt">${range(G-1,i=>`<span style="--x:${i+1}">${card(V.tr[i],{k:V.tr[i]==null?'tr'+i:undefined,cls:i===V.op&&V.phase==='back'?'hot':i<V.op?'fade':''})}</span>`).join('')}<span class="gl" style="--x:${G}">ゴール</span></div>${range(4,i=>{const f=V.fin.indexOf(i);return`<div class="kl${V.now!=null&&suit(V.now)===i&&V.phase==='run'?' on':''}${V.bk===i?' bk':''}"><span class="hs" style="--x:${V.pos[i]}">${card(i*13,{k:'h'+i})}${f>=0?`<u>${f+1}着</u>`:''}</span></div>`}).join('')}
      <div class="krn"><div data-z="deck">${card(null,{k:'dk'})}</div>${V.now!=null?card(V.now,{f:'deck'}):slot}<p>${V.phase==='back'?V.bk>=0?`関門の札は${SC(V.bk)}。1つ下がる`:'関門の札。動く馬はなし':V.now!=null&&V.phase==='run'?`${SC(suit(V.now))}が1つ進む`:V.phase==='goal'||E?`1着 ${SC(V.fin[0])}`:'スタート！'}</p></div>${tk}</div>`}
  return{top:`${V.round}回目`,seats:seats(V,q=>({on:V.phase==='bet'&&!V.bets[q]&&!V.out[q],dim:V.out[q],t:num(V.chip[q]),h:V.bets[q]&&V.bets[q].length?`<i class="cnt">${V.bets[q].slice(0,2).map(b=>`${KB.KN[b.k]}${b.p.map(x=>FD.SU[x]).join('')} ${b.x}`).join('<br>')}${V.bets[q].length>2?`<br>ほか${V.bets[q].length-2}`:''}</i>`:''})),fix:1,mid,
    low:meRow(me,money(V)+(bet?chipRow(left,0):'')),msg:bet?t?`合わせて${t}賭ける`:full?'下のチップで賭ける':'':V.phase==='bet'?'ほかの人を待っています':'',
    btns:bet?btn('clr','取り消す','',!t&&!s.p.length)+btn('go','スタート','pri',!t):'',hand:''}},
  on(V,me,s,a,v){if(a==='kd'){s.k=+v;s.p=[];return}if(a==='h'){v=+v;const i=s.p.indexOf(v);if(i>=0)s.p.splice(i,1);else if(s.p.length>=s.k)s.p=[v];else s.p.push(v);return}
    if(a==='unit'){if(s.p.length!==s.k){FD.app.ui.toast(s.k===1?'先に馬を選んでください':`先に${s.k}頭選んでください`);return}const left=V.chip[me]-sum(s.b.map(b=>b.x)),x=Math.min(+v,left);if(x<1)return;const n={k:s.k,p:s.p.slice()},o=s.b.find(b=>b.k===n.k&&KB.kk(b)===KB.kk(n));if(o)o.x+=x;else if(s.b.length<8)s.b.push(Object.assign(n,{x}));return}
    if(a==='clr'){s.b=[];s.p=[];return}if(a==='go')return{t:'bet',b:s.b}},
  sum(V,me){const x=cashSum(V,me);x.sub=V.sum.f.map((h,i)=>`${i+1}着 ${SC(h)}`).join('　');return x}};

/* ---- オール ---- */
const OR=FD.oru,rn=r=>FD.RN[r];
UI.ooru={cw:80,draw(V,me,s){const E=V.phase==='end',my=V.phase==='play'&&V.turn===me,sh=V.phase==='show',f=V.turn,mine=V.hand[me]||[],b=mine.length&&mine[0]!=null?OR.btw(mine):null,ok=b&&OR.ok(mine,V.o),m=b?OR.mul(mine,V.o):1,mx=Math.min(V.pot,V.chip[me]);s.b=Math.min(s.b||0,mx);
  const wt=b=>b?b.pair?`もう1枚 ${rn(b.lo)}`:b.k>1?`${rn(b.lo+1)}〜${rn(b.hi-1)}`:b.k===1?rn(b.lo+1):'間なし':'',w=wt(b),cw=Math.min(104*env.big,(Math.min(env.TW,760)-64)/3.3,env.H*(env.H<700?.12:.15)),fh=sh?V.hand[f]||[]:[],fb=fh.length&&fh[0]!=null?OR.btw(fh):null;
  /* まん中は、いま勝負している人の札だけ。自分の札は、いつも下に出しておく */
  return{top:`${V.round}／${V.o.len}回`,seats:seats(V,q=>({on:!E&&V.turn===q,dim:V.out[q]&&!V.hand[q].length,t:num(V.chip[q]),h:V.hand[q].length?`<div class="hc">${V.hand[q].map((c,i)=>card(c,{k:c==null?`x${q}_${i}`:undefined,cls:'tiny'})).join('')}</div><i class="cnt">${sh&&V.turn===q?`${chs(V.x,1)}${V.x}`:V.did[q]}</i>`:''})),
    mid:`<div class="oru"><div class="pot" data-z="pot">${chs(V.pot)}<span>場 ${num(V.pot)}</span></div><div class="orc">${sh?`<p class="ph">${f===me?'あなた':nm(f)}の勝負　${num(V.x)}${V.al?'（オール）':''}</p><div class="orr" style="--cw:${cw.toFixed(1)}px" data-z="deck">${card(fh[0],{k:'oc0'})}<div class="orm">${V.dr!=null?card(V.dr,{f:'deck',cls:V.hitn?'glow':'bad'}):`<span class="c slot"></span><b>${wt(fb)||'？'}</b>`}</div>${card(fh[1],{k:'oc1'})}</div><p class="ph orw">${V.dr!=null?V.hitn?`当たり！ ＋${V.w}`:`はずれ −${V.x}`:'　'}</p>`:`<p class="ph orq">${E?'':my?'あなたの番':mine.length?who(V,V.turn):'観戦中'}</p>`}</div></div>`,
    low:meRow(me,`${money(V)}${my&&ok&&mx?`<div class="chipsel">${[1,5,10,50,100].filter(x=>x===1||x<=mx).map(x=>`<button type="button" class="ck k${x}" data-a="unit:${x}">${x}</button>`).join('')}</div>`:V.did[me]?`<span class="hn">${V.did[me]}</span>`:''}`),
    msg:my?!ok?'間の数字がないので、降りるしかない':s.b?`${s.b}賭ける`:mx?`賭ける？ 降りる？（${mx}まで）`:'チップがないので賭けられない':'',
    btns:my?btn('fold','降りる')+(ok&&mx?(s.b?btn('clr','取り消す'):'')+btn('max',V.pot<=V.chip[me]?`オール<small>${V.pot}</small>`:`全部<small>${mx}</small>`)+btn('go','勝負','pri',!s.b):''):'',
    hand:mine.length&&mine[0]!=null?`<div class="orh" style="--cw:${Math.min(cw,env.H<700?62:84).toFixed(1)}px">${card(mine[0])}<div class="orn">${!ok?'<b>間なし</b>':`<b>${w}</b><small>を引けば勝ち${m>1?`・<strong>${m}倍</strong>`:''}</small>`}</div>${card(mine[1])}</div>`:''}},
  on(V,me,s,a,v){const mx=Math.min(V.pot,V.chip[me]);if(a==='unit'){s.b=Math.min(mx,(s.b||0)+ +v);return}if(a==='max'){s.b=mx;return}if(a==='clr'){s.b=0;return}if(a==='fold')return{t:'fold'};if(a==='go')return{t:'bet',x:s.b}},
  tip(V,me,s,a){if(a.t==='fold')return['降りる','fold'];s.b=a.x;return[`${a.x}で勝負`,'go']},
  sum(V,me){const x=cashSum(V,me);if(V.sum.fin&&V.spl)x.sub=`場に残った分は、${V.spl}ずつ分けました`;else if(V.pot)x.sub=`場に${V.pot}残っています`;return x}};

/* ---- ゴルフ ---- */
const GF=FD.golf;
UI.golf={cw:70,draw(V,me){const E=V.phase==='end',my=V.turn===me&&!E,dr=my&&V.phase==='draw',pu=my&&V.phase==='put',g=V.bd[me],u=V.u[me];
  const cw=Math.min(112*env.big,(Math.min(env.TW,720)-60)/4.6,(env.H-(env.W>1000?420:env.H<700?370:420))/3.05),cell=(c,at)=>c==null?`<span class="tx e bk"></span>`:tx(c).replace('class="tx','class="tx'+(at?' at':''));
  return{top:`${V.round}／${V.o.len}ホール`,seats:seats(V,q=>({on:V.turn===q&&!E,t:num(V.tot[q],'点'),h:`<div class="gfm">${range(6,i=>cell(V.bd[q][i],V.at&&V.at[0]===q&&V.at[1]===i)).join('')}</div>${V.last===q&&!E?'<i class="cnt">オープン済み</i>':''}`})),fix:1,
    mid:`<div class="golf" style="--cw:${cw.toFixed(1)}px"><div class="gfd"><button type="button" class="deck${dr?' glow':''}" data-z="deck" ${dr?'data-a="deck"':'disabled'} aria-label="山札から引く">${card(null,{k:'dk'})}<small>山札 ${V.deck}</small></button><button type="button" class="deck${dr?' glow':''}" data-z="dis" ${dr?'data-a="dis"':'disabled'} aria-label="捨て札を取る">${V.dis.length?card(V.dis[V.dis.length-1],{f:V.at?'s'+V.at[0]:'last'}):slot}<small>捨て札</small></button></div>
      <div class="gfg" data-z="tg">${range(6,i=>`${g[i]!=null?card(g[i],{a:pu?'i:'+i:'',f:V.fr||'deck',cls:(pu?'glow ':'')+(E&&!V.sum.was[me][i]?'dimc ':'')+(V.at&&V.at[0]===me&&V.at[1]===i?'hot':'')}):card(null,{k:'gf'+i,a:pu?'i:'+i:'',cls:pu?'glow':''})}`).join('')}</div>
      <div class="gfc">${V.cur!=null?`<small>${V.cur<0?nm(V.turn)+'が引いた札':my?'この札を':nm(V.turn)+'が取った札'}</small>${V.cur<0?card(null,{k:'cu'}):card(V.cur,{f:V.fr})}`:''}</div></div>`,
    low:meRow(me,`<span>あなた</span><span>見えている分 ${num(GF.e(g.map(c=>c==null?0:c),u),'点')}</span><span class="hn">合計 ${V.tot[me]}点</span>`),
    msg:dr?V.last>=0?'最後の1手。どちらから取る？':'どちらから取る？':pu?`${cn(V.cur)}を、どこと入れ替える？`:E?'':who(V,V.turn),
    btns:dr?btn('deck','山札','pri')+btn('dis','捨て札'):pu&&V.fr==='deck'?btn('toss','入れ替えずに捨てる'):'',hand:''}},
  on(V,me,s,a,v){if(a==='deck')return{t:'deck'};if(a==='dis')return{t:'dis'};if(a==='i')return{t:'swap',i:+v};if(a==='toss')return{t:'toss'}},
  tip(V,me,s,a){return a.t==='deck'?['山札から引く','deck']:a.t==='dis'?['捨て札を取る','dis']:a.t==='toss'?['入れ替えずに捨てる','toss']:[`${a.i<3?'上':'下'}の段の${['左','まん中','右'][a.i%3]}と入れ替える`,'i:'+a.i]},
  sum(V,me){const m=Math.min(...V.sum.d),W=range(V.n).filter(q=>V.sum.d[q]===m);return{t:W.length>1?'引き分け':W[0]===me?'あなたの勝ち':nm(W[0])+'の勝ち',h:best(V,me,'このホール')}}};

/* ---- 札の取り合い ---- */
const TR=FD.trk,trk=(V,me)=>{const n=V.n;return`<div class="trick t4 tx${n}">${V.trick.map(x=>{const k=(x.s-me+n)%n,a=k/n*2*Math.PI;return`<div class="tk" style="left:${(50-36*Math.sin(a)).toFixed(1)}%;top:${(50+26*Math.cos(a)).toFixed(1)}%">${card(x.c,{f:'s'+x.s,cls:V.phase==='trick'&&V.win===x.s?'hot':''})}<small>${nm(x.s)}</small></div>`}).join('')}</div>`},
 trH=(V,me,s,my)=>{const L=my?TR.legal(V,me):null;return hand(V.hand[me],c=>card(c,{a:L?(L.includes(c)?'c:':'no:')+c:'',cls:(s.c===c?'up ':'')+(L&&!L.includes(c)?'fade':'')}))},
 trO=(V,me,s,a,v)=>{if(a==='c'){v=+v;if(s.c===v||env.quick)return{t:'play',c:v};s.c=v;return}if(a==='go')return{t:'play',c:s.c}},
 why=V=>V.trick.length?`${FD.SU[suit(V.trick[0].c)]}を持っているので、${FD.SU[suit(V.trick[0].c)]}を出します`:'',
 trM=(V,me)=>V.trick.length?V.hand[me].some(c=>suit(c)===suit(V.trick[0].c))?`${FD.SU[suit(V.trick[0].c)]}を出す`:'何を出してもいい':'好きな札から始める';
UI.whist={cw:84,why,draw(V,me,s){const E=V.phase==='end',my=V.phase==='play'&&V.turn===me,pal=(me+2)%4,a=V.got[me]+V.got[pal],b=sum(V.got)-a;
  return{top:V.o.goal?V.o.goal+'点先取':'1回',seats:seats(V,q=>({on:V.phase==='play'&&V.turn===q,t:`${q===pal?'<u>味方</u>・':''}${num(V.tot[q],'点')}`})),
    mid:`<div class="chips"><span class="chip done">切り札 ${SC(V.su)}</span><span class="chip">こちら ${num(a,'組')}</span><span class="chip">相手 ${num(b,'組')}</span></div>${trk(V,me)}`,
    low:meRow(me,`<span>あなた</span><span>${num(V.tot[me],'点')}</span>${a<7?`<span class="hn">あと${7-a}組で過半数</span>`:`<span class="hn">＋${a-6}点</span>`}`),
    msg:my?trM(V,me):V.phase==='trick'?nm(V.win)+'が取りました':V.phase==='play'?who(V,V.turn):'',btns:my?btn('go','出す','pri',s.c==null):'',hand:trH(V,me,s,my)}},
  on:trO,sum(V,me){const S=V.sum,w=me%2===S.w;return{t:w?'こちらの勝ち':'相手の勝ち',sub:`＋${S.x}点`,h:table(V,['','取った組','合計'],[me%2,1-me%2].map(x=>({me:x===me%2,c:[x===me%2?`あなたと${nm((me+2)%4)}`:`${nm((me+1)%4)}と${nm((me+3)%4)}`,S.a[x]+'組',V.tot[x]+'点']})))}}};
UI.ohhell={cw:84,why,draw(V,me,s){const E=V.phase==='end',my=V.phase==='play'&&V.turn===me,bi=V.phase==='bid'&&V.turn===me,ng=bi&&V.o.hk&&V.turn===V.dl?V.k-sum(V.bid.filter(x=>x!=null)):-1,st=q=>V.bid[q]==null?'':`<i class="oh${V.got[q]===V.bid[q]?' ok':V.got[q]>V.bid[q]?' ov':''}">${V.got[q]}／${V.bid[q]}組</i>`,tb=sum(V.bid.filter(x=>x!=null));
  return{top:`${V.round}／${V.len}回`,seats:seats(V,q=>({on:!E&&V.phase!=='trick'&&V.turn===q,t:num(V.tot[q],'点'),h:st(q)})),
    mid:`<div class="chips"><span class="chip done">切り札 ${SC(V.su)}</span><span class="chip">${num(V.k,'枚')}の回</span>${V.phase!=='bid'?`<span class="chip">宣言の合計 ${num(tb)}</span>`:''}</div>${V.phase==='bid'?`<div class="ohb"><div class="oht">${card(V.tc,{f:'deck'})}<small>切り札</small></div>${bi?`<p class="ph">何組取る？</p><div class="ohn" role="group" aria-label="取る組の数">${range(V.k+1,n=>`<button type="button" data-a="n:${n}" class="${s.n===n?'on':''}" aria-pressed="${s.n===n}"${n===ng?' disabled':''}>${n}</button>`).join('')}</div>${ng>=0&&ng<=V.k?`<small>合計が${V.k}になるので、${ng}は選べない</small>`:''}`:''}</div>`:trk(V,me)}`,
    low:meRow(me,`<span>あなた</span>${st(me)}<span class="hn">${V.tot[me]}点</span>`),
    msg:bi?'':my?trM(V,me):V.phase==='trick'?nm(V.win)+'が取りました':E?'':who(V,V.turn),btns:bi?btn('bid','決める','pri',s.n==null):my?btn('go','出す','pri',s.c==null):'',hand:trH(V,me,s,my)}},
  on(V,me,s,a,v){if(a==='n'){s.n=+v;return}if(a==='bid')return{t:'bid',n:s.n};return trO(V,me,s,a,v)},
  tip(V,me,s,a){if(a.t==='bid'){s.n=a.n;return[a.n+'組','bid']}s.c=a.c;return[cn(a.c),'go']},
  sum(V,me){const ok=V.bid[me]===V.got[me];return{t:ok?'ぴったり！':'はずれ',sub:ok?`＋${V.sum.d[me]}点`:'0点',h:table(V,['','宣言','取った','この回','合計'],range(V.n).sort((a,b)=>V.tot[b]-V.tot[a]).map(q=>({me:q===me,c:[nm(q),V.bid[q],V.got[q],sg(V.sum.d[q]),V.tot[q]]})))}}};

/* ---- ぶたのしっぽ ---- */
UI.buta={cw:66,why(){return'いちばん上と同じマークは出せません'},draw(V,me,s){const E=V.phase==='end',my=V.phase==='play'&&V.turn===me,G=FD.games.buta,left=sum(V.ring),h=V.hand[me].slice().sort((a,b)=>suit(a)-suit(b)||a-b),top=V.pile[V.pile.length-1];s.c=h.includes(s.c)?s.c:null;
  const D=Math.min(env.TW-14,(env.H-(env.W>1000?400:env.H<700?345:395)-(h.length>11?125:h.length?75:0)),560),cw=D*.118,R=D/2-cw*.71;
  return{top:V.o.len>1?rd(V):'',seats:seats(V,q=>({on:!E&&V.turn===q,t:num(ruleS(V,q),'枚')})),fix:1,
    mid:`<div class="buta" style="width:${D.toFixed(0)}px;height:${D.toFixed(0)}px;--cw:${cw.toFixed(1)}px"><div class="ring" data-z="deck">${V.ring.map((x,i)=>{if(!x)return'';const a=i/52*360;return`<span style="transform:rotate(${a.toFixed(1)}deg) translateY(${(-R).toFixed(1)}px)">${card(null,{k:'r'+i,a:my?'f:'+i:''})}</span>`}).join('')}</div><div class="bpile" data-z="pile" style="--cw:${(D*.24).toFixed(1)}px">${V.pile.length?V.pile.map((c,i)=>card(c,{f:'last',st:`--r:${[-9,7,-3][(V.pn-V.pile.length+i)%3]}deg`,cls:V.phase==='show'&&V.hit&&i===V.pile.length-1?'bad':''})).join(''):slot}<small>${V.hit&&V.phase==='show'?`${nm(V.turn)}が${V.pn}枚引き取り`:V.pn?V.pn+'枚':'ここに出す'}</small></div></div>`,
    low:meRow(me,`<span>あなた</span><span>${num(h.length,'枚')}</span><span class="hn">輪の残り ${left}枚</span>`),
    msg:my?s.c!=null?'':h.some(c=>!G.bad(V,c))&&V.o.h?'しっぽから1枚えらぶ。手札からも出せる':'しっぽから、好きな1枚をえらぶ':E||V.phase==='show'?'':who(V,V.turn),btns:my&&s.c!=null?btn('go','出す','pri'):'',
    hand:hand(h,c=>card(c,{a:my&&V.o.h?(G.bad(V,c)?'no:':'c:')+c:'',f:'pile',cls:(s.c===c?'up ':'')+(my&&V.o.h&&G.bad(V,c)?'fade':'')}),{hp:.12,min:22})}},
  on(V,me,s,a,v){if(a==='f')return{t:'flip',i:+v};if(a==='c'){v=+v;if(s.c===v||env.quick)return{t:'play',c:v};s.c=v;return}if(a==='go')return{t:'play',c:s.c}},
  tip(V,me,s,a){if(a.t==='flip')return['しっぽから。どれでも同じ','f:'+a.i];s.c=a.c;return[cn(a.c),'go']},
  sum(V,me){const m=Math.min(...V.sum.d),W=range(V.n).filter(q=>V.sum.d[q]===m);return{t:W.length>1?'引き分け':W[0]===me?'あなたの勝ち':nm(W[0])+'の勝ち',h:best(V,me,'引き取った札',q=>V.sum.d[q]+'枚')}}};
})();
