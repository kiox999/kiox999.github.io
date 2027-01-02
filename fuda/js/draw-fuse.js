/* 導火線の画面 */
(function(){
'use strict';
const FD=globalThis.FD,{suit,rank,range,sum,card,btn,env,UI}=FD,{hand,seats,num,who,table,sg,SC,nm}=FD.uh,F=FD.fuse,cn=FD.cname,mi=x=>sg(x).replace('-','−');
const tg=(V,q)=>V.kings[q].map(()=>'<i class="fzk">K</i>').join('')+V.claim[q].map((c,s)=>c?`<i class="fzt">${SC(s)}なし${c.g?'?':''}</i>`:'').join('');
const rope=V=>{const n=V.fuse,N=V.f0;return`<div class="fzx${env.H<560?' s':''}"><div class="fzr"><svg viewBox="0 0 50 50" aria-hidden="true"><circle cx="23" cy="27" r="19" fill="#15100c"/><path d="M11 21a14 14 0 0 1 7-7" stroke="#fff6dd" stroke-width="3" stroke-linecap="round" fill="none"/><rect x="36" y="18" width="12" height="13" rx="2" fill="#3a3029"/></svg><div>${range(N,i=>`<i class="${i<n?(i===n-1?'t ':'')+(i>=n-V.safe?'s':''):'b'}"></i>`).join('')}</div></div><p class="fzn">導火線 <b>${n}</b>枚<small>${V.safe?`次の${V.safe}枚は安全`:V.jk?'次はジョーカーかも':'ジョーカーはもうない'}</small></p></div>`};
const TX={13:'この回が終わったら投票',11:'全員、左どなりに1枚わたす'};
const S0=['市民の勝ち','爆弾魔の勝ち'];
const mate=(V,me)=>V.role.map((r,q)=>r===1&&q!==me?q:-1).filter(q=>q>=0);
UI.fuse={cw:78,
  draw(V,me,s){const ph=V.phase,E=ph==='end',al=V.alive[me],evil=V.role[me]===1,h=V.hand[me],A=F.act(V),l=V.lead,tp=F.top(V),mt=V.turn===me,my=ph==='play'&&mt&&al,T=V.trick,own=my&&l>=0&&h.some(c=>suit(c)===l),stk=my&&l>=0&&tp!=null&&suit(tp)===l,act={pass:V.pw.includes(me)&&V.ps&&V.ps[me]===null,peek:mt,defuse:V.pw.includes(me)&&V.df&&V.df[me]===null,vote:al&&V.vt&&V.vt[me]===null};
    if(ph!=='vote')s.v=null;if(!['play','pass'].includes(ph)||s.c===-1&&!stk||s.c>=0&&!h.includes(s.c))s.c=null;
    const m=mate(V,me),off=my&&l>=0&&s.c>=0&&s.c!=null&&suit(s.c)!==l,cw=Math.min(78*env.big,(env.TW-(env.W<520?46:120))/(V.n+1.25),env.H*(env.H<560?.1:.125));
    let mid,msg='',btns='';
    if(ph==='flip'){const r=rank(V.fl),x=F.isX(V.fl);mid=`${rope(V)}<div class="fzf">${card(V.fl,{k:'fl',f:'s'+V.fp,cls:'hot'})}<p class="ph">${x?(A.filter(q=>V.kings[q].length).length>1?'Kを持つ2人が出せば止まる':'止められない…'):r===12?`${nm(V.fp)}が、次の2枚をのぞく`:TX[r]}</p></div>`;msg=nm(V.fp)+'がめくった札'}
    else if(ph==='peek'){const pk=V.B[me]&&mt?V.B[me].pk:null;mid=`${rope(V)}<div class="fzf two">${pk?pk.map((c,i)=>`<span>${card(c,{k:''})}<small>${i?'その次':'次'}</small></span>`).join(''):range(Math.min(2,V.fuse),i=>card(null,{k:'pk'+i})).join('')}</div>`;msg=mt?'見えているのは、あなただけ':nm(V.turn)+'が、次の2枚を見ています';btns=mt?btn('mix','混ぜる')+btn('keep','そのまま'):''}
    else if(ph==='defuse'){mid=`${rope(V)}<div class="fzf">${card(V.fl,{k:'fl',cls:'hot'})}<p class="ph">Kを持つ人：${V.pw.map(nm).join('・')}</p></div>`;msg=act.defuse?'Kを出す？　2人が出せば止まる':V.pw.includes(me)?'相手を待っています':'Kが出そろうのを待っています';btns=act.defuse?btn('no','出さない')+btn('yes','Kを出す','pri'):''}
    else if(ph==='vote'){mid=`${rope(V)}<div class="fzv" role="group" aria-label="投票">${A.map(q=>{const on=s.v===q;return q===me?'':`<button type="button" data-a="${act.vote?'v:'+q:'v'}"${act.vote?'':' disabled'} class="${on?'on':''}" aria-pressed="${on}"><b>${nm(q)}</b><span>${tg(V,q)||'<small>印なし</small>'}${V.role[q]===1&&evil?'<i class="fzt al">仲間</i>':''}</span></button>`}).join('')}</div>`;
      msg=act.vote?A.length===3?'最後の投票。市民を追放すると爆弾魔の勝ち':'爆弾魔だと思う人は？':al?'ほかの人の投票を待っています':'みんなが投票しています';btns=act.vote?btn('v:-1','見送る')+btn('vote',s.v>=0&&s.v!=null?nm(s.v)+'に投票':'投票','pri',s.v==null||s.v<0):''}
    else if(ph==='voted'){mid=`${rope(V)}<ul class="fzw">${range(V.n).filter(q=>V.alive[q]).map(q=>`<li><b>${nm(q)}</b><span>→</span><em>${V.vt&&V.vt[q]>=0?nm(V.vt[q]):'見送り'}</em></li>`).join('')}</ul>`;msg=V.out>=0?nm(V.out)+'を追放':'追放なし'}
    else{const w=ph==='trick'?V.win:-1;mid=`${rope(V)}<div class="fzg" style="--cx:${cw.toFixed(1)}px"><div class="fzs">${tp!=null?card(tp,{a:stk?'c:-1':'',cls:(stk?'glow ':'')+(s.c===-1?'up':'')}):'<span class="c slot"></span>'}<small>山札 ${V.sk}</small></div><div class="fzq">${T.map(x=>`<div>${card(x.c,{f:x.st?'deck':'s'+x.s,cls:(x.s===w?'hot ':'')+(x.off?'of':'')})}<small>${nm(x.s)}</small></div>`).join('')}</div></div>`;
      if(ph==='pass'){msg=act.pass?`左どなりの${nm(F.left(V,me))}にわたす1枚を選ぶ`:V.pw.includes(me)?'みんなが選ぶのを待っています':'みんなが1枚ずつわたしています';btns=act.pass?btn('give','わたす','pri',s.c==null):''}
      else if(my){msg=l<0?'好きな札から始める':off?own?`${FD.SU[l]}を持っているのに、出さない`:'導火線を1枚めくる':own?`${FD.SU[l]}を出せば安全`:stk?'山札の札が使える':`${FD.SU[l]}がない。1枚捨てて、導火線をめくる`;btns=btn('go',off?'出して、めくる':s.c===-1?'山札から出す':'出す','pri',s.c==null)}
      else msg=ph==='trick'?`${nm(w)}が${T.length}枚取りました`:V.rc&&V.rc[me]!=null?`${cn(V.rc[me])}が届きました。${who(V,V.turn)}`:who(V,V.turn)}
    if(E){msg=S0[V.sum.win];btns=''}
    const sus=q=>al&&q!==me&&V.alive[q]&&['play','trick'].includes(ph)&&V.pt[me]!==V.tn;
    const info=al?[evil?m.length?`仲間は${m.map(nm).join('・')}`:'仲間はいない':!E&&A.length===3&&V.n===5?'3人の中に、爆弾魔が1人':'']:['追放されました'];
    return{top:`${V.round}／${V.o.len}戦`,
      seats:seats(V,q=>({on:!E&&V.alive[q]&&(['play','peek'].includes(ph)?V.turn===q:ph==='vote'&&V.vt[q]===null||ph==='pass'&&V.ps&&V.ps[q]===null&&V.pw.includes(q)||ph==='defuse'&&V.pw.includes(q)&&V.df[q]===null),dim:!V.alive[q],
        t:V.alive[q]?`${num(F.len(V.hand[q]),'枚')}・取${V.cap[q]}`:`追放・取${V.cap[q]}`,h:`<div class="fzb">${V.role[q]===1&&(evil||!V.alive[q]||E)?`<i class="fzt al">${evil&&!E?'仲間':'爆弾魔'}</i>`:V.role[q]===0&&!V.alive[q]?'<i class="fzt">市民</i>':''}${V.alive[q]?tg(V,q):''}</div>${sus(q)?`<button type="button" class="seatb" data-a="sus:${q}" aria-label="${nm(q)}があやしいと言う"></button>`:''}`})),
      mid,low:`<div class="me-row fzm" data-z="s${me}"><span class="chip ${evil?'red':'done'}">${evil?'爆弾魔':'市民'}</span><span>取った札 ${num(V.cap[me],'枚')}</span><span>${num(V.tot[me],'点')}</span>${al?tg(V,me):''}<span class="hn">${info[0]}</span></div>`,
      msg,btns,hand:hand(h,c=>{const ok=my&&l>=0&&suit(c)===l;return card(c,{a:my||act.pass?'c:'+c:'',cls:(s.c===c?'up ':'')+(my&&l>=0?ok?'can':(own||stk)&&s.c!==c?'dm':'':'')})})}},
  on(V,me,s,a,v){const l=V.lead;
    if(a==='sus')return{t:'sus',to:+v};if(a==='mix'||a==='keep')return{t:'peek',mix:a==='mix'};if(a==='yes'||a==='no')return{t:'def',yes:a==='yes'};
    if(a==='v'){v=+v;if(v<0)return{t:'vote',to:-1};s.v=v;return}if(a==='vote'&&s.v!=null)return{t:'vote',to:s.v};
    const t=V.phase==='pass'?'pass':'play';if(a==='c'){v=+v;/* 1タップで出す設定でも、導火線をめくる手は確かめてから */const off=t==='play'&&l>=0&&v>=0&&suit(v)!==l;if(s.c===v&&!off||env.quick&&!off&&t==='play')return{t,c:v};s.c=v;return}
    if((a==='go'||a==='give')&&s.c!=null)return{t,c:s.c}},
  tip(V,me,s,a){const l=V.lead;if(a.t==='peek')return[a.mix?'混ぜる':'そのまま',a.mix?'mix':'keep'];if(a.t==='def')return[a.yes?'Kを出す':'出さない',a.yes?'yes':'no'];if(a.t==='vote'){if(a.to<0)return['見送る','v:-1'];s.v=a.to;return[nm(a.to)+'に投票','vote']}
    s.c=a.c;if(a.t==='pass')return[cn(a.c)+'をわたす','give'];if(a.c===-1)return['山札の'+cn(F.top(V)),'go'];return[cn(a.c)+(l>=0&&suit(a.c)!==l&&V.hand[me].some(c=>suit(c)===l)?'で、うそをつく':''),'go']},
  sum(V,me){const S=V.sum,evil=V.role[me]===1,win=(S.win===1)===evil,B=V.role.map((r,q)=>r?nm(q):'').filter(Boolean).join('と'),W={clear:'全員が手札を出しきった',exile:`爆弾魔の${B}を追放した`,few:'市民が残り1人になった',boom:'ジョーカーが出て、止められなかった',no:`ジョーカーが出たが、${S.no.map(nm).join('と')}がKを出さなかった`}[S.why];
    return{t:S.win?'爆弾魔の勝ち':'市民の勝ち',sub:win?`あなたは${evil?'爆弾魔':'市民'}　${mi(S.d[me])}点`:`あなたは${evil?'爆弾魔':'市民'}　0点`,
      h:`<p>${W}</p>`+table(V,['','役','取った札','今回','合計'],range(V.n).sort((a,b)=>V.tot[b]-V.tot[a]).map(q=>({me:q===me,c:[nm(q),V.role[q]?'<b class="r">爆弾魔</b>':'市民',S.cap[q]+'枚',mi(S.d[q]),V.tot[q]+'点']})))
        +(S.log.length?`<details class="fzl" open><summary>うそだったところ</summary><ul>${S.log.map(x=>`<li>${x.tn}回目　${nm(x.p)}は、${x.had?`${FD.SU[x.l]}を持っていた`:`山札の${FD.SU[x.l]}を使えた`}</li>`).join('')}</ul></details>`:'<p>うそは1回もありませんでした</p>')}}};
})();
