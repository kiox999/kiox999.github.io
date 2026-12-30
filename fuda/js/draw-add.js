/* 六百間・スコパの画面 */
(function(){
'use strict';
const FD=globalThis.FD,{suit,rank,range,sum,card,btn,env,UI,month}=FD,{hand,seats,num,who,table,sg,ruleS,SC,nm,capt,fieldH,hanaMsg,hanaBtn,hanaHand,hanaOn}=FD.uh;
const cn=FD.cname,meRow=(me,h)=>`<div class="me-row" data-z="s${me}">${h}</div>`;

/* ---- 六百間 ---- */
const RP=FD.rp,kind=FD.hana.kind;
UI.roppyaku={cw:72,draw(V,me,s){const pt=q=>sum(V.cap[q].map(RP.PT)),yk=q=>RP.yaku(V.cap[q]),oth=V.cap.filter((_,i)=>i!==me).flat(),mine=V.cap[me],Y=yk(me),rain=mine.some(c=>month(c)===10);
  /* 自分の役の進み具合。あと1枚のものと、できたもの。柳を取って流れた役は赤で出す */
  const pr=Y.L.map(y=>`<span class="chip done">${y[0]} ${y[1]}</span>`).concat(Y.lost.map(t=>`<span class="chip red">${t} 雨流れ</span>`),RP.RY.filter(([t,,a])=>!Y.L.some(y=>y[0]===t)&&!Y.lost.includes(t)&&!(rain&&RP.RAIN.includes(t))&&a.filter(c=>mine.includes(c)).length===a.length-1&&!a.some(c=>oth.includes(c))).map(([t,,a])=>`<span class="chip">${t} ${a.length-1}/${a.length}</span>`),(n=>n>3&&n<7?[`<span class="chip">短冊 ${n}/7</span>`]:[])(mine.filter(c=>kind(c)===2).length)).slice(0,5).join('');
  const st=q=>`${num(V.tot[q]+pt(q)+yk(q).p,'点')}・手札${ruleS(V,q)}`,ys=q=>yk(q).L.map(y=>y[0]).join('・');
  const row=(q,h)=>`<div class="${q===me?'koi-me':'koi-op'}"><div class="seat${V.turn===q&&V.phase!=='end'?' on':''}" data-z="s${q}"><b>${nm(q)}</b><span>${h}${q!==me&&ys(q)?'・'+ys(q):''}</span></div>${capt(V.cap[q],'cap'+q,V.hot)}</div>`;
  return{top:`${V.o.goal}点`,seats:V.n===2?row(1-me,st(1-me)):seats(V,q=>({on:V.turn===q&&V.phase!=='end',t:st(q),h:(ys(q)?`<i class="cnt">${ys(q)}</i>`:'')+`<div data-z="cap${q}"></div>${V.cap[q].length?`<button type="button" class="seatb" data-a="cap:${q}" aria-label="${nm(q)}が取った札を見る"></button>`:''}`})),
    mid:fieldH(V,s),low:row(me,`${num(V.tot[me]+pt(me)+Y.p,'点')}`)+`<div class="chips">${pr}</div>`,msg:hanaMsg(V,s),btns:hanaBtn(V,s),hand:hanaHand(V,s)}},
  on:hanaOn,sum(V,me){const S=V.sum,w=S.inst>=0?S.inst:S.w;return{t:S.inst>=0?(w===me?'あなたの勝ち':nm(w)+'の勝ち'):w===me?'この回はあなた':'この回は'+nm(w),sub:S.inst>=0?S.y[w].find(y=>y[1]===600)[0]+'で、その場で勝ち':'',
    h:(S.rest.length?`<p>場に残った札は、鬼札を使った${nm(S.by)}のもの</p>`:'')+table(V,['','札','役','この回','合計'],range(V.n).sort((a,b)=>S.d[b]-S.d[a]).map(q=>({me:q===me,c:[nm(q),S.pt[q],(S.y[q].map(y=>`${y[0]}${y[1]}`).concat(S.lost[q].map(t=>`<s>${t}</s>`)).join('・'))||'−',S.d[q],V.tot[q]+'点']})))}}};

/* ---- スコパ ---- */
const SP=FD.scopa,same=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x)),tog=(L,v)=>{const i=L.indexOf(v);i<0?L.push(v):L.splice(i,1)};
const play=(V,s)=>{const O=SP.caps(V.table,s.c),t=s.t||[];if(!O.length)return{t:'play',c:s.c,take:[]};const m=O.find(o=>same(o,t));return m?{t:'play',c:s.c,take:m}:null};
UI.scopa={cw:92,draw(V,me,s){const h=V.hand[me],my=V.phase==='play'&&V.turn===me,O=my&&s.c!=null?SP.caps(V.table,s.c):[],any=new Set(O.flat()),sel=s.t||[],out=V.out,ts=sum(V.table.map(SP.sv));
  const st=q=>`手札${ruleS(V,q)}・${V.cap[q].length}枚・<span class="r">♦</span>${V.cap[q].filter(c=>suit(c)===2).length}${V.sw[q]?`・スコパ${V.sw[q]}`:''}`;
  const oc=out?card(out.c,{f:'s'+out.s,cls:'hot'}):'',cw=Math.min(env.hana?70:96*env.big,(Math.min(env.TW,760)-70)/Math.max(4.6,Math.min(7,V.table.length+1.4)),env.H*.15);
  return{top:`${V.o.goal}点`,seats:seats(V,q=>({on:V.turn===q&&V.phase==='play',t:st(q),h:`<i class="cnt">${V.tot[q]}点</i>`})),
    mid:`<div class="scp" style="--cw:${cw.toFixed(1)}px"><div class="deck" data-z="deck">${V.deck?card(null,{k:'dk'}):'<span class="c slot"></span>'}<small>${V.deck}</small></div><div class="sct">${V.table.map(c=>{const on=out&&out.t[0]===c,ok=my&&any.has(c);return(on?'<span class="lay">':'')+card(c,{a:ok?'to:'+c:'',f:'last',cls:(sel.includes(c)&&ok?'up glow ':ok?'glow ':my&&s.c!=null?'fade ':'')+(out&&out.t.includes(c)?'hot':'')})+(on?oc+'</span>':'')}).join('')}${out&&!out.t.length?oc:''}${!V.table.length&&!out?'<span class="c slot"></span>':''}</div></div>
      <div class="chips"><span class="chip">場の合計 ${ts}</span><span class="chip">J＝8　Q＝9　K＝10</span></div>`,
    low:meRow(me,`<span>あなた</span><span>${num(V.cap[me].length,'枚')}</span><span><span class="r">♦</span>${V.cap[me].filter(c=>suit(c)===2).length}</span>${V.sw[me]?`<span>スコパ${V.sw[me]}</span>`:''}<span class="hn">${V.tot[me]}点</span>`),
    msg:my?s.c==null?'出す札を選ぶ':!O.length?'取れる札がない。場に置く':O.length===1?`${O[0].map(cn).join('と')}が取れる`:O[0].length===1?'どちらを取る？':`足して${SP.sv(s.c)}になる札を選ぶ`:V.phase==='play'?who(V,V.turn):'',
    btns:my&&s.c!=null?btn('go',O.length?'取る':'置く','pri',!play(V,s)):'',
    hand:hand(h,c=>card(c,{a:my?'c:'+c:'',f:'deck',cls:s.c===c?'up':my&&SP.caps(V.table,c).length?'can':''}),{fit:4,max:104})}},
  on(V,me,s,a,v){v=+v;if(a==='c'){const O=SP.caps(V.table,v);if((env.quick||s.c===v)&&O.length<2)return{t:'play',c:v,take:O[0]||[]};s.c=s.c===v?null:v;s.t=O.length===1?O[0].slice():[];return}
    if(a==='to'){s.t=s.t||[];tog(s.t,v);return play(V,s)&&SP.caps(V.table,s.c).length>1?play(V,s):undefined}if(a==='go')return play(V,s)||undefined},
  tip(V,me,s,a){s.c=a.c;s.t=a.take.slice();return[a.take.length?`${cn(a.c)}で${a.take.map(cn).join('・')}を取る`:`${cn(a.c)}を置く`,'go']},
  sum(V,me){const S=V.sum,o=(k,q)=>S.w[k]===q?'<b>○</b>':'−',top=Math.max(...S.d),W=range(V.n).filter(q=>S.d[q]===top);return{t:W.length>1?'この回は引き分け':W[0]===me?'この回はあなた':'この回は'+nm(W[0]),
    h:(S.rest.length&&S.by>=0?`<p>場に残った札は、最後に取った${nm(S.by)}のもの</p>`:'')+table(V,['','枚数','♦','7♦','プリミエラ','スコパ','この回','合計'],range(V.n).sort((a,b)=>V.tot[b]-V.tot[a]).map(q=>({me:q===me,c:[nm(q),S.cards[q]+(S.w[0]===q?' <b>○</b>':''),S.ori[q]+(S.w[1]===q?' <b>○</b>':''),o(2,q),S.pr[q]+(S.w[3]===q?' <b>○</b>':''),S.sw[q]||'−',sg(S.d[q]),V.tot[q]+'点']})))}}};
})();
