/* スリートリックス・怪盗と3人の刑事たち・スカートの画面 */
(function(){
'use strict';
const FD=globalThis.FD,{suit,rank,range,sum,card,btn,env,UI}=FD,{hand,seats,num,who,table,sg,ruleS,SC,nm}=FD.uh,TR=FD.trk;
const cn=FD.cname,meRow=(me,h)=>`<div class="me-row" data-z="s${me}">${h}</div>`;
/* まん中に出ている札 */
const trk=(V,me,hot)=>{const n=V.n;return`<div class="trick t4 tx${n}">${V.trick.map(x=>{const k=(x.s-me+n)%n,a=k/n*2*Math.PI;return`<div class="tk" style="left:${(50-36*Math.sin(a)).toFixed(1)}%;top:${(50+26*Math.cos(a)).toFixed(1)}%">${card(x.c,{f:'s'+x.s,cls:V.phase==='trick'&&V.win===x.s||hot===x.c?'hot':''})}<small>${nm(x.s)}</small></div>`}).join('')}</div>`};
const hd=(h,s,L)=>hand(h,c=>card(c,{a:L?(L.includes(c)?'c:':'no:')+c:'',cls:(s.c===c?'up ':'')+(L&&!L.includes(c)?'fade':'')}));
const on1=(V,me,s,a,v)=>{if(a==='c'){v=+v;if(s.c===v||env.quick)return{t:'play',c:v};s.c=v;return}if(a==='go'&&s.c!=null)return{t:'play',c:s.c}};
const tip1=(V,me,s,a)=>{s.c=a.c;return[cn(a.c),'go']};

/* ---- スリートリックス ---- */
const t3=FD.t3,T3L=['0組','1組','2組','3組','4組〜'];
UI.tricks3={cw:84,why:V=>V.trick.length?`${FD.SU[suit(V.trick[0].c)]}を持っているので、${FD.SU[suit(V.trick[0].c)]}を出します`:'',
  draw(V,me,s){const my=V.phase==='play'&&V.turn===me,g=V.got[me],z=V.o.z,L=my?TR.legal(V,me):null,T=V.trick;
  return{top:`${V.round}／${V.o.len}回`,seats:seats(V,q=>({on:V.phase==='play'&&V.turn===q,t:num(V.tot[q],'点'),h:`<i class="oh${V.got[q]===3?' ok':V.got[q]>3?' ov':''}">${V.got[q]}組</i>`})),
    mid:`<div class="chips t3s">${range(5,k=>`<span class="chip${Math.min(g,4)===k?k===3?' done':k>3?' red':' now':''}">${T3L[k]} <b>${k>3?'−4〜':sg(t3(k,z)).replace('-','−')}</b></span>`).join('')}</div>${trk(V,me)}`,
    low:meRow(me,`<span>あなた</span><span>${num(V.tot[me],'点')}</span><span>${num(g,'組')}</span><span class="hn">${g>3?`${t3(g,z)}点`:g===3?'ぴったり。もう取らない':`あと${3-g}組で＋9点`}</span>`),
    msg:my?T.length?V.hand[me].some(c=>suit(c)===suit(T[0].c))?`${FD.SU[suit(T[0].c)]}を出す`:'何を出してもいい。この回は取れない':'好きな札から始める':V.phase==='trick'?nm(V.win)+'が取りました':V.phase==='play'?who(V,V.turn):'',
    btns:my?btn('go','出す','pri',s.c==null):'',hand:hd(V.hand[me],s,L)}},
  on:on1,tip:tip1,
  sum(V,me){const S=V.sum,g=S.got[me];return{t:`${g}組で ${sg(S.d[me]).replace('-','−')}点`,sub:g===3?'ぴったり！':g>3?'取りすぎ':g?'':'1組も取れず',
    h:table(V,['','取った組','この回','合計'],range(4).sort((a,b)=>V.tot[b]-V.tot[a]).map(q=>({me:q===me,c:[nm(q),S.got[q]+'組',sg(S.d[q]),V.tot[q]+'点']})))}}};

/* ---- 怪盗と3人の刑事たち ---- */
const K=FD.kaito;
UI.kaito={cw:84,why(V){const s=K.lead(V.trick);return s>=0?`${FD.SU[s]}を持っているので、${FD.SU[s]}かジョーカーを出します`:''},
  draw(V,me,s){const E=V.phase==='end',my=V.phase==='play'&&V.turn===me,h=V.hand[me],T=V.trick,L=my?K.legal(h,T):null,ls=K.lead(T),th=V.thief===me,d7=T.some(x=>x.c===K.D7),multi=V.o.len>1;
  return{top:multi?`${V.round}／${V.o.len}回`:'',seats:seats(V,q=>({on:V.phase==='play'&&V.turn===q,t:`${num(ruleS(V,q),'枚')}${multi?`・${V.tot[q]}点`:''}`,h:V.shown&&V.thief===q?'<i class="cnt role">怪盗</i>':''})),
    mid:`<div class="chips"><span class="chip ${th?'red':'done'}">あなたは${th?'怪盗':'刑事'}</span><span class="chip">${Math.min(8,V.tn+1)}回目／8</span>${V.shown&&!E?`<span class="chip">怪盗は${V.thief===me?'あなた':nm(V.thief)}</span>`:''}</div>${trk(V,me,K.D7)}`,
    low:meRow(me,`<span>あなた</span><span>${th?'怪盗':'刑事'}</span>${multi?`<span>${num(V.tot[me],'点')}</span>`:''}<span class="hn">${th?'ダイヤの7が出た回を取る':'ダイヤの7を守る'}</span>`),
    msg:my?d7?(th?'ダイヤの7が出た。取れば勝ち':'ダイヤの7が出た。怪盗に取らせない'):ls<0?(T.length?'好きなマークを出せる':'好きな札から始める'):h.some(c=>c!==K.JK&&suit(c)===ls)?`${FD.SU[ls]}を出す`:'何を出してもいい':V.phase==='trick'?(d7?'':nm(V.win)+'が取りました'):V.phase==='play'?(d7?'ダイヤの7が出た！':who(V,V.turn)):'',
    btns:my?btn('go','出す','pri',s.c==null):'',hand:hd(h,s,L)}},
  on:on1,tip:tip1,
  sum(V,me){const S=V.sum,t=S.thief,th=t===me,multi=V.o.len>1;return{t:`<span class="dl">${S.res?(th?'ダイヤの7、いただき！':'盗まれた！'):th?'捕まった…':'現行犯逮捕！'}</span>`,sub:th?'':`怪盗は${nm(t)}`,
    h:`<p>${S.tn}回目。${S.res?`${th?'あなた':nm(t)}がダイヤの7を持っていった`:`${S.w===me?'あなた':nm(S.w)}がダイヤの7を守った`}</p><div class="set kls" style="--cw:${Math.min(64,env.TW/6)}px">${S.last.map(x=>`<span>${card(x.c,{k:'',cls:x.c===K.D7||x.s===S.w?'hot':''})}<small>${nm(x.s)}</small></span>`).join('')}</div>`
      +(multi?table(V,['','役','この回','合計'],range(4).sort((a,b)=>V.tot[b]-V.tot[a]).map(q=>({me:q===me,c:[nm(q),q===t?'怪盗':'刑事',sg(S.d[q]),V.tot[q]+'点']}))):'')}}};

/* ---- スカート ---- */
const SK=FD.skat,GS=g=>g<4?`${SC(g)}`:SK.GN[g],GL=g=>g<4?`切り札 ${SC(g)}`:g===4?'グランド':'ヌル';
const skv=(g,cs,hd,ouv)=>SK.val(g,cs,hd,ouv);
UI.skat={cw:80,why(V){if(!V.trick.length)return'';const g=V.game,k=SK.scl(V.trick[0].c,g);return k===4?'切り札を持っているので、切り札を出します（Jも切り札）':`${FD.SU[k]}を持っているので、${FD.SU[k]}を出します${g<5?'（Jは切り札）':''}`},
  draw(V,me,s){const E=V.phase==='end',ph=V.phase,h=V.hand[me],mt=V.turn===me,my=ph==='play'&&mt,g=V.game,D=V.dec,T=V.trick,L=my?SK.legal(h,T,g):null,nx=SK.BV.find(x=>x>V.bid);
  s.p=(s.p||[]).filter(c=>h.includes(c));if(ph!=='call')s.g=null;
  const role=q=>D===q?'<i class="cnt role">ソロ</i>':ph==='bid'&&V.said[q]!=null?`<i class="cnt">${V.said[q]}</i>`:'';
  let mid,msg='',btns='',hh;
  if(ph==='bid'||ph==='redeal'){const v=range(5,x=>`<span class="chip">${GS(x)} <b>${skv(x,h,false,false)}</b></span>`).join('')+`<span class="chip">ヌル <b>23</b></span>`;
    mid=`<p class="ph">競り${V.bid?`　いま <b>${V.bid}</b>`:''}</p><div class="chips skh"><small>この手で勝ったときの点</small>${v}</div>`;
    if(ph==='redeal')msg='全員パス。配りなおします';
    else if(mt){if(V.st===3){msg='2人ともパス。18で引き受ける？';btns=btn('bid','18で受ける','pri')+btn('pass','パス')}else if(V.ask){msg=`${nm(V.sp)}が「${V.bid}」。受ける？`;btns=btn('yes','受ける','pri')+btn('pass','パス')}else{msg=`「${nx}」と言う？`;btns=btn('bid',`${nx}と言う`,'pri')+btn('pass','パス')}}
    else msg=nm(V.turn)+(V.ask?'が答える番':'が言う番')}
  else if(ph==='skat'){mid=`<p class="ph">${nm(D)}が競りに勝った（${V.bid}）</p><div class="set skt">${card(null,{k:'sk0'})}${card(null,{k:'sk1'})}</div>`;if(mt){msg='伏せ札の2枚を取る？';btns=btn('pick','取る','pri')+btn('hand','取らない（ハンド）')}else msg=nm(D)+'が考えています'}
  else if(ph==='put'){mid=`<p class="ph">伏せる2枚を選ぶ</p><div class="set skt">${range(2,i=>s.p[i]!=null?card(s.p[i],{k:''}):'<span class="c slot"></span>').join('')}</div>`;if(mt){msg=`伏せる札を2枚選ぶ（${s.p.length}／2）`;btns=btn('put','伏せる','pri',s.p.length!==2);hh=hand(h,c=>card(c,{a:'p:'+c,cls:s.p.includes(c)?'up':''}))}else msg=nm(D)+'が伏せる札を選んでいます'}
  else if(ph==='call'){if(mt){const all=h.concat(Array.isArray(V.skat)?V.skat:[]),O=range(5).map(x=>[x,GS(x),skv(x,all,V.hd,false)]).concat([[5,'ヌル',skv(5,all,V.hd,false)],[6,'ヌル・オープン',skv(5,all,V.hd,true)]]);
      mid=`<div class="skg" role="group" aria-label="勝負の種類">${O.map(([x,t,v])=>`<button type="button" data-a="g:${x}" class="${s.g===x?'on':''}${v<V.bid?' low':''}" aria-pressed="${s.g===x}">${t}<small>${v}点${v<V.bid?'・たりない':''}</small></button>`).join('')}</div>`;
      msg=s.g==null?`勝負の種類を選ぶ（${V.bid}点以上のもの）`:s.g<4?`${FD.SN[s.g]}とJが切り札。61点取れば勝ち`:s.g===4?'切り札はJの4枚だけ。61点取れば勝ち':s.g===5?'切り札なし。1組も取らなければ勝ち':'手札を見せて、1組も取らなければ勝ち';btns=btn('call','これで勝負','pri',s.g==null)}
    else{mid=`<p class="ph">${nm(D)}が勝負の種類を選んでいます</p>`;msg=''}}
  else{const nul=g===5;mid=`<div class="chips"><span class="chip done">${GL(g)}${V.hd?'・ハンド':''}${V.ouv?'・オープン':''}</span><span class="chip">競り ${V.bid}</span>${nul?`<span class="chip">ソロ ${num(V.tk[D],'組')}</span>`:`<span class="chip">ソロ ${num(V.pts[0],'点')}</span><span class="chip">相手 ${num(V.pts[1],'点')}</span>`}</div>${trk(V,me)}${V.ouv&&D!==me&&Array.isArray(V.hand[D])&&!E?`<div class="set sko" style="--cw:${Math.min(46,env.TW/11)}px">${V.hand[D].map(c=>card(c,{k:'',cls:'tiny'})).join('')}</div>`:''}`;
    msg=my?T.length?(()=>{const k=SK.scl(T[0].c,g);return h.some(c=>SK.scl(c,g)===k)?(k===4?'切り札を出す':`${FD.SU[k]}を出す`):'何を出してもいい'})():'好きな札から始める':ph==='trick'?nm(V.win)+'が取りました':ph==='play'?who(V,V.turn):'';btns=my?btn('go','出す','pri',s.c==null):''}
  return{top:`${V.round}／${V.o.len}回`,seats:seats(V,q=>({on:!E&&ph!=='trick'&&ph!=='redeal'&&V.turn===q,t:num(V.tot[q],'点'),h:role(q)})),mid,
    low:meRow(me,`<span>あなた</span><span>${num(V.tot[me],'点')}</span>${D===me?'<span class="hn">ソロ</span>':D>=0?`<span class="hn">${nm(3-me-D)}と組んで、${nm(D)}を止める</span>`:V.said[me]!=null?`<span>${V.said[me]}</span>`:''}`),
    msg,btns,hand:hh||hd(h,s,L)}},
  on(V,me,s,a,v){if(['bid','pass','yes','pick','hand'].includes(a))return{t:a};
    if(a==='p'){v=+v;s.p=s.p||[];const i=s.p.indexOf(v);if(i>=0)s.p.splice(i,1);else{if(s.p.length>1)s.p.shift();s.p.push(v)}return}
    if(a==='put'&&s.p&&s.p.length===2)return{t:'put',c:s.p.slice()};
    if(a==='g'){s.g=+v;return}if(a==='call'&&s.g!=null)return{t:'call',g:Math.min(5,s.g),ouv:s.g===6};
    return on1(V,me,s,a,v)},
  tip(V,me,s,a){if(a.t==='bid')return[V.st===3?'18で受ける':`${SK.BV.find(x=>x>V.bid)}と言う`,'bid'];if(a.t==='pass')return['パス','pass'];if(a.t==='yes')return['受ける','yes'];if(a.t==='pick')return['伏せ札を取る','pick'];
    if(a.t==='put'){s.p=a.c.slice();return[a.c.map(cn).join('と')+'を伏せる','put']}if(a.t==='call'){s.g=a.g;return[a.g<4?FD.SN[a.g]:SK.GN[a.g],'call']}return tip1(V,me,s,a)},
  sum(V,me){const S=V.sum,D=S.dec,g=S.g,m=Math.abs(S.m),nul=g===5;
    const calc=nul?`ヌル${S.hd?'・ハンド':''}${S.ouv?'・オープン':''}は ${SK.val(5,[],S.hd,S.ouv)}点`:`${SK.GN[g]} ${SK.BASE[g]}点 ×（切り札 ${S.m>0?`上から${m}本あり`:`上の${m}本なし`}で${m}＋勝負1${S.hd?'＋ハンド1':''}${S.sn?'＋シュナイダー1':''}${S.sw?'＋シュバルツ1':''}）`;
    return{t:D===me?(S.won?'あなたの勝ち':'あなたの負け'):S.won?nm(D)+'の勝ち':nm(D)+'を止めた',sub:`${D===me?'あなた':nm(D)}に ${sg(S.d)}点`,
      h:`<p>${nul?`${S.tk[D]}組取った`:`ソロの取った点 <b>${S.pts}</b>／120（伏せ札の${S.skat.map(cn).join('・')}をふくむ）`}</p><p>${calc}${S.over?`。競りの${S.bid}に届かないので負け、${S.val}点あつかい`:nul?'':` ＝ ${S.val}点`}${S.won?'':'。負けは2倍'}</p>`+table(V,['','この回','合計'],range(3).sort((a,b)=>V.tot[b]-V.tot[a]).map(q=>({me:q===me,c:[nm(q)+(q===D?'（ソロ）':''),q===D?sg(S.d):'−',V.tot[q]+'点']})))}}};
/* ---- たぬき ---- */
const TK=FD.tanuki,TRN=['切り札','プラス','マイナス'],tq=(V,r,me)=>{const q=TK.seat(V,r);return q===me?'あなた':nm(q)};
const tslot=(V,r,me)=>{const s=[V.tr,V.pl,V.mi][r],mine=TK.seat(V,r)===me;return`<span class="chip tns${s>=0?' on':''}${mine?' my':''}"><small>${TRN[r]}</small><b>${s>=0?SC(s):'？'}</b><small>${tq(V,r,me)}</small></span>`};
UI.tanuki={cw:80,why:V=>V.must&&V.trick.length?`この回は、${FD.SU[suit(V.trick[0].c)]}を持っていれば必ず${FD.SU[suit(V.trick[0].c)]}を出します`:'',
  draw(V,me,s){const pick=V.phase==='pick',my=V.phase==='play'&&V.turn===me,mp=pick&&V.pk[me]===null,h=V.hand[me],T=V.trick,L=my?TK.legal(h,T,V.must):null,r=TK.role(V,me),own=[V.tr,V.pl,V.mi][r];
  return{top:`${V.round}／${V.o.len}回`,
    seats:seats(V,q=>({on:V.phase==='play'&&V.turn===q||pick&&V.pk[q]===null,t:`${num(ruleS(V,q),'枚')}・${V.tot[q]}点`,h:`<i class="cnt role">${TRN[TK.role(V,q)]}</i><i class="oh">${V.got[q].length/3}組</i>`})),
    mid:`<div class="chips tnc">${[0,1,2].map(k=>tslot(V,k,me)).join('')}</div><p class="tnr">この回は、<b>${V.must?'同じマークを必ず出す':'何を出してもいい'}</b></p>${pick?`<p class="tnp">${mp?`あなたは<b>${TRN[r]}</b>のマークを決めます`:'ほかの人が選んでいます'}</p>`:trk(V,me)}`,
    low:meRow(me,`<span>あなた</span><span>${TRN[r]}</span><span>${num(V.tot[me],'点')}</span><span>${num(V.got[me].length/3,'組')}</span><span class="hn">${own<0?'':r===0?(V.open?'':'切り札を知っているのは、あなただけ'):r===1?`${FD.SU[own]}は1枚＋1点`:`${FD.SU[own]}は1枚−1点`}</span>`),
    msg:mp?['切り札にするマークを選ぶ','取ると＋1点になるマークを選ぶ','取ると−1点になるマークを選ぶ'][r]:pick?'':my?T.length?V.must?h.some(c=>suit(c)===suit(T[0].c))?`${FD.SU[suit(T[0].c)]}を出す`:'何を出してもいい':'どのマークを出してもいい':'好きな札から始める':V.phase==='trick'?nm(V.win)+'が取りました':V.phase==='play'?who(V,V.turn):'',
    btns:mp?range(4,k=>btn('s:'+[0,1,2,3][k],`<span class="su u${k}">${FD.SU[k]}</span>${FD.SN[k]}`)).join(''):my?btn('go','出す','pri',s.c==null):'',hand:hd(h,s,L)}},
  on(V,me,s,a,v){if(a==='s')return{t:'pick',s:+v};return on1(V,me,s,a,v)},
  tip(V,me,s,a){if(a.t==='pick')return[FD.SN[a.s],'s:'+a.s];return tip1(V,me,s,a)},
  sum(V,me){const S=V.sum,same=S.pl===S.mi,col=x=>x===1||x===2?'赤':'黒';return{t:`この回は ${sg(S.d[me]).replace('-','−')}点`,sub:'',
    h:`<div class="chips tnc">${[['切り札',S.tr,0],['プラス',S.pl,1],['マイナス',S.mi,2]].map(([l,x,k])=>`<span class="chip tns on"><small>${l}</small><b>${SC(x)}</b><small>${TK.seat({dl:S.dl},k)===me?'あなた':nm(TK.seat({dl:S.dl},k))}</small></span>`).join('')}</div>`
      +(same?`<p>プラスとマイナスが同じマークでした。<b>${col(S.pl)}い札が＋1点、${col(S.pl)==='赤'?'黒':'赤'}い札が−1点</b>になります。</p>`:'')
      +table(V,['','＋の札','−の札','この回','合計'],range(3).sort((a,b)=>V.tot[b]-V.tot[a]).map(q=>({me:q===me,c:[nm(q),S.pc[q]+'枚',S.mc[q]+'枚',sg(S.d[q]),V.tot[q]+'点']})))}}};
/* ---- マルチスタック（4人・協力） ---- */
const MK=FD.mstack;
UI.mstack={cw:74,
  draw(V,me,s){const my=V.phase==='play'&&V.turn===me,h=V.hand[me],sel=my&&h.includes(s.c)?s.c:(s.c=null),L=my?h.filter(c=>V.stk.some((_,i)=>MK.ok(V,me,c,i))):null,any=!!(L&&L.length),cg=my&&sel!=null&&(V.played||!any);
  return{top:`山札 ${V.st}枚`,
    seats:seats(V,q=>({on:V.phase==='play'&&V.turn===q,t:`<i class="cnt role">${MK.R[V.role[q]]}</i>`,h:`<div class="msh">${V.hand[q].map(c=>card(c)).join('')||'<small>あがり</small>'}</div>`})),
    mid:`<div class="mss" style="--n:${V.stk.length}">${V.stk.map((k,i)=>{const ok=sel!=null&&MK.ok(V,me,sel,i);return card(k[k.length-1],{a:my?'k:'+i:'',cls:ok?'hot':'',f:'k'+i})}).join('')}</div>`,
    low:meRow(me,`<span>あなた</span><span class="mkr">${MK.R[V.role[me]]}</span><span>${num(h.length,'枚')}</span><span class="hn">${['山と同じ色だけ出せる','山とちがう色だけ出せる','1つ大きい数字だけ出せる','1つ小さい数字だけ出せる'][V.role[me]]}</span>`),
    msg:V.phase!=='play'?'':!my?who(V,V.turn):sel!=null?(cg?'山へ出すか、わたす相手を選ぶ':'光った山をタップ'):V.played?'続けて出すか、手番を終える':any?'出す札を選ぶ':'出せません。引くか、1枚わたす',
    btns:my?(cg?range(3,k=>(me+k+1)%4).filter(q=>V.hand[q].length<8).map(q=>btn('g:'+q,nm(q)+'へわたす')).join(''):'')+(sel==null?btn('dr','山札から引く','',!!V.played||h.length>=8||!V.st):'')+btn('end','手番を終える',!any&&sel==null?'pri':'',!V.played&&any):'',
    hand:hand(h,c=>card(c,{a:my?'c:'+c:'',cls:(sel===c?'up ':'')+(L&&!L.includes(c)?'fade':'')}))}},
  on(V,me,s,a,v){if(a==='c'){v=+v;s.c=s.c===v?null:v;return}if(a==='k'){if(s.c==null)return;const c=s.c;if(!MK.ok(V,me,c,+v))return{t:'play',c,i:+v};s.c=null;return{t:'play',c,i:+v}}if(a==='g'&&s.c!=null){const c=s.c;s.c=null;return{t:'give',c,o:+v}}if(a==='dr')return{t:'draw'};if(a==='end')return{t:'end'}},
  tip(V,me,s,a){if(a.t==='play'){s.c=a.c;return[cn(a.c)+'を山へ','k:'+a.i]}if(a.t==='give'){s.c=a.c;return[cn(a.c)+'を'+nm(a.o)+'へわたす','g:'+a.o]}if(a.t==='draw')return['山札から引く','dr'];return['手番を終える','end']},
  sum(V,me){return{t:V.cw?'クリア！':'行きづまり',sub:`引いた札 ${V.dr}枚`,h:''}}};
/* ---- シェリフ ---- */
const SF=FD.sheriff,SFW=['QとJ','K','10'];
UI.sheriff={cw:84,why:V=>V.trick.length&&SF.lead(V.trick)>=0?`${FD.SU[SF.lead(V.trick)]}を持っていれば、${FD.SU[SF.lead(V.trick)]}かジョーカーを出します`:'',
  draw(V,me,s){const my=V.turn===me,ph=V.phase,h=V.hand[me],L=my&&ph==='play'?SF.legal(h,V.trick):null,ro=V.role[me],free=[0,1,2].filter(r=>!V.role.includes(r)),cnt=q=>{const r=V.role[q];return r<0?'':r===0?`Q・J ${V.got[q].filter(c=>rank(c)===11||rank(c)===12).length}枚`:r===1?`K ${V.got[q].filter(c=>rank(c)===13).length}枚`:`10が${V.got[q].filter(c=>rank(c)===10).length}枚`};
  return{top:`${V.o.goal}点で終わり`,
    seats:seats(V,q=>({on:(ph==='role'||ph==='trump'||ph==='play')&&V.turn===q,t:`${num(ruleS(V,q),'枚')}・${V.tot[q]}点`,h:`<i class="cnt role">${V.role[q]<0?(V.jk===q?'ジョーカー':'　'):SF.R[V.role[q]]}</i><i class="oh">${cnt(q)}</i>`})),
    mid:`<div class="chips tnc"><span class="chip tns${V.tr>=0?' on':''}"><small>切り札</small><b>${V.tr<0?'？':V.tr<4?SC(V.tr):'なし'}</b><small>市長が決める</small></span></div>${ph==='role'?`<p class="tnp">${my?'あなたの役を選びます':nm(V.turn)+'が役を選んでいます'}</p>`:ph==='trump'?`<p class="tnp">${my?'切り札を決めます':nm(V.turn)+'（市長）が切り札を決めています'}</p>`:trk(V,me)}`,
    low:meRow(me,`<span>あなた</span>${ro>=0?`<span class="mkr">${SF.R[ro]}</span>`:V.jk===me?'<span>ジョーカー持ち</span>':''}<span>${num(V.tot[me],'点')}</span>${ro>=0?`<span>${cnt(me)}</span>`:''}<span class="hn">${ro<0?'':ro===0?'Q・Jを取る。強盗の10と、逃したKは減点':ro===1?'Kを取る':'10を取る'}</span>`),
    msg:!my?(ph==='trick'?nm(V.win)+'が取りました':''):ph==='role'?'役を選ぶ':ph==='trump'?'切り札にするマークを選ぶ':ph==='play'?V.trick.length?SF.lead(V.trick)>=0&&h.some(c=>c<52&&suit(c)===SF.lead(V.trick))?`${FD.SU[SF.lead(V.trick)]}かジョーカーを出す`:'どの札を出してもいい':'好きな札から始める':'',
    btns:my&&ph==='role'?free.map(r=>btn('r:'+r,`${SF.R[r]}<small>${SFW[r]}</small>`)).join(''):my&&ph==='trump'?range(4,k=>btn('s:'+k,`<span class="su u${k}">${FD.SU[k]}</span>`)).join('')+btn('s:4','なし'):my&&ph==='play'?btn('go','出す','pri',s.c==null):'',hand:hd(h,s,L)}},
  on(V,me,s,a,v){if(a==='r')return{t:'role',r:+v};if(a==='s')return{t:'trump',s:+v};return on1(V,me,s,a,v)},
  tip(V,me,s,a){if(a.t==='role')return[SF.R[a.r],'r:'+a.r];if(a.t==='trump')return[a.s<4?FD.SN[a.s]:'切り札なし','s:'+a.s];return tip1(V,me,s,a)},
  sum(V,me){const S=V.sum;return{t:`この回は ${S.d[me]}点`,sub:'',h:table(V,['','役','Q・J','K','10','この回','合計'],range(3).sort((a,b)=>V.tot[b]-V.tot[a]).map(q=>({me:q===me,c:[nm(q),SF.R[S.role[q]],S.role[q]===0?S.qj[q]+'枚':'',S.role[q]===1?S.k[q]+'枚':'',S.role[q]===2?S.t[q]+'枚':'',S.d[q]+'点',V.tot[q]+'点']})))+(V.over?'':`<p class="nt">だれかが${V.o.goal}点に届くまで続けます</p>`)}}};
})();
