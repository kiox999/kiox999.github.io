/* むし・ハーツ・ページワン・51・ジンラミー・ハイ＆ロー・バカラの画面 */
(function(){
'use strict';
const FD=globalThis.FD,{suit,rank,range,sum,card,btn,env,UI}=FD,{hand,seats,num,who,table,sg,ruleS,money,chipRow,chs,auto,cashSum,SC,nm,capt,fieldH,hanaMsg,hanaBtn,hanaHand,hanaOn}=FD.uh;
const cn=FD.cname,meRow=(me,h)=>`<div class="me-row" data-z="s${me}">${h}</div>`,rd=V=>`${V.round}／${V.o.len}回`;
const stSet=(cs,o={})=>`<div class="set${o.w?' wrap':''} ${o.cls||''}"${o.cw?` style="--cw:${o.cw}px"`:''}>${cs.map(c=>card(c,Object.assign({k:''},o.f?o.f(c):{}))).join('')}</div>`;

UI.mushi={cw:74,draw(V,me,s){const o=1-me,pt=q=>sum(V.cap[q].map(c=>FD.hana.PT[FD.hana.kind(c)])),yk=q=>FD.muYaku(V.cap[q]);
  const pr=FD.muList.map(([t,p,a])=>{const n=a.filter(c=>V.cap[me].includes(c)).length,no=a.some(c=>V.cap[o].includes(c));return n===a.length?`<span class="chip done">${t}</span>`:n>=a.length-2&&n>1&&!no?`<span class="chip">${t} ${n}/${a.length}</span>`:''}).join('');
  const row=(q,h)=>`<div class="${q===me?'koi-me':'koi-op'}"><div class="seat${V.turn===q&&V.phase!=='end'?' on':''}" data-z="s${q}"><b>${nm(q)}</b><span>${num(pt(q),'点')}${h}${yk(q).length&&q!==me?'・'+yk(q).map(y=>y[0]).join('・'):''}</span></div>${capt(V.cap[q],'cap'+q,V.hot)}</div>`;
  return{top:rd(V),seats:row(o,`・手札${ruleS(V,o)}`),mid:fieldH(V,s),low:row(me,'')+`<div class="chips">${pr}</div>`,msg:hanaMsg(V,s),btns:hanaBtn(V,s),hand:hanaHand(V,s)}},
  on:hanaOn,sum(V,me){const S=V.sum;return{t:S.d[me]===0?'引き分け':S.d[me]>0?'あなたの勝ち':nm(1-me)+'の勝ち',h:(S.rest.length?`<p>場に残った札は、鬼札を使った${nm(S.by)}のもの</p>`:'')+table(V,['','札','役','この回','合計'],[me,1-me].map(q=>({me:q===me,c:[nm(q),S.pt[q],S.y[q].map(y=>`${y[0]}${y[1]}`).join('・')||'−',sg(S.d[q]),sg(V.tot[q])]})))}}};

/* ---- ハーツ ---- */
const DIR=['','左の人','向かいの人','右の人'];
UI.hearts={cw:84,why(V){return V.trick.length?`${FD.SU[suit(V.trick[0].c)]}を持っているので、${FD.SU[suit(V.trick[0].c)]}を出します`:V.tn===0?'♣2から始めます':'♥は、誰かが出すまで最初に出せません'},
  draw(V,me,s){const h=V.hand[me];s.c=(s.c||[]).filter(c=>h.includes(c));const ps=V.phase==='pass',give=ps&&!V.sel[me],my=V.phase==='play'&&V.turn===me,L=my?FD.htLegal(V,me):null,to=(me+V.dir)%4,rc=V.recv&&V.recv[me];
  return{top:rd(V),seats:seats(V,q=>({on:ps?!V.sel[q]:V.turn===q&&V.phase==='play',t:`${num(V.tot[q],'点')}${V.pt[q]?`・<u>この回 ${V.pt[q]}</u>`:''}`})),
    mid:ps?`<p class="ph">${nm(to)}（${DIR[V.dir]}）に3枚渡す</p>${s.c.length||V.sel[me]?stSet(V.sel[me]||s.c,{cw:Math.min(96,env.TW/5)}):''}`:`<div class="trick t4">${V.trick.map(x=>`<div class="tk p${(x.s-me+4)%4}">${card(x.c,{f:'s'+x.s,cls:V.phase==='trick'&&V.win===x.s?'hot':''})}<small>${nm(x.s)}</small></div>`).join('')}</div>${rc&&V.tn===0?`<div class="chips"><span class="chip">もらった ${rc.map(cn).join(' ')}</span></div>`:V.brk?'<div class="chips"><span class="chip red">♥解禁</span></div>':''}`,
    low:meRow(me,`<span>あなた</span><span>${num(V.tot[me],'点')}</span>${V.pt[me]?`<span>この回 ${num(V.pt[me])}</span>`:''}`),
    msg:give?`いらない札を選ぶ（${s.c.length}／3）`:ps?'ほかの人を待っています':my?V.trick.length?h.some(c=>suit(c)===suit(V.trick[0].c))?`${FD.SU[suit(V.trick[0].c)]}を出す`:'何を出してもいい':V.tn===0?'♣2から始める':'好きな札から始める':V.phase==='play'?who(V,V.turn):'',
    btns:give?btn('give','渡す','pri',s.c.length!==3):my?btn('go','出す','pri',s.p==null):'',
    hand:hand(h,c=>card(c,{a:give?'c:'+c:my?(L.includes(c)?'p:':'no:')+c:'',cls:give?s.c.includes(c)?'up':'':my?L.includes(c)?s.p===c?'up':'':'fade':''}))}},
  on(V,me,s,a,v){v=+v;if(a==='c'){const i=s.c.indexOf(v);if(i>=0)s.c.splice(i,1);else if(s.c.length<3)s.c.push(v);return}if(a==='give')return{t:'give',c:s.c};if(a==='p'){if(env.quick||s.p===v)return{t:'play',c:v};s.p=v;return}if(a==='go')return{t:'play',c:s.p}},
  tip(V,me,s,a){if(a.t==='give'){s.c=a.c.slice();return[a.c.map(cn).join(' ')+'を渡す','give']}s.p=a.c;return[cn(a.c),'go']},
  sum(V,me){const S=V.sum;return{t:S.moon>=0?nm(S.moon)+'が全部取った！':`${nm(me)}は ${S.d[me]}点`,sub:S.moon>=0?'ほかの3人に26点':'',h:table(V,['','この回','合計'],range(4).sort((a,b)=>V.tot[a]-V.tot[b]).map(q=>({me:q===me,c:[nm(q),sg(S.d[q]),V.tot[q]+'点']})))}}};

/* ---- ページワン ---- */
UI.page={cw:96,why(V){return V.pen?'重ねられるのは2だけです':`${FD.SU[V.su]}か${FD.RN[rank(V.top)]}、または8なら出せます`},
  draw(V,me,s){const h=V.hand[me],my=V.phase==='play'&&V.turn===me,ok=my?h.filter(c=>FD.pgOk(V,c)):[],pk=my&&s.c!=null&&rank(s.c)===8;
  return{top:rd(V),seats:seats(V,q=>({on:V.turn===q&&V.phase!=='end',t:`${num(ruleS(V,q),'枚')}・${V.tot[q]}点`})),
    mid:`<div class="pgw"><button type="button" class="deck${my&&!ok.length&&V.dr===null?' glow':''}" data-z="deck" ${my&&V.dr===null?'data-a="draw"':'disabled'} aria-label="山札から引く">${V.deck?card(null,{k:'dk'}):'<span class="c slot"></span>'}<small>${V.deck}</small></button><div class="pgp">${V.pile.map((c,i,a)=>card(c,{f:'last',cls:i<a.length-1?'od':''})).join('')}</div></div>
      ${pk?`<p class="ph">どのマークにする？</p><div class="sus" role="group" aria-label="マーク">${range(4,x=>`<button type="button" data-a="su:${x}">${SC(x)}</button>`).join('')}</div>`:`<div class="chips">${suit(V.top)!==V.su?`<span class="chip done">いま ${SC(V.su)}</span>`:''}${V.pen?`<span class="chip red">＋${V.pen}枚</span>`:''}${V.dir<0?'<span class="chip">逆回り</span>':''}</div>`}`,
    low:meRow(me,`<span>あなた</span><span>${num(h.length,'枚')}</span><span>${V.tot[me]}点</span>`),
    msg:my?pk?'':s.c!=null?'これで出せる':V.pen?ok.length?`2を重ねるか、${V.pen}枚引く`:`2がない。${V.pen}枚引く`:V.dr!==null?`${cn(V.dr)}を引いた。出せる`:ok.length?'光っている札が出せる':'出せる札がない。1枚引く':V.phase==='play'?who(V,V.turn):'',
    btns:my&&!pk?(V.dr===null?btn('draw',V.pen?`${V.pen}枚引く`:'引く',ok.length?'':'pri'):btn('pass','パス'))+(ok.length?btn('go','出す','pri',s.c==null):''):'',
    hand:hand(h,c=>card(c,{a:my?(ok.includes(c)?'c:':'no:')+c:'',f:'deck',cls:my?ok.includes(c)?s.c===c?'up':'can':'fade':''}))}},
  on(V,me,s,a,v){v=+v;if(a==='c'){if(rank(v)!==8&&(env.quick||s.c===v))return{t:'play',c:v};s.c=s.c===v?null:v;return}if(a==='go')return{t:'play',c:s.c};if(a==='su')return{t:'play',c:s.c,su:v};if(a==='draw')return{t:'draw'};if(a==='pass')return{t:'pass'}},
  tip(V,me,s,a){if(a.t==='play'){s.c=a.c;return[cn(a.c)+(a.su!=null?`で${FD.SU[a.su]}にする`:''),a.su!=null?'su:'+a.su:'go']}return[a.t==='draw'?'引く':'パス',a.t]},
  sum(V,me){const S=V.sum;return{t:S.w<0?'流れ':S.w===me?'あなたのあがり':nm(S.w)+'のあがり',h:table(V,['','この回','合計'],range(V.n).sort((a,b)=>V.tot[a]-V.tot[b]).map(q=>({me:q===me,c:[nm(q),sg(S.d[q]),V.tot[q]+'点']})))}}};

/* ---- 51 ---- */
const bs=h=>{const t=FD.ff.s(h),k=[0,1,2,3].find(x=>sum(h.filter(c=>suit(c)===x).map(FD.ff.v))===t);return`${SC(k)}${num(t)}`};
UI.fifty={cw:88,draw(V,me,s){const h=V.hand[me],my=V.phase==='play'&&V.turn===me;if(s.c!=null&&!h.includes(s.c))s.c=null;const E=V.phase==='end';
  return{top:rd(V),seats:seats(V,q=>({on:V.turn===q&&!E,t:`${E&&V.sum?bs(V.hand[q]):'5枚'}・${V.tot[q]}点`,h:V.stop===q?'<i class="cnt role">ストップ</i>':E?`<div class="hc">${V.hand[q].map(c=>card(c,{cls:'tiny',k:''})).join('')}</div>`:''})),
    mid:`<div class="set brd" data-z="deck">${V.field.map(c=>card(c,{a:my?'t:'+c:'',f:'last',cls:(s.t===c?'up2 ':'')+(my&&s.c!=null?'glow ':'')+(V.hot.includes(c)?'hot':'')})).join('')}</div>${V.stop>=0&&!E?`<div class="chips"><span class="chip red">${nm(V.stop)}がストップ。あと1回だけ替えられる</span></div>`:''}`,
    low:meRow(me,`<span>あなた</span><span>いま ${bs(h)}</span><span>${V.tot[me]}点</span>`),
    msg:my?s.c!=null?'場のどの札と替える？':s.t!=null?`${cn(s.t)}と替える手札を選ぶ`:V.fl?'場を流した。1枚替える':'替えたい手札を1枚選ぶ':V.phase==='play'?who(V,V.turn):'',
    btns:my?btn('all','全部替える')+(V.fl?'':btn('flush','場を流す','',V.deck<5))+btn('pass','替えない')+(V.stop<0?btn('stop','ストップ<small>勝負する</small>',FD.ff.s(h)>=40?'pri':'',!V.lap):''):'',
    hand:hand(h,c=>card(c,{a:my?'c:'+c:'',f:'last',cls:s.c===c?'up':''}),{fit:5.2,max:104})}},
  on(V,me,s,a,v){v=+v;if(a==='c'){if(s.t!=null)return{t:'swap',c:v,to:s.t};s.c=s.c===v?null:v;return}if(a==='t'){if(s.c!=null)return{t:'swap',c:s.c,to:v};s.t=s.t===v?null:v;return}if(a==='stop'&&!V.lap)return;return{t:a}},
  tip(V,me,s,a){if(a.t==='swap'){s.c=a.c;return[`${cn(a.c)}を${cn(a.to)}と替える`,'t:'+a.to]}return[{all:'全部替える',flush:'場を流す',pass:'替えない',stop:'ストップ'}[a.t],a.t]},
  sum(V,me){const S=V.sum;return{t:S.w===me?'あなたの勝ち':nm(S.w)+'の勝ち',h:table(V,['','点数','順位点','合計'],range(V.n).sort((a,b)=>S.v[b]-S.v[a]).map(q=>({me:q===me,c:[nm(q),S.v[q],'+'+S.d[q],V.tot[q]]})))}}};

/* ---- ジンラミー ---- */
const mSort=m=>m.slice().sort((a,b)=>a-b);
UI.gin={cw:96,why(){return'取ったばかりの札は捨てられません'},draw(V,me,s){const o=1-me,h=V.hand[me],my=V.turn===me,dr=my&&V.phase==='draw',dp=my&&V.phase==='drop',B=FD.gin.best(h),top=V.dis[V.dis.length-1],L=B.m.map(mSort).sort((a,b)=>a[0]-b[0]).concat([B.d.slice().sort((a,b)=>rank(a)-rank(b))]).flat();
  if(s.c!=null&&!h.includes(s.c))s.c=null;const left=dp&&s.c!=null?FD.gin.best(h.filter(c=>c!==s.c)).v:null,mk=B.m.flat();
  return{top:V.o.goal?`${V.o.goal}点`:'1回',seats:seats(V,q=>({on:V.turn===q&&V.phase!=='end',t:`${num(V.tot[q],'点')}・手札${ruleS(V,q)}枚${V.tk[q].length?`　拾った ${V.tk[q].map(cn).join(' ')}`:''}`})),
    mid:`<div class="pgw"><button type="button" class="deck${dr?' glow':''}" data-z="deck" ${dr?'data-a="deck"':'disabled'} aria-label="山札から引く">${card(null,{k:'dk'})}<small>${V.deck}</small></button><button type="button" class="deck${dr&&top!=null?' glow':''}" data-z="dis" ${dr&&top!=null?'data-a="dis"':'disabled'} aria-label="捨て札を拾う">${top!=null?card(top,{f:'last'}):'<span class="c slot"></span>'}<small>捨て札</small></button></div>`,
    low:meRow(me,`<span>あなた</span><span>${num(V.tot[me],'点')}</span><span>残り ${num(dp&&left!=null?left:B.v)}</span>`),
    msg:dr?'山札か捨て札から1枚引く':dp?s.c==null?'いらない札を1枚選ぶ':left===0?'ジンであがれる':left<=10?`捨てると残り${left}。ノックできる`:`捨てると残り${left}`:V.phase==='end'?'':who(V,V.turn),
    btns:dr?btn('deck','山札','pri')+btn('dis',`${cn(top)}を拾う`):dp?btn('drop','捨てる',left!=null&&left<=10?'':'pri',s.c==null)+(left!=null&&left<=10?btn('knock',left?`ノック<small>残り${left}で勝負</small>`:'ジン！','pri'):''):'',
    hand:hand(L,c=>card(c,{a:dp?(V.fr==='dis'&&c===V.got?'no:':'c:')+c:'',f:'deck',cls:(s.c===c?'up ':'')+(V.got===c?'new ':'')+(mk.includes(c)?'mel':'')}))}},
  on(V,me,s,a,v){if(a==='c'){s.c=s.c===+v?null:+v;return}if(a==='deck'||a==='dis')return{t:'draw',f:a};if(a==='drop')return{t:'drop',c:s.c};if(a==='knock')return{t:'drop',c:s.c,k:true}},
  tip(V,me,s,a){if(a.t==='draw')return[a.f==='dis'?'捨て札を拾う':'山札から引く',a.f];s.c=a.c;return[`${cn(a.c)}を捨てて${a.k?'ノック':''}`.replace(/て$/,'てる'),a.k?'knock':'drop']},
  sum(V,me){const S=V.sum,T={gin:'ジン！',knock:'ノック成功',under:'アンダーカット'}[S.t]||'';const row=q=>{const b=S.H[q];return`<div class="gr"><p><b>${nm(q)}</b>　残り ${b.v}</p><div class="gm">${b.m.map(m=>stSet(mSort(m),{cls:'gs'})).join('')}${b.d.length?`<div class="gd">${stSet(b.d,{cls:'gs'})}</div>`:''}</div>${b.l&&b.l.length?`<small>相手の組に ${b.l.map(cn).join(' ')} を付けた</small>`:''}</div>`};
    return{t:S.w<0?'流れ':S.w===me?`${S.p}点 勝ち`:`${nm(S.w)}に ${S.p}点`,sub:S.w<0?'山札がなくなった':`${nm(S.k)}の${S.t==='under'?'ノックを返した。':''}${T}`,h:row(me)+row(1-me)+table(V,['','合計'],[me,1-me].map(q=>({me:q===me,c:[nm(q),V.tot[q]+'点']})))}}};

/* ---- ハイ＆ロー ---- */
const f1=x=>(Math.floor(x*100)/100).toFixed(2).replace(/0$/,'');
UI.highlow={cw:120,draw(V,me,s){const bet=V.phase==='bet';s.u=s.u||auto(V);if(bet&&s.b==null)s.b=Math.min(FD.lastBet||10,V.chip[0]);const H=V.hist,o=V.phase==='play'?FD.hlOdd(V):null,pot=Math.floor(V.pot+1e-6);
  return{top:`${V.round}回目`,seats:'',mid:`<div class="hl"><div class="hlh">${H.slice(0,-1).slice(-7).map(c=>card(c,{cls:'old'})).join('')}</div><div class="hln"><span class="c ch0" aria-hidden="true" data-z="deck">${card(null,{k:'dk'})}</span>${card(H[H.length-1],{f:'deck',cls:V.phase==='show'||V.phase==='end'?V.ok>0?'glow':V.ok<0?'bad':'':''})}</div><div class="hlc">${chs(bet?s.b:V.phase==='end'&&V.ok<0?0:pot)}</div><p class="ph">${bet?'':V.phase==='show'?V.ok>0?'当たり！':V.ok<0?'はずれ':'同じ数字。もう一度':V.win?`${num(V.win)}回つづけて当たり`:''}</p></div>`,
    low:meRow(me,money(V)+(bet?chipRow(V.chip[0],0):`<span class="hn">${V.base?`${V.base} → ${pot}`:''}</span>`)),
    msg:bet?s.b?`${s.b}賭ける`:'下のチップで賭ける数を決める':V.phase==='play'?'次の札は、これより上？下？':'',
    btns:bet?btn('clr','取り消す','',!s.b)+btn('go','はじめる','pri',!s.b):o?btn('lo',`下<small>${o.lo?`当たれば${Math.floor(V.pot*o.lo+1e-6)}`:'ない'}</small>`,'',!o.lo)+btn('hi',`上<small>${o.hi?`当たれば${Math.floor(V.pot*o.hi+1e-6)}`:'ない'}</small>`,'',!o.hi)+btn('cash',`受け取る<small>${pot}</small>`,'pri',!V.win):'',hand:''}},
  on(V,me,s,a,v){if(a==='unit'){s.b=Math.min(V.chip[0],s.b+ +v);return}if(a==='clr'){s.b=0;return}if(a==='go'){FD.lastBet=s.b;return{t:'bet',x:s.b}}if(a==='hi'||a==='lo')return{t:'guess',hi:a==='hi'};if(a==='cash')return{t:'cash'}},
  tip(V,me,s,a){return a.t==='cash'?['受け取る','cash']:a.hi?['上','hi']:['下','lo']},
  sum(V,me){const x=cashSum(V,me);x.sub=V.sum.win&&V.sum.got?`${V.sum.win}回つづけて当てた`:'';return x}};

/* ---- バカラ ---- */
const BN=['プレイヤー','バンカー','引き分け'],BP=['2倍','2倍','9倍'];
UI.bacc={cw:88,draw(V,me,s){const bet=V.phase==='bet'&&!V.bets[me]&&!V.out[me];s.u=s.u||auto(V);s.b=s.b||[0,0,0];const M=V.bets[me]||s.b,t=sum(s.b),E=V.phase==='end';
  const side=i=>`<div class="bs${E&&V.sum.r===i?' win':''}"><b>${BN[i]}</b><div class="stack h"${i?'':' data-z="deck"'}>${range(Math.max(2,V.side[i].length),k=>V.side[i][k]!=null?card(V.side[i][k],{f:'deck'}):'<span class="c slot"></span>').join('')}</div><span class="pt">${V.side[i].length?FD.bacV(V.side[i]):''}</span></div>`;
  const col=i=>`<button type="button" class="col bc${M[i]?' bet':''}${E&&V.sum.r===i?' on':''}" ${bet?`data-a="col:${i}"`:'disabled'}><b>${BN[i]}</b><small>${BP[i]}</small><span class="cb">${M[i]?`${chs(M[i],1)}<u>${M[i]}</u>`:bet?'＋':''}</span>${V.bets.map((b,q)=>q!==me&&b&&b[i]?`<small>${nm(q)} ${b[i]}</small>`:'').join('')}</button>`;
  return{top:`${V.round}回目`,seats:seats(V,q=>({on:V.phase==='bet'&&!V.bets[q]&&!V.out[q],dim:V.out[q],t:num(V.chip[q])})),
    mid:`<div class="bac"><div class="bss">${side(0)}${side(1)}</div>${V.log.length?`<div class="blog" aria-label="これまでの勝ち">${V.log.slice(-14).map(x=>`<i class="l${x}">${'PB引'[x]}</i>`).join('')}</div>`:''}<div class="cols c3">${range(3,col).join('')}</div></div>`,
    low:meRow(me,money(V)+(bet?chipRow(V.chip[me],s.u):'')),msg:bet?t?`合わせて${t}賭ける`:'勝つと思うほうをタップ':V.phase==='bet'?'ほかの人を待っています':'',
    btns:bet?btn('clr','取り消す','',!t)+btn('go','勝負','pri',!t):'',hand:''}},
  on(V,me,s,a,v){if(a==='unit'){s.u=+v;return}if(a==='col'){s.b[+v]+=Math.min(s.u,V.chip[me]-sum(s.b));return}if(a==='clr'){s.b=[0,0,0];return}if(a==='go')return{t:'bet',b:s.b}},
  sum(V,me){const S=V.sum,x=cashSum(V,me);x.sub=`${S.p} 対 ${S.b}　${S.r===2?'引き分け':BN[S.r]+'の勝ち'}`;return x}};
})();
