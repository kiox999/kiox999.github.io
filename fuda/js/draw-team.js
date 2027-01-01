/* スペード・ゴニンカンの画面 */
(function(){
'use strict';
const FD=globalThis.FD,{suit,rank,range,sum,card,btn,env,UI}=FD,{hand,seats,num,who,table,sg,SC,nm}=FD.uh,TR=FD.trk,cn=FD.cname,mi=x=>sg(x).replace('-','−');
const meRow=(me,h)=>`<div class="me-row" data-z="s${me}">${h}</div>`;
/* 5人のときは、せまい画面でも名前が隠れないように置く */
const X5=[[50,76],[11,50],[31,24],[69,24],[89,50]];
const trk=(V,me)=>{const n=V.n,sm=n===5&&env.W<520;return`<div class="tw5"><div class="trick t4 tx${n}"${sm?' style="--cw:min(60px,var(--cx))"':''}>${V.trick.map(x=>{const k=(x.s-me+n)%n,a=k/n*2*Math.PI,p=sm?X5[k]:[50-36*Math.sin(a),50+26*Math.cos(a)];return`<div class="tk" style="left:${p[0].toFixed(1)}%;top:${p[1].toFixed(1)}%">${card(x.c,{f:'s'+x.s,cls:V.phase==='trick'&&V.win===x.s?'hot':''})}<small>${nm(x.s)}</small></div>`}).join('')}</div></div>`};
const hd=(h,s,L)=>hand(h,c=>card(c,{a:L?(L.includes(c)?'c:':'no:')+c:'',cls:(s.c===c?'up ':'')+(L&&!L.includes(c)?'fade':'')}));

/* ---- スペード ---- */
UI.spades={cw:84,why:V=>V.trick.length?`${FD.SU[suit(V.trick[0].c)]}を持っているので、${FD.SU[suit(V.trick[0].c)]}を出します`:'♠は、切り札として1度出るまで、最初には出せません',
  draw(V,me,s){const ph=V.phase,E=ph==='end',my=ph==='play'&&V.turn===me,bi=ph==='bid'&&V.turn===me,pal=(me+2)%4,L=my?TR.legal(V,me):null,T=V.trick,w=me%2;if(!bi)s.n=null;
    const B=x=>V.bid[x]===0?'ニル':V.bid[x]+'組',st=q=>V.bid[q]==null?'':`<i class="oh${V.bid[q]===0?V.got[q]?' ov':' ok':V.got[q]>=V.bid[q]?' ok':''}">${ph==='bid'?B(q):V.bid[q]===0?'ニル'+(V.got[q]?'失敗':''):`${V.got[q]}／${V.bid[q]}組`}</i>`;
    const tm=w=>{const q=[w,w+2].filter(q=>V.bid[q]!==0);return[sum(q.map(x=>V.got[x])),sum(q.map(x=>V.bid[x]||0))]},[a,b]=tm(w),[c,d]=tm(1-w),all=sum(V.bid.filter(x=>x!=null));
    return{top:V.o.goal+'点先取',seats:seats(V,q=>({on:!E&&ph!=='trick'&&V.turn===q,t:`${q===pal?'<u>味方</u>・':''}${num(V.tot[q],'点')}`,h:st(q)})),
      mid:ph==='bid'?`<div class="chips"><span class="chip done">切り札 ${SC(0)}</span>${V.o.bag?`<span class="chip">取りすぎ こちら${V.bags[w]}・相手${V.bags[1-w]}</span>`:''}</div>${bi?`<div class="ohb"><p class="ph">何組取れそう？${V.bid[pal]!=null?`（味方は${B(pal)}）`:''}</p><div class="ohn sp7" role="group" aria-label="取る組の数">${range(14,n=>n||V.o.nil?`<button type="button" data-a="n:${n}" class="${s.n===n?'on':''}${n?'':' nil'}" aria-pressed="${s.n===n}">${n||'ニル'}</button>`:'').join('')}</div>${V.o.nil?'<small>ニルは「1組も取らない」</small>':''}</div>`:`<p class="ph">宣言の合計 ${all}組</p>`}`
        :`<div class="chips"><span class="chip done">切り札 ${SC(0)}</span><span class="chip${a>=b?' now':''}">こちら ${num(a)}／${b}組</span><span class="chip">相手 ${num(c)}／${d}組</span></div>${trk(V,me)}`,
      low:meRow(me,`<span>あなた</span>${st(me)}<span>${num(V.tot[me],'点')}</span>${ph==='bid'||E?'':`<span class="hn">${V.bid[me]===0&&!V.got[me]?'1組も取らない':a<b?`2人であと${b-a}組`:'達成。もう取らなくていい'}</span>`}`),
      msg:my?T.length?V.hand[me].some(c=>suit(c)===suit(T[0].c))?`${FD.SU[suit(T[0].c)]}を出す`:'何を出してもいい':L.length<V.hand[me].length?'♠以外の札から始める':'好きな札から始める':ph==='trick'?nm(V.win)+'が取りました':E||bi?'':who(V,V.turn),
      btns:bi?btn('bid','決める','pri',s.n==null):my?btn('go','出す','pri',s.c==null):'',hand:hd(V.hand[me],s,L)}},
  on(V,me,s,a,v){if(a==='n'){s.n=+v;return}if(a==='bid'&&s.n!=null)return{t:'bid',n:s.n};if(a==='c'){v=+v;if(s.c===v||env.quick)return{t:'play',c:v};s.c=v;return}if(a==='go'&&s.c!=null)return{t:'play',c:s.c}},
  tip(V,me,s,a){if(a.t==='bid'){s.n=a.n;return[a.n?a.n+'組':'ニル','bid']}s.c=a.c;return[cn(a.c),'go']},
  sum(V,me){const S=V.sum,w=me%2,x=S.r[w],D=i=>S.r[i].d+S.pen[i],nil=i=>S.r[i].nil.map(([q,ok])=>`${nm(q)}のニル${ok?'成功 ＋100':'失敗 −100'}`),pn=i=>S.pen[i]?[`取りすぎ10組 −100`]:[],L=[0,1].flatMap(i=>nil(i).concat(pn(i).map(t=>(i===w?'こちら：':'相手：')+t)));
    return{t:`${mi(D(w))}点`,sub:x.b?x.g>=x.b?'宣言どおり！':`${x.b-x.g}組たりない`:'',h:(L.length?`<p>${L.join('<br>')}</p>`:'')+table(V,['','宣言','取った','取りすぎ','この回','合計'],[w,1-w].map(i=>({me:i===w,c:[i===w?`あなたと${nm((me+2)%4)}`:`${nm((me+1)%4)}と${nm((me+3)%4)}`,S.r[i].b,S.r[i].g,S.r[i].bg,mi(D(i)),V.tot[i]+'点']})))}}};

/* ---- ゴニンカン ---- */
const K=FD.kan,KN={k:'関係の勝ち',m:'無関係の勝ち',s:'スコンク！',g:'逆スコンク！',j:'じゅうろく達成！',gj:'逆じゅうろく達成！',jx:'じゅうろく失敗',gjx:'逆じゅうろく失敗'};
UI.gonin={cw:78,why(V,me){const h=V.hand[me],J=h.includes(K.JK);if(J&&V.tn===8)return'最後の回には出せないので、ここでジョーカーを出します';if(J&&!V.tn&&!V.trick.length)return'ジョーカーは、最初の回には出せません';return V.trick.length?`${FD.SU[K.ls(V)]}を持っているので、${FD.SU[K.ls(V)]}を出します`:''},
  draw(V,me,s){const ph=V.phase,E=ph==='end',mt=V.turn===me,my=ph==='play'&&mt,h=V.hand[me],T=V.trick,L=my?K.legal(V,me):null,kn=V.kan.includes(me),ls=K.ls(V),N=K.need(V),M=17-N,jl=my&&!T.length&&s.c===K.JK;if(!jl)s.js=null;if(ph!=='call')s.su=null;
    const[a,b]=V.got,sus=(k,v)=>`<div class="sus" role="group" aria-label="マーク">${range(4,x=>`<button type="button" class="${v===x?'on':''}" data-a="${k}:${x}" aria-pressed="${v===x}">${SC(x)}</button>`).join('')}</div>`,pal=V.kan.find(q=>q!==me);
    const bar=V.tr>=0?`<div class="chips"><span class="chip done">切り札 ${SC(V.tr)}</span><span class="chip${kn?' now':''}">関係 ${num(a)}／${V.ju?16:N}枚</span><span class="chip${kn?'':' now'}">無関係 ${num(b)}／${V.ju?16:M}枚</span>${V.ju?'<span class="chip red">じゅうろく</span>':''}</div>`:'';
    let mid=bar,msg='',btns='';
    if(ph==='show'){mid+=`<div class="set kls">${[[V.kA,V.tr*13],[V.kJ,K.JK]].map(([q,c])=>`<span>${card(c,{k:''})}<small>${nm(q)}</small></span>`).join('')}</div>`;msg=kn?`あなたは「関係」。味方は${nm(pal)}`:`あなたは「無関係」。${V.kan.map(nm).join('と')}を止める`}
    else if(ph==='call'){mid=`<p class="ph">${V.no}戦目。絵札${N}枚で関係の勝ち</p>`+(mt?sus('su',s.su):'');msg=mt?'切り札を決める':nm(V.turn)+'が切り札を決めています';btns=mt?btn('call','決める','pri',s.su==null):''}
    else if(ph==='ju'){mid+=`<p class="ph">相手はまだ絵札0枚</p>`;msg=mt?`16枚ぜんぶに挑む？　成功で${kn?'＋9':'＋16'}、失敗で${kn?'−16':'−32'}`:nm(V.turn)+'が考えています';btns=mt?btn('ju','挑む')+btn('no',kn?'ここで終わる（＋2）':'ここで終わる（＋3）','pri'):''}
    else{mid+=jl?`<p class="ph">どのマークを出させる？</p>${sus('js',s.js)}`:trk(V,me);msg=my?jl?'マークを選んで出す':T.length?h.some(c=>c!==K.JK&&suit(c)===ls)?`${FD.SU[ls]}を出す`:L.length===1&&L[0]===K.JK?'ジョーカーを出す':'何を出してもいい':'好きな札から始める':ph==='trick'?nm(V.win)+'が取りました':ph==='play'?(T.length&&T[0].c===K.JK?`${FD.SU[V.js]}を出す回。`:'')+who(V,V.turn):'';btns=my?btn('go','出す','pri',s.c==null||jl&&s.js==null):''}
    return{top:`${V.round}／${V.o.len}回・${V.no}戦目`,seats:seats(V,q=>({on:['play','call','ju'].includes(ph)&&V.turn===q,t:num(V.tot[q],'点'),h:V.kan.includes(q)?'<i class="cnt role">関係</i>':''})),mid,
      low:meRow(me,`<span>あなた</span><span>${kn?'関係':'無関係'}</span><span>${num(V.tot[me],'点')}</span>${E||ph==='call'||ph==='ju'?'':`<span class="hn">${V.ju?'絵札を1枚も取られない':`あと${Math.max(0,kn?N-a:M-b)}枚で勝ち`}</span>`}`),msg,btns,hand:hd(h,s,L)}},
  on(V,me,s,a,v){if(a==='su'){s.su=+v;return}if(a==='js'){s.js=+v;return}if(a==='call'&&s.su!=null)return{t:'call',su:s.su};if(a==='ju')return{t:'ju',go:true};if(a==='no')return{t:'ju',go:false};const jl=c=>c===K.JK&&!V.trick.length;
    if(a==='c'){v=+v;if((s.c===v||env.quick)&&!jl(v))return{t:'play',c:v};s.c=v;return}if(a==='go'&&s.c!=null)return jl(s.c)?s.js==null?undefined:{t:'play',c:s.c,su:s.js}:{t:'play',c:s.c}},
  tip(V,me,s,a){if(a.t==='call'){s.su=a.su;return[FD.SN[a.su],'call']}if(a.t==='ju')return a.go?['挑む','ju']:['ここで終わる','no'];s.c=a.c;if(a.su!=null)s.js=a.su;return[cn(a.c)+(a.su!=null?`で、${FD.SN[a.su]}を出させる`:''),'go']},
  sum(V,me){const S=V.sum,x=S.d[me],go=S.win&&S.no<3;return{t:KN[S.how],sub:`${mi(x)}点`,h:`<p>${S.no}戦目　関係 ${S.got[0]}枚・無関係 ${S.got[1]}枚${S.win&&S.no===3?'<br>3連勝のおまけ ＋1':''}${S.rs?'<br>この回の点は帳消しにして、数えなおし':''}${go?`<br>同じ組で${S.no+1}戦目へ`:''}</p>`+table(V,['','','今回','合計'],range(5).sort((a,b)=>V.tot[b]-V.tot[a]).map(q=>({me:q===me,c:[nm(q),V.kan.includes(q)?'関係':'無関係',mi(S.d[q]),V.tot[q]+'点']})))}}};
})();
