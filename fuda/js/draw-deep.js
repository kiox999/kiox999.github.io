/* 闘地主・クリベッジ・ドゥラーク・八八の画面 */
(function(){
'use strict';
const FD=globalThis.FD,{suit,rank,range,sum,card,btn,env,UI}=FD,{hand,seats,num,who,table,sg,ruleS,SC,nm,capt,fieldH,hanaMsg,hanaBtn,hanaHand,hanaOn}=FD.uh;
const cn=FD.cname,meRow=(me,h)=>`<div class="me-row" data-z="s${me}">${h}</div>`,slot='<span class="c slot"></span>',tog=(L,v)=>{const i=L.indexOf(v);i<0?L.push(v):L.splice(i,1)};

/* ---- 闘地主 ---- */
const DZ=FD.dou,jk=c=>c===52?'jkb ':c===53?'jks ':'';
UI.dou={cw:76,draw(V,me,s){const h=V.hand[me],E=V.phase==='end',my=V.phase==='play'&&V.turn===me,bi=V.phase==='bid'&&V.turn===me;s.x=(s.x||[]).filter(c=>h.includes(c));const L=V.last,t=s.x.length?DZ.cls(s.x):null,ok=t&&DZ.beats(t,L&&L.t),any=my&&(!L||DZ.gen(h,L.t).length>0),dz=V.phase!=='bid',bd=q=>dz&&V.lord===q?'<u class="dzb">地主</u>':'';
  const act=q=>{const a=V.act[q];return E?`<div class="hc">${V.hand[q].slice(0,8).map(c=>card(c,{cls:'mini '+jk(c)})).join('')}</div>`:a==='pass'?'<i class="cnt">パス</i>':V.phase==='bid'&&V.bid[q]!=null?`<i class="cnt">${V.bid[q]?V.bid[q]+'点':'パス'}</i>`:'<i class="cnt"></i>'};
  return{top:`${V.round}／${V.o.len}回`,seats:seats(V,q=>({on:!E&&['bid','play'].includes(V.phase)&&V.turn===q,t:`${num(ruleS(V,q),'枚')}・${V.tot[q]}点`,h:bd(q)+act(q)})),
    mid:`<div class="dz"><div class="dzk"><small>${V.phase==='bid'?'地主がもらう3枚':'地主がもらった3枚'}</small><div class="set">${V.kit.map((c,i)=>card(c,{k:c==null?'kt'+i:undefined,cls:jk(c)+(V.phase==='kit'?'':'mini')})).join('')}</div></div>${dz?`<div class="pile">${L?`<div class="set dzl" style="--ov:${Math.min(.72,.42+L.c.length*.018)}">${L.c.map(c=>card(c,{f:'s'+L.s,cls:jk(c)})).join('')}</div>`:''}</div><p class="ph">${V.phase==='kit'?`${nm(V.lord)}が地主`:L?`${nm(L.s)}　${DZ.KN[L.t.k]}`:E?'':'何を出してもいい'}</p>`:''}<div class="chips">${V.top?`<span class="chip">${V.top}点</span>`:''}${V.mul>1?`<span class="chip red">×${V.mul}</span>`:''}</div></div>`,
    low:meRow(me,`<span>あなた</span>${bd(me)}<span>${num(h.length,'枚')}</span><span class="hn">${V.tot[me]}点</span>`),
    msg:bi?'地主になる？ 大きく言った人が地主':my?s.x.length?t?ok?DZ.KN[t.k]:L?`${DZ.KN[t.k]}では出せない`:'':'この組み合わせは出せない':L?any?`${DZ.KN[L.t.k]}で、もっと強い札を`:'出せる札がない':'好きな形で出す':E?'':V.phase==='flow'?`${nm(L.s)}の番に戻る`:V.phase==='kit'?'':who(V,V.turn),
    btns:bi?btn('b:0','パス')+[1,2,3].map(n=>btn('b:'+n,n+'点',n===3?'pri':'',n<=V.top)).join(''):my?(L?btn('pass','パス',any?'':'pri'):'')+btn('play','出す','pri',!ok):'',
    hand:hand(h,c=>card(c,{a:my||V.phase==='play'?'c:'+c:'',cls:jk(c)+(s.x.includes(c)?'up ':'')}),{min:30})}},
  on(V,me,s,a,v){if(a==='c'){tog(s.x,+v);return}if(a==='b')return{t:'bid',n:+v};if(a==='pass')return{t:'pass'};if(a==='play')return{t:'play',c:s.x}},
  tip(V,me,s,a){if(a.t==='bid')return[a.n?a.n+'点':'パス','b:'+a.n];if(a.t==='pass'){s.x=[];return['パス','pass']}s.x=a.c.slice();return[DZ.KN[DZ.cls(a.c).k],'play']},
  sum(V,me){const S=V.sum,w=(me===V.lord)===S.w;return{t:w?V.lord===me?'地主の勝ち！':'農民の勝ち！':'負け',sub:`${V.top}点${V.mul>1?`×${V.mul}倍`:''}${S.sp?'（一方的な勝ちで2倍）':''}`,h:table(V,['','','この回','合計'],range(3).sort((a,b)=>V.tot[b]-V.tot[a]).map(q=>({me:q===me,c:[nm(q),q===V.lord?'地主':'農民',sg(S.d[q]),V.tot[q]]})))}}};

/* ---- クリベッジ ---- */
const CB=FD.crib;
/* 盤：10点ごとに区切った穴を、2色のピンが前後して進む */
const peg=(V,me)=>{const G=V.o.goal,R=G>61?4:2,N=30,W=N*10+R0,HH=R*38+10;const at=(p,k)=>{if(p<1)return[8,k];const i=p-1,r=Math.min(R-1,i/N|0),x=i-r*N;return[R0+4+x*10+(x/5|0)*0,k+r*38]};let s='';for(let r=0;r<R;r++)for(let k=0;k<2;k++)for(let i=0;i<N;i++){const p=r*N+i+1;if(p>=G)break;const[x,y]=at(p,17+k*12);s+=`<circle cx="${x}" cy="${y}" r="2.1" fill="#3a2110"/>`}
  for(let r=0;r<R;r++)s+=range(5,i=>`<path d="M${R0+59.5+i*50} ${6+r*38}v31" stroke="#5a3517" stroke-width=".8"/>`).join('')+range(3,i=>`<text x="${R0+94+i*100}" y="${8+r*38}" font-size="10" text-anchor="middle" fill="#ffe9c0">${(r*3+i+1)*10}</text>`).join('');
  const f=at(G,17);f[0]=R0+N*10+6;f[1]=23+(R-1)*38;s+=`<circle cx="${f[0]}" cy="${f[1]}" r="6" fill="none" stroke="#ffd23e" stroke-width="2"/>`;
  [me,1-me].forEach((q,k)=>[V.bk[q],V.tot[q]].forEach((p,j)=>{const[x,y]=p>=G?f:at(p,17+k*12);const c=['#ffd23e','#8fd0ff'][k];s+=`<g opacity="${j?1:.6}"><circle cx="${x}" cy="${y}" r="${j?4.6:3.2}" fill="${c}" stroke="#23130a" stroke-width="1.1"/></g>`}));
  return`<svg class="cbb" viewBox="0 0 ${W+14} ${HH}" role="img" aria-label="あなた${V.tot[me]}点、相手${V.tot[1-me]}点。${G}点でゴール"><rect width="${W+14}" height="${HH}" rx="9" fill="#8a552b"/><rect x="2" y="2" width="${W+10}" height="${HH-4}" rx="7" fill="none" stroke="#b98049" stroke-width="1.4"/>${s}</svg>`},R0=12;
UI.cribbage={cw:76,why:()=>'31を超えてしまいます',draw(V,me,s){const op=1-me,E=V.phase==='end',lay=V.phase==='lay'&&!V.sel[me],my=V.phase==='peg'&&V.turn===me,h=V.hand[me];s.x=(s.x||[]).filter(c=>h.includes(c));const pg=['peg','reset'].includes(V.phase),cb=n=>typeof V.crib==='number'?V.crib:4,ls=V.lst;
  return{top:`${V.o.goal}点`,seats:seats(V,q=>({on:V.phase==='lay'?!V.sel[q]:V.phase==='peg'&&V.turn===q,t:`${num(V.tot[q],'点')}・${ruleS(V,q)}枚${V.dl===q?'・<u>親</u>':''}`})),fix:1,
    mid:`<div class="cbw" style="--cw:${Math.min(70*env.big,(env.TW-90)/5.2,env.H*(env.H<700?.082:.095)).toFixed(1)}px">${peg(V,me)}<div class="cbm"><div class="cbs">${V.cut!=null?card(V.cut,{f:'deck'}):`<span data-z="deck">${card(null,{k:'dk'})}</span>`}<small>${V.cut!=null?'めくった札':'山札'}</small></div><div class="cbp">${pg?`<div class="set" data-z="pile">${V.run.map((c,i)=>card(c,{f:'s'+V.by[i],cls:V.by[i]===me?'mi':'yo'})).join('')||slot}</div><b class="cbc">${V.cnt}<small>／31</small></b>`:''}<p class="ph">${ls?`${nm(ls.s)}　${ls.L.map(x=>x[0]).join('・')} <strong>＋${ls.n}</strong>`:''}</p></div><div class="cbs">${cb()?`<div class="set">${range(cb(),i=>card(null,{k:'cr'+i}))}</div>`.replace(/,(?=<span)/g,''):slot}<small>クリブ（${nm(V.dl)}）</small></div></div></div>`,
    low:meRow(me,`<span>あなた</span><span>${num(V.tot[me],'点')}</span>${V.dl===me?'<span class="hn">親</span>':''}`),
    msg:lay?V.dl===me?'2枚を、自分のクリブへ':'2枚を、相手のクリブへ':V.phase==='lay'?'相手が選んでいます':my?V.cnt?`いま${V.cnt}。31を超えない札を出す`:'好きな札から出す':V.phase==='reset'?'0から数えなおし':V.phase==='peg'?who(V,V.turn):'',
    btns:lay?btn('lay','クリブへ','pri',s.x.length!==2):my?btn('go','出す','pri',s.c==null):'',
    hand:hand(h,c=>{const ok=CB.v(c)+V.cnt<=31;return card(c,{a:lay||my&&ok?'c:'+c:my?'no:'+c:'',cls:(s.x.includes(c)||s.c===c?'up ':'')+(my&&!ok?'fade':'')})})}},
  on(V,me,s,a,v){if(a==='c'){v=+v;if(V.phase==='lay'){tog(s.x,v);if(s.x.length>2)s.x.shift();return}if(s.c===v||env.quick)return{t:'play',c:v};s.c=v;return}if(a==='lay')return{t:'lay',c:s.x};if(a==='go')return{t:'play',c:s.c}},
  tip(V,me,s,a){if(a.t==='lay'){s.x=a.c.slice();return[a.c.map(cn).join('と'),'lay']}s.c=a.c;return[cn(a.c),'go']},
  sum(V,me){const S=V.sum;return{t:S.w>=0?'':'手札の点',h:`<div class="cbr">${S.P.map(p=>`<div class="${p.s===me?'me':''}"><b>${nm(p.s)}${p.b?'のクリブ':'の手札'}<strong>＋${p.p}</strong></b><div class="set">${p.h.map(c=>card(c,{cls:'mini'})).join('')}<i>＋</i>${card(V.cut,{cls:'mini'})}</div><small>${p.L.map(x=>`${x[0]} ${x[1]}`).join('、')||'点になる組なし'}</small></div>`).join('')}</div><p class="nt">あなた ${V.tot[me]}点　${nm(1-me)} ${V.tot[1-me]}点</p>`}}};

/* ---- ドゥラーク ---- */
const DU=FD.dur;
UI.durak={cw:78,why(V){return V.phase==='def'?`${FD.SU[suit(V.tb[V.tb.length-1].a)]}のもっと強い札か、切り札で守ります`:'場に出ている数字だけ足せます'},draw(V,me,s){const h=V.hand[me],E=V.phase==='end',my=V.turn===me&&['atk','def','add'].includes(V.phase),L=!my?[]:V.phase==='atk'?h:V.phase==='add'?DU.can(V,me):h.filter(c=>DU.kills(V,c,V.tb[V.tb.length-1].a)),out=V.fin.includes(me);
  const n=Math.max(V.tb.length,1),col=n>4||env.W<700&&n>3?3:n,row=Math.ceil(n/col),cw=Math.min(96*env.big,(Math.min(env.TW,760)-122-14*(col-1))/col/1.3,(env.H-(env.W>1000?520:env.H<700?430:480))/row/1.75);
  const role=q=>V.phase==='end'||V.fin.includes(q)?'':V.dfn===q?'<u class="dzb df">守り</u>':V.atk===q?'<u class="dzb">攻め</u>':'';
  return{top:'',seats:seats(V,q=>({on:!E&&V.turn===q&&V.phase!=='clear',dim:V.fin.includes(q),t:V.fin.includes(q)?`${V.fin.indexOf(q)+1}番目にぬけた`:num(ruleS(V,q),'枚'),h:role(q)})),fix:1,
    mid:`<div class="dur"><div class="dud"><div class="dut">${V.deck?card(V.tc,{cls:'tr',k:'tc'}):''}${V.deck>1?`<span data-z="deck">${card(null,{k:'dk'})}</span>`:''}</div><small>${V.deck?`山札 ${V.deck}`:'山札なし'}</small><span class="chip done">切り札 ${SC(V.su)}</span></div><div class="dub" style="--col:${col};--cw:${Math.max(38,cw).toFixed(1)}px">${V.tb.length?V.tb.map(x=>`<span class="dup">${card(x.a,{f:'s'+x.s,cls:x.d==null&&V.phase!=='clear'?'hot':''})}${x.d!=null?card(x.d,{f:'s'+V.dfn}):''}</span>`).join(''):`<p class="ph">${E?'':`${nm(V.atk)} → ${nm(V.dfn)}`}</p>`}</div></div>`,
    low:meRow(me,`<span>あなた</span>${role(me)}<span>${out?`${V.fin.indexOf(me)+1}番目にぬけた`:num(h.length,'枚')}</span>`),
    msg:my?V.phase==='atk'?`${nm(V.dfn)}を攻める札を1枚`:V.phase==='add'?V.tk?'引き取る人に、もっと渡せる':'場と同じ数字を足せる':L.length?s.c!=null?'':'光っている札で守れる':'守れる札がない':V.phase==='clear'?V.res==='take'?`${nm(V.dfn)}が引き取り`:`${nm(V.dfn)}が守りきった`:E?'':who(V,V.turn),
    btns:my?(V.phase==='def'?btn('take','引き取る',L.length?'':'pri'):V.phase==='add'?btn('pass',V.tk?'渡さない':'足さない'):'')+(L.length?btn('go',V.phase==='def'?'守る':V.phase==='atk'?'攻める':'足す','pri',s.c==null):''):'',
    hand:hand(h,c=>card(c,{a:my?(L.includes(c)?'c:':'no:')+c:'',f:'deck',cls:(s.c===c?'up ':'')+(my?L.includes(c)?V.phase!=='atk'&&s.c!==c?'can':'':'fade':'')+(suit(c)===V.su?' tru':'')}))}},
  on(V,me,s,a,v){if(a==='c'){v=+v;if(s.c===v||env.quick)return{t:'play',c:v};s.c=v;return}if(a==='go')return{t:'play',c:s.c};if(a==='take'||a==='pass')return{t:a}},
  tip(V,me,s,a){if(a.t==='take')return['引き取る','take'];if(a.t==='pass')return['足さない','pass'];s.c=a.c;return[cn(a.c),'go']},sum(){return{t:'',h:''}}};

/* ---- 八八 ---- */
const HH=FD.hachi,K=HH.kan,kk=n=>(n>0?'＋':'')+K(n);
UI.hachi={cw:66,draw(V,me,s){const E=V.phase==='end',pt=q=>sum(V.cap[q].map(c=>FD.hana.PT[FD.hana.kind(c)])),mb=V.mul>1?`<span class="chip red">${V.mul>2?'絶場':'大場'} ×${V.mul}</span>`:'<span class="chip">小場</span>',Y=V.phase==='koi'&&V.turn===me?HH.dk(V.cap[me]):null,tn=q=>V.te[q].map(t=>t[0]).join('・'),h=x=>V.cap[me].includes(x),gone=x=>V.cap.some((c,q)=>q!==me&&c.includes(x));
  const pr=[['四光',[0,8,28,44]],['赤短',[1,5,9]],['青短',[21,33,37]]].map(([t,a])=>{const n=a.filter(h).length;return n&&!a.some(gone)&&(n>1||a.length<4)?`<span class="chip${n===a.length?' done':''}">${t} ${n}／${a.length}</span>`:''}).join(''),ts=V.cap[me].filter(c=>FD.hana.kind(c)===2&&c!==42).length;
  const te=V.phase==='te';
  return{top:`${V.round}月／${V.o.len}`,seats:seats(V,q=>({on:V.turn===q&&!E&&!te,t:`${num(pt(q),'点')}・${ruleS(V,q)}枚`,h:`<i class="cnt">${kk(V.tot[q])}${V.sg[q].length?'　サゲ':''}</i>${V.open[q].length&&!te&&!E?`<div class="hhv">${V.open[q].map(c=>card(c,{cls:'mini',nm:1})).join('')}</div>`:''}<div data-z="cap${q}"></div>${V.cap[q].length?`<button type="button" class="seatb" data-a="cap:${q}" aria-label="${nm(q)}が取った札を見る"></button>`:''}`})),
    mid:te?`<div class="hht"><div class="chips">${mb}</div><p class="ph">手役</p>${range(3,i=>(me+i)%3).map(q=>`<div class="hhr"><b>${nm(q)}</b>${V.te[q].length?`<span>${V.te[q].map(t=>`${t[0]} ${t[1]}貫`).join('・')}</span>`:'<span>なし</span>'}<strong>${V.td[q]?kk(V.td[q]):''}</strong>${V.te[q].length?`<div class="set">${V.open[q].map(c=>card(c,{cls:'mini',nm:1,k:'te'+c})).join('')}</div>`:''}</div>`).join('')}</div>`:fieldH(V,s),
    low:te?'':`<div class="koi-me"><div class="seat${V.turn===me&&!E&&!te?' on':''}" data-z="s${me}"><b>あなた</b><span>${num(pt(me),'点')}　${kk(V.tot[me])}${V.sg[me].length?'・<u>サゲ</u>':''}</span></div>${te?'':capt(V.cap[me],'cap'+me,V.hot)}</div>${te?'':`<div class="chips">${mb}${pr}${ts>3?`<span class="chip${ts>6?' done':''}">七短 ${ts}／7</span>`:''}</div>`}`,
    msg:Y?`<span class="yk">${Y.map(([t,p])=>`${t} ${p}貫`).join('・')}</span>`:te?'':hanaMsg(V,s),btns:Y?btn('koi:1','サゲ<small>続ける</small>')+btn('koi:0',`勝負<small>${Y.reduce((a,x)=>a+x[1],0)*V.mul}貫ずつもらう</small>`,'pri'):hanaBtn(V,s),hand:hanaHand(V,s)}},
  on:hanaOn,sum(V,me){const S=V.sum,x=S.k==='yaku';return{t:x?`${nm(S.w)}の勝負`:S.k==='四三'?'四三が出たので、ここまで':S.L&&S.L.length?S.L.map(l=>`${nm(l[0])}の${l[2]}`).join('・'):S.D[me]>0?'あなたのプラス':nm(S.w)+'がいちばん',sub:(x?S.L.map(l=>`${l[0]} ${l[1]}貫`).join('・'):'')+(V.mul>1?`　${V.mul>2?'絶場':'大場'} ×${V.mul}`:''),
    h:(x&&S.B&&S.B.length?`<p>先にサゲていた${S.B.map(nm).join('と')}が、まとめて払います</p>`:'')+table(V,['','手役',x?'出来役':'札（88点から）','この月','合計'],[me,(me+1)%3,(me+2)%3].map(q=>({me:q===me,c:[nm(q),V.td[q]?kk(V.td[q]):'−',x||S.k==='四三'?S.d[q]?kk(S.d[q]):'−':`${S.pt[q]}点<br>${kk(S.d[q])}`,kk(S.D[q]),kk(V.tot[q])]})))}}};
})();
