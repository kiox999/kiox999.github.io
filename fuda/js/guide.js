/* 手引きつきの1回戦：本物の対戦を、おすすめの手と「なぜそれか」つきで最後まで遊ぶ。
   GUIDE[ゲーム] = {n 人数, o 設定, seeds 配り（おすすめどおりに進めると、たいてい勝てるもの）, st いまの状況, why おすすめの理由, see ほかの人の番に出す文} */
(function(){
'use strict';
const FD=globalThis.FD,{suit,rank,range,sum}=FD,SU=FD.SU,cn=c=>FD.cname(c),hi=c=>rank(c)===1?14:rank(c),b=t=>`<b>${t}</b>`,G={};
const nm=q=>q===FD.env.me?'あなた':(FD.env.names&&FD.env.names[q]||'相手')+'さん';

/* ---- 1枚ずつ出して取り合うゲームに共通の理由 ----
   c 出す札 h 手札 L 出せる札 T 場 cls 札の仲間 pw 強さ win 勝つ席 tr 切り札の仲間 mate 味方か un まだ見えていない札 q 出す席 want 取りたいか pt 札の点 */
const SN=k=>k===4?'切り札':SU[k];
function trick(X){const{c,h,L,T,cls,pw,win,tr,mate,un,q,n,want=1,pt=()=>0}=X,k=cls(c),last=T.length===n-1,boss=X.boss?X.boss(c):!un.some(x=>cls(x)===k&&pw(x)>pw(c)),ut=tr==null?0:un.filter(x=>cls(x)===tr).length,min=!L.some(x=>pw(x)<pw(c));
  if(h.length===1)return'最後の1枚です。';
  if(!T.length){if(want<0)return boss?'あとの番で取らされないように、いま出しておきます。':'小さい札から始めれば、ほかの人がもっと大きい札を出してくれます。';
    if(k===tr)return ut?`先に切り札を出して、相手の切り札を減らします。まだ見えていない切り札は${ut}枚です。`:'相手の切り札はもうありません。これは必ず取れます。';
    if(boss)return`まだ出ていない${SN(k)}の中で、これより強い札はありません。${ut?'切り札を出されなければ取れます。':'必ず取れます。'}`;
    return'強い札はあとに残して、ほかの札から始めます。'}
  /* ジョーカーから始まった回は、cls だけではマークがわからないので、lead で受け取る */const lk=X.lead==null?cls(T[0].c):X.lead,has=h.some(x=>cls(x)===lk),w=win(T),wc=T.find(x=>x.s===w).c,me=x=>win(T.concat({s:q,c:x}))===q,wn=me(c),f=X.lead!=null&&lk!==cls(T[0].c)?has?`ジョーカーから始まったので、切り札の${SN(lk)}を出します。`:`ジョーカーから始まりましたが、切り札の${SN(lk)}が1枚もないので、何を出してもかまいません。`:has?`最初の札が${SN(lk)}なので、${SN(lk)}を出します。`:`${SN(lk)}が1枚もないので、何を出してもかまいません。`;
  if(L.length===1)return f+(has?'出せるのは、この1枚だけです。':'');
  if(want<0){if(wn)return f+(last&&!T.some(x=>pt(x.c)<0)&&pt(c)>=0?'取ることになっても、減点の札が入っていません。大きい札を片づけておきます。':!T.some(x=>pt(x.c)<0)?'いまはいちばん強くなりますが、まだ減点の札は出ていません。':L.every(me)?'どれを出してもいちばん強くなります。あとの人がもっと大きい札を出すのを待ちます。':'取らされるかもしれませんが、あとで困る札を先に出しておきます。');
    return f+(has?`いちばん強いのは${cn(wc)}です。それより小さい札なら、もらわずに済みます。`:pt(c)<0?`減点になる${cn(c)}を、ここで押しつけます。`:'あとで取らされそうな札を、いまのうちに捨てます。')}
  if(wn){if(!has&&k===tr)return f+'切り札なら勝てます。';return f+(last?'あなたが最後なので、これで確実に取れます。':boss?'これより強い札は残っていないので、取れそうです。':`いま勝っている${cn(wc)}より強い札です。`)}
  if(mate(w)>0)return f+(w===FD.env.me?'あなたの札が勝っています。':`味方の${nm(w)}が勝っています。`)+(pt(c)>0?'点のある札を足して、味方に取ってもらいます。':'強い札は使わずに残します。');
  if(L.some(me))return f+'無理に取らず、強い札を残しておきます。';
  return f+(has?min?'勝てる札がないので、いちばん小さい札で済ませます。':'勝てる札はありません。':'勝てる札がないので、いらない札を捨てます。')}
const took=(V,t)=>`${nm(V.win)}の${cn(V.trick.find(x=>x.s===V.win).c)}がいちばん強いので、${V.trick.length}枚とも${V.win===FD.env.me?'あなた':nm(V.win)}のものです。${t||''}`;
const unseen=(V,all)=>{const s=new Set([].concat(V.used||[],(V.trick||[]).map(x=>x.c),...V.hand.filter(Array.isArray)));return all.filter(c=>!s.has(c))},D52=range(52);

/* ================= ブリッジ ================= */
const R=FD.br,mean=(V,i)=>{const x=V.bids[i],r=R.read(V.bids.slice(0,i)),y=R.rules(r.A,r.inf,x.s).find(z=>z[0]===x.b);return y&&y[1].t&&y[1].t!=='パス'?y[1].t:''};
const need=V=>R.lvl(V.b)+6;
G.bridge={n:4,seeds:[53,78,113,130,138,140,146,150],o:{len:1,auto:false},
  st(V,me){if(V.phase==='bid'){const I=R.info(V.hand[me]);return`手札 ${I.h}点`}if(V.dc<0||V.phase==='end')return'';const m=V.dc%2===me%2;return`${m?'あなたの組':'相手の組'}の約束 ${R.bn(V.b)}（${need(V)}組）　いま ${V.got[V.dc%2]}組`},
  why(V,me,a){if(a.t==='bid'){const I=R.info(V.hand[me]),L=I.len.map((n,s)=>[n,s]).sort((x,y)=>y[0]-x[0])[0],V2=Object.assign({},V,{bids:V.bids.concat({s:me,b:a.b})}),t=mean(V2,V.bids.length),h=`あなたの手札は${I.h}点（A4・K3・Q2・J1）で、いちばん長いのは${R.SN[L[1]]}の${L[0]}枚です。`;
      if(a.b===-1)return h+(V.b>=0&&V.bids.filter(x=>x.b>=0).pop().s%2===me%2?`味方の${R.bn(V.b)}で十分なので、ここで止めます。`:V.b>=0?'これより高い約束は、守れそうにありません。':'12点ないので、まだ何も言いません。');
      if(a.b===-2)return h+`「ダブル」は、ここでは「${t}」という合図です。`;return h+(t?`「${R.bn(a.b)}」は「${t}」という合図です。`:'')+`${R.lvl(a.b)+6}組取る約束になります。`}
    const q=V.turn,h=V.hand[q],un=unseen(V,D52),L=R.legal(V);return(q!==me?`${nm(q)}の手から出します。`:'')+trick({c:a.c,h,L,T:V.trick,cls:suit,pw:hi,win:T=>R.win(T,V.su),tr:V.su,mate:w=>w%2===q%2?1:-1,un,q,n:4})},
  see(V,me){if(V.phase==='bid'){const i=V.bids.length-1;if(i<0||V.bids[i].s===me)return'';const x=V.bids[i],t=x.b===-1?'':mean(V,i);return x.b<0&&!t?`${nm(x.s)}はパスです。`:`${nm(x.s)}の「${R.bn(x.b)}」は、${t?`「${t}」という意味です。`:'とくに決まった意味のないビッドです。'}`}
    if(V.phase==='ready'){const m=V.dc%2===me%2;return`${nm(V.dc)}の${R.bn(V.b)}に決まりました。${m?`あなたの組は、13組のうち${need(V)}組取れば成功です。`:`相手に${need(V)}組取らせなければ、あなたの組に点が入ります。`}${V.su==null?'切り札はありません。':`切り札は${SU[V.su]}です。`}`}
    if(V.phase==='trick')return took(V,V.win%2===me%2?'あなたの組の1組になります。':'相手の組の1組になります。');return''}};

/* ================= ナポレオン ================= */
const J=s=>s*13+10,UR=[3,2,1,0],pic=c=>c!==52&&(rank(c)===1||rank(c)>=10);
const spn=(c,t)=>c===0?'どの札よりも強いオールマイティ':c===J(t)?'2番目に強い正ジャック':c===J(UR[t])?'3番目に強い裏ジャック':c===52?'ジョーカー':suit(c)===t?`切り札の${FD.RN[rank(c)]}`:'強い札';
G.napoleon={n:5,seeds:[6,53,193,321,325,537,599,637,644],o:{len:1},
  st(V,me){if(!V.high||V.phase==='end'||V.phase==='bid')return V.phase==='bid'&&V.high?`いまの宣言 ${SU[V.high.su]}で${V.high.n}枚`:'';const N=V.high.s,g=V.got[N].length+(V.adjS>=0&&V.adjS!==N?V.got[V.adjS].length:0);return`${N===me?'':'ナポレオンの'}約束 ${SU[V.high.su]}で絵札${V.high.n}枚　いま ${g}枚`},
  why(V,me,a){const h=V.hand[me];
    if(a.t==='bid'){const n=h.filter(c=>c!==52&&suit(c)===a.su).length,s=[0,J(a.su),J(UR[a.su])].filter(c=>h.includes(c));return`${SU[a.su]}が${n}枚${s.length?`あり、特別に強い${s.map(cn).join('と')}も持っています`:'あります'}。${SU[a.su]}を切り札にすれば、絵札（A・K・Q・J・10）を${a.n}枚取れそうです。`}
    if(a.t==='pass')return V.high&&V.high.s===me?'これ以上の約束はしなくて大丈夫です。':`この手で${V.high?'それより多く':V.o.low+'枚'}取るのは苦しいので、降ります。`;
    const t=V.high.su;if(a.t==='call')return`${cn(a.c)}は${spn(a.c,t)}です。自分は持っていないので、持っている人を味方（副官）にします。誰なのかは、札が出るまでわかりません。`;
    if(a.t==='bury'){const r=h.filter(c=>!a.c.includes(c)),v=range(4).filter(s=>s!==t&&h.some(c=>c!==52&&suit(c)===s)&&!r.some(c=>c!==52&&suit(c)===s));return`場の3枚をもらったので、かわりに3枚捨てます。強い札と切り札は残します。${v.length?`${v.map(s=>SU[s]).join('と')}がなくなるので、${v.length>1?'その':'そこで'}${v.length>1?'マークが出たときは':'は'}切り札を使えます。`:''}${a.c.some(pic)?'':'捨てた絵札は相手のものになるので、絵札は入れません。'}`}
    const first=V.tn===0,pw=c=>c===52?0:first?hi(c):c===0?40:c===J(t)?39:c===J(UR[t])?38:suit(c)===t?20+hi(c):hi(c),N=V.high.s,mate=q=>q===me?1:me===N?q===V.adjS?1:V.adjS<0?0:-1:V.imAdj?q===N?1:-1:q===N||q===V.adjS?-1:V.adjS>=0?1:0,np=V.trick.filter(x=>pic(x.c)).length;
    if(!first&&pw(a.c)>=38&&!(V.trick.length&&FD.napWin(V.trick.concat({s:me,c:a.c}),t,first,V.o)!==me))return`${cn(a.c)}は${spn(a.c,t)}です。${V.trick.length?np?`場の絵札${np}枚を、これで取ります。`:'これなら勝てます。':'ほかの人の絵札を集めにいきます。'}`;
    const T5=V.trick.concat({s:me,c:a.c}),s2=!first&&V.o.same2&&T5.length===5&&rank(a.c)===2&&FD.napWaza(T5,t,first,V.o)==='セイムツー！';if(s2)return`5枚とも${SU[suit(a.c)]}になります。全部同じマークのときは、2がいちばん強くなります（セイムツー）。`;
    if(!first&&V.o.yoro&&a.c===24&&V.trick.some(x=>x.c===0)&&FD.napWin(T5,t,first,V.o)===me)return'♠Aが出ています。♥Qだけは、♠Aに勝てます（よろめき）。';
    if(a.c===52)return V.trick.length?'ジョーカーはふだんいちばん弱い札です。使いどころがないので、ここで手放します。':'ジョーカーから始めると、ほかの全員に切り札を出させられます。';
    return(first?'1回目だけは、切り札も特別な札も効きません。':'')+trick({c:a.c,lead:V.trick.length?V.trick[0].c===52?t:suit(V.trick[0].c):null,h,L:FD.napLegal(V,me),T:V.trick,cls:c=>c===52?9:suit(c),pw,win:T=>FD.napWin(T,t,first,V.o),tr:first?null:t,mate,un:unseen(V,range(53)),q:me,n:5,pt:c=>pic(c)?1:0}).replace('必ず取れます',V.o.same2&&a.c!==52&&!first&&unseen(V,range(53)).includes(suit(a.c)*13+1)?'まず取れます':'必ず取れます')},
  see(V,me){if(V.phase==='trick'){const w2=V.wz==='セイムツー！'?'5枚とも同じマークだったので、2がいちばん強くなりました（セイムツー）。':V.wz==='よろめき！'?'♥Qは、♠Aと同じ回に出ると勝ちます（よろめき）。':'';if(w2)return w2+`${V.win===me?'あなた':nm(V.win)}が5枚とも取ります。`;const n=V.trick.filter(x=>pic(x.c)).length;return took(V,n?`絵札は${n}枚入っていました。`:'絵札は入っていません。')}if(V.phase==='bid')return V.high?`いまは、${nm(V.high.s)}の「${SU[V.high.su]}で${V.high.n}枚」がいちばん上です。`:'';if(V.phase==='call'||V.phase==='bury')return`${nm(V.high.s)}がナポレオンです。味方にする札を決めて、いらない札を捨てます。`;return''}};

/* ================= スカート ================= */
const SK=FD.skat,sk=h=>range(4).map(g=>({g,n:h.filter(c=>SK.scl(c,g)===4).length,v:SK.val(g,h,false,false)})).sort((a,c)=>c.n-a.n||c.v-a.v)[0];
G.skat={n:3,seeds:[1,16,22,24,33,34,35,36,40,61],o:{len:1},
  st(V,me){if(V.phase==='bid')return V.bid?`いまの競り ${V.bid}`:'';if(V.phase!=='play'&&V.phase!=='trick')return'';const m=V.dec===me;if(V.game===5)return m?'1組も取らなければ勝ち':`${nm(V.dec)}に1組取らせれば勝ち`;return m?`61点で勝ち　いま ${V.pts[0]+(Array.isArray(V.skat)?sum(V.skat.map(SK.cp)):0)}点（伏せた札もふくむ）`:`あなたの組は60点で勝ち　いま ${V.pts[1]}点`},
  why(V,me,a){const h=V.hand[me],B=sk(h),js=h.filter(SK.isJ).length,t=`${SU[B.g]}を切り札にすると、${js?`J${js}枚も合わせて`:''}切り札が${B.n}枚です。`;
    if(a.t==='bid'||a.t==='yes')return t+`勝てば${B.v}点の手なので、${B.v}までは言えます。${a.t==='yes'?'まだ受けられます。':''}`;
    if(a.t==='pass')return B.n<5?t+'これでは61点に届きそうにないので、降ります。':t+`この手で言えるのは${B.v}までなので、降ります。`;
    if(a.t==='pick')return'競りに勝って、あなたが1人で戦う「ソロ」になりました。伏せてある2枚をもらうと、手がよくなることが多いです。';if(a.t==='hand')return'2枚をもらわずに始めると、勝ったときの点が上がります。';
    if(a.t==='put'){const r=h.filter(c=>!a.c.includes(c)),p=sum(a.c.map(SK.cp)),b2=sk(r).g,v=range(4).filter(s=>s!==b2&&h.some(c=>!SK.isJ(c)&&suit(c)===s)&&!r.some(c=>!SK.isJ(c)&&suit(c)===s));return`伏せた札の点は、あなたのものになります。${p?`この2枚で${p}点を確保できます。`:''}${v.length?`${v.map(s=>SU[s]).join('と')}がなくなるので、そのマークが出たら切り札で取れます。`:'切り札と強い札は残します。'}`}
    if(a.t==='call'){if(a.g===5)return'弱い札ばかりなので、1組も取らない「ヌル」に向いています。';if(a.g===4)return`Jが${js}枚あり、Aも強いので、Jだけが切り札の「グランド」をねらえます。`;return`${SU[a.g]}とJを合わせて、切り札が${h.filter(c=>SK.scl(c,a.g)===4).length}枚あります。いちばん多いマークを切り札にします。`}
    const g=V.game,D=V.dec,solo=D===me;if(g===5)return'ソロは1組も取らないのが目標です。'+(solo?'場の札より小さい札で逃げます。':'ソロに取らせるように、小さい札を出します。');
    const T=V.trick,pot=sum(T.map(x=>SK.cp(x.c)));return trick({c:a.c,h,L:SK.legal(h,T,g),T,cls:c=>SK.scl(c,g),pw:c=>SK.pw(c,g),win:T=>SK.win(T,g).s,tr:4,mate:w=>w===me||!solo&&w!==D?1:-1,un:unseen(V,SK.SK).filter(c=>!(Array.isArray(V.skat)&&V.skat.includes(c))),q:me,n:3,pt:SK.cp})+(T.length&&pot>9&&SK.win(T.concat({s:me,c:a.c}),g).s===me?`場には${pot}点あります。`:'')},
  see(V,me){if(V.phase==='trick'){const p=sum(V.trick.map(x=>SK.cp(x.c)));return took(V,`${p}点です。`)}if(V.phase==='bid')return V.ask?`${nm(V.sp)}が「${V.bid}」と言いました。${nm(V.turn)}は、受けるか降りるかを答えます。`:'';if(V.phase==='skat'||V.phase==='put'||V.phase==='call')return`${nm(V.dec)}が競りに勝ちました。あなたは、もう1人と組んで止める側です。`;return''}};

/* ================= バルビュ ================= */
const B=FD.bb,PK=['強い札が少ないので、もらわずに逃げられそうです。','♥の大きい札が少なく、逃げやすい手です。','Qを押しつけられにくい手です。','終盤まで小さい札を残せそうな手です。','♥Kを引き取らずに済みそうな手です。','',''];
G.barbu={n:4,seeds:[9,80,127,130,143,172,214,218,421,431],o:{len:.5,dbl:false},
  st(V){return V.k>=0&&V.phase!=='end'?`${B.CN[V.k]}：${B.CS[V.k]}`:''},
  why(V,me,a){const h=V.hand[me];if(a.t==='pick'){if(a.k===5)return`あなたが親です。${SU[a.su]}が${h.filter(c=>suit(c)===a.su).length}枚あるので、${SU[a.su]}を切り札にして、たくさん取りにいきます。`;if(a.k===6)return'あなたが親です。続きになる札が多いので、早くなくせそうです。手札の多いあたりの数字から始めます。';return`あなたが親です。7つの種目から、この手に合うものを選びます。${PK[a.k]}`}
    if(a.t==='dbl')return'';const k=V.k,L=B.legal(V,me);
    if(k===6){if(L.length===1)return'いま置ける札は、これだけです。';const s=suit(a.c),v=hi(a.c),o=V.bd[s],up=!o||v>o[1],nx=range(13).map(i=>i+2).filter(x=>(up?x>v:x<v)&&h.includes(s*13+(x===14?0:x-1)));return nx.length?`この先に、自分の${nx.map(x=>SU[s]+FD.RN[x===14?1:x]).slice(0,3).join('・')}が待っています。道をつくっておきます。`:`${cn(a.c)}の先に、自分の札はありません。置ける札の中から、ほかの人の助けになりにくいものを選びます。`}
    if(k===3&&V.tn<9)return'点がつくのは最後の2組だけです。最後に取らされないように、大きい札から先に出しておきます。';
    return trick({c:a.c,h,L,T:V.trick,cls:suit,pw:hi,win:T=>R.win(T,V.su),tr:k===5?V.su:null,mate:()=>-1,un:unseen(V,D52),q:me,n:4,want:k===5?1:-1,pt:c=>B.cp(k,c)})},
  see(V,me){if(V.phase==='trick'){const d=sum(V.trick.map(x=>B.cp(V.k,x.c)))+(V.k===0?-2:V.k===5?5:V.k===3?V.tn===12?-20:V.tn===11?-10:0:0);return took(V,d?`${d>0?'＋':'−'}${Math.abs(d)}点です。`:'点はつきません。')}if(V.phase==='pick')return`${nm(V.dl)}が親です。7つの種目から1つを選びます。`;if(V.phase==='skip')return`${nm(V.turn)}は、置ける札がないのでパスです。`;return''}};

/* ================= 八八 ================= */
const HN=c=>FD.hana.name(c),KD=c=>FD.hana.kind(c),PT=c=>FD.hana.PT[KD(c)],YK=[['赤短',[1,5,9],3],['青短',[21,33,37],3],['四光',[0,8,28,44],4]];
G.hachi={n:3,seeds:[4,6,18,21,27,39,45,63,64,68,69,75],o:{len:1},
  st(V,me){if(V.phase==='end')return'';const p=sum(V.cap[me].map(PT));return`取った札 ${p}点（88点が分かれ目）${V.mul>1?`　今月は${V.mul}倍`:''}`},
  why(V,me,a){const cap=V.cap[me];if(a.t==='koi')return a.go?'まだ手札があり、もっと大きい役も見えています。続けます。':'役ができました。続けて先にほかの人に役をつくられると、2人分を払うことになります。ここで勝負して、もらっておきます。';
    const m=c=>c/4|0,F=V.field.filter(c=>m(c)===m(a.c!=null?a.c:a.to)),got=a.t==='pick'?[V.drawn!=null?V.drawn:a.to,a.to]:F.length===3?F.concat(a.c):F.length?[a.c,a.to!=null?a.to:F[0]]:[];
    if(!got.length){const mate=V.field.length;return`場に同じ月がないので、1枚置くことになります。${PT(a.c)<=1?'点の低いカスなら、取られても痛くありません。':PT(a.c)<20?'残りの札の中では、取られても困らないほうです。':''}`}
    const p=sum([...new Set(got)].map(PT)),y=YK.find(([,s])=>s.some(c=>got.includes(c)&&!cap.includes(c)));const tk=got.filter(c=>c!==a.c&&V.field.includes(c)).map(HN).join('と');let t=(a.t==='play'&&tk?`場の${tk}を取れます。`:'')+(p<=2?'点は低いですが、取れば88点に近づきます。':`合わせて${p}点になります。`);
    if(y){const n=y[1].filter(c=>cap.includes(c)||got.includes(c)).length,r=y[2]-n,bl=y[1].some(c=>V.cap.some((x,q)=>q!==me&&x.includes(c)));if(!bl)t+=r<=0?`これで${y[0]}ができます。`:`${y[0]}まで、あと${r}枚です。`;else if(!t)t='ほかの人の役をじゃまできます。'}return t},
  see(V,me){if(V.phase==='te'){const L=V.te.map((t,q)=>t.length?`${nm(q)}は${t.map(x=>`「${x[0]}」`).join('と')}`:'').filter(Boolean);return L.length?`配られた7枚だけでできる手役です。${L.join('、')}ができていて、先に点をもらいます。`:V.mul>1?`場に特別な光があるので、今月は点が${V.mul}倍です。`:'今月は、誰も手役がありません。'}return''}};

/* ================= クリベッジ ================= */
const pv=FD.crib.v,parts=h=>{const o=[];let f=0;for(let m=1;m<1<<h.length;m++){let s=0;h.forEach((c,i)=>{if(m>>i&1)s+=pv(c)});if(s===15)f++}let p=0;h.forEach((c,i)=>h.forEach((d,j)=>{if(j>i&&rank(c)===rank(d))p++}));if(f)o.push(`15になる組が${f}つ`);if(p)o.push(`ペアが${p}つ`);const u=[...new Set(h.map(rank))].sort((a,c)=>a-c);for(let l=u.length;l>2;l--)for(let i=0;i+l<=u.length;i++)if(u[i+l-1]-u[i]===l-1){o.push(`${u.slice(i,i+l).map(r=>FD.RN[r]).join('・')}の連番`);return o}return o};
G.cribbage={n:2,seeds:[2,4,5,10,17,21,24,25,28,31,33,34],o:{goal:31},
  st(V,me){return V.phase==='end'?'':`${V.o.goal}点で勝ち　あなた ${V.tot[me]}点／${nm(1-me)} ${V.tot[1-me]}点`},
  why(V,me,a){const h=V.hand[me];if(a.t==='lay'){const r=h.filter(c=>!a.c.includes(c)),P=parts(r),my=V.dl===me;return`残す4枚は${r.map(cn).join('・')}です。${P.length?P.join('、')+'できます。':'どれとも続きやすい札を残します。'}${my?'あなたが親なので、手放した2枚も、あとで自分の点になります。':`親は${nm(1-me)}なので、手放した2枚は相手の点になります。点になりにくい2枚を選びます。`}`}
    const n=V.cnt+pv(a.c),L=FD.crib.pg(V.run.concat(a.c),n);if(L.length)return`${L.map(x=>x[0]==='15'||x[0]==='31'?`合計がちょうど${x[0]}になって${x[1]}点`:`${x[0]}で${x[1]}点`).join('、')}です。`;
    if(h.filter(c=>pv(c)+V.cnt<=31).length===1)return h.length>1?'31を超えずに出せるのは、この1枚だけです。':'最後の1枚です。';
    if(!V.run.length)return pv(a.c)<5?'4以下から始めれば、次に相手が何を出しても15になりません。':'合計15は2点になるので、10の札と足して15になる5は避けて始めます。';
    return`合計は${n}になります。点にはなりませんが、${n>15?'31に近づけて、相手が出せる札を減らします。':'相手に15をつくられにくい数です。'}`},
  see(V,me){if(V.phase==='cut')return`山札から${cn(V.cut)}がめくれました。最後に点を数えるとき、2人とも自分の札として使えます。`;if(V.phase==='reset')return V.cnt===31?'ちょうど31です。また0から数えなおします。':'どちらも31を超えずに出せないので、最後に出した人に1点。また0から数えなおします。';return''}};

/* ================= カナスタ ================= */
const C=FD.can,rn=r=>FD.RN[r];
G.canasta={n:2,seeds:[17,20,33,37,66,67,87,88,91,98],o:{goal:0},
  st(V,me){if(V.phase==='end')return'';const M=V.meld[C.sd(me)];return`カナスタ ${C.cans(M)}つ（あがるには${C.need(V)}つ）　山札 ${V.deck}枚`},
  why(V,me,a){const h=V.hand[me],s=C.sd(me),M=V.meld[s],O=V.meld[1-s],tp=V.dis[V.dis.length-1];
    if(a.t==='draw')return(C.grab(V,me)?`捨て山はまだ${V.dis.length}枚だけなので、引くほうが得です。`:tp==null?'':C.wild(tp)||rank(tp)===3?`捨て山のいちばん上が${cn(tp)}のときは、山をもらえません。`:`捨て山のいちばん上は${rn(rank(tp))}です。もらうには、同じ${rn(rank(tp))}が手札に2枚いります。`)+'山札から2枚引きます。';
    if(a.t==='take')return`捨て山のいちばん上と同じ${rn(rank(tp))}があるので、山の${V.dis.length}枚をまとめてもらえます。札が増えるほど、組をつくりやすくなります。`;
    if(a.t==='meld'){const pts=sum(a.g.flatMap(x=>x.c).map(C.cv)),L=a.g.map(x=>{const m=M.find(y=>y.r===x.r),n=(m?m.c.length:0)+x.c.length;return[x.r,n,m]}),d=L.filter(x=>x[1]>=7&&!(x[2]&&x[2].c.length>=7));
      if(!C.opened(V,s))return`最初に出すときは、合わせて${C.mins(V.tot[me])}点以上いります。これで${pts}点なので、場に出せます。`;if(d.length)return`${d.map(x=>rn(x[0])).join('と')}が7枚そろって、カナスタです。`;return`${L.map(x=>`${rn(x[0])}の組が${x[1]}枚`).join('、')}になります。7枚まで育てるとカナスタです。`}
    const c=a.c;if(h.length===1)return'最後の1枚を捨てて、あがりです。';if(C.blk(c))return'黒い3を捨てると、次の人は捨て山をもらえません。';if(C.wild(c))return`${cn(c)}を捨てると山が凍り、相手がもらいにくくなります。`;
    return`番の最後に1枚捨てます。${h.filter(x=>!C.wild(x)&&rank(x)===rank(c)).length===1?'1枚しかない数字で、':''}${O.some(m=>m.r===rank(c))?'ほかの札よりは、手放しやすい札です。':'相手の場にもない数字なので、山をもらわれにくい札です。'}`},
  see:()=>''};

/* ================= オープンフェイス ================= */
const RW=['上','中','下'],row=r=>{const n={},s={};r.forEach(c=>{n[rank(c)]=(n[rank(c)]||0)+1;s[suit(c)]=(s[suit(c)]||0)+1});const P=Object.keys(n).filter(k=>n[k]>1).sort((a,c)=>n[c]-n[a]),f=Object.keys(s).find(k=>s[k]===r.length&&r.length>2);return P.length?P.map(k=>`${rn(k)}が${n[k]}枚`).join('、'):f!=null?`${SU[f]}が${r.length}枚`:''};
G.ofc={n:2,seeds:[9,12,13,14,15,23,28,30,45,48,50,52],o:{len:1,fl:true},
  st(V,me){const n=sum(V.row[me].map(r=>r.length));return V.phase==='end'?'':`置いた札 ${n}／13枚　下ほど強くする`},
  why(V,me,a){const W=V.row[me].map((r,i)=>r.concat(a.r[i])),T=W.map(row),full=W.every((r,i)=>r.length===FD.ofc.CAP[i]);
    if(full&&!FD.ofc.foul(W))return`これで13枚です。下は${FD.ofc.name(FD.pkVal(W[2]))}、中は${FD.ofc.name(FD.pkVal(W[1]))}、上は${FD.ofc.name(FD.pkVal(W[0]))}で、強さの順番が守れます。`;if(full)return'どう置いても順番が崩れてしまいます。バーストです。';
    const L=[2,1,0].filter(i=>T[i]&&a.r[i].length).map(i=>`${RW[i]}は${T[i]}`);return(L.length?L.join('、')+'です。':'')+(V.st===0?'いちばん強くしたい組を下に集めます。':'下がいちばん強くなる形を保ちます。')+(a.r[0].length?'':'上は3枚しか置けないので、まだ空けておきます。')},
  see(V){return V.phase==='show'?'全員の札が、いっせいに表になりました。相手の3段も見ておきましょう。':''}};

/* ================= 画面 ================= */
FD.GUIDE=G;
if(typeof document==='undefined'||!FD.app)return;
const A=FD.app,{$,btn,SND}=A.ui;let K=null;
const P=()=>$('#les'),SD=['bridge','skat','barbu','ofc','canasta'],LOW={bridge:840,ofc:820};
const nap=V=>[V.round,V.phase,V.turn,V.evn,V.trick?V.trick.length:0].join('|');
/* 始める */
FD.gdStart=id=>{const g=G[id];if(!g)return;const sd=g.seeds&&g.seeds.length?g.seeds[Math.random()*g.seeds.length|0]:Math.random()*2**31|0;K={id,key:'',txt:'',n:0};document.body.classList.add('inles','ingd');document.body.classList.toggle('lesbig',innerHeight<(SD.includes(id)?innerWidth<700?LOW[id]||760:680:700));P().hidden=false;paint('');A.ui.playGuide(id,g,sd)};
FD.gdEnd=()=>{if(!K)return;K=null;P().hidden=true;P().innerHTML='';document.body.classList.remove('inles','ingd','lesbig')};
function paint(h,st,me){const e=P();e.innerHTML=`<div class="lh"><b>手引き</b><span class="gst">${st||''}</span></div><p aria-live="polite"${me?'':' class="gw"'}>${h||'ほかの人の番です。'}</p>`}
/* 盤面が変わるたびに呼ばれる */
FD.gdDraw=c=>{if(!K||!c.gd||!c.pack)return;const{V,me,act}=c.pack,g=G[V.g],k=nap(V)+act;if(K.key===k)return;K.key=k;const st=g.st(V,me);
  if(V.over||V.phase==='end'){paint('終わりました。結果を見て、どこで点がついたかを確かめましょう。',st,1);return}
  if(!act){const t=g.see(V,me);if(t)K.txt=t;paint(t||K.txt,st,0);return}
  K.txt='';paint('考えています…',st,0);setTimeout(()=>{if(!K||K.key!==k||!c.pack||A.cur!==c)return;const a=FD.games[V.g].cpu(V,me,Math.random,2);if(!a)return;let t=A.ui.tipFor(a),y='';if(V.g==='bridge')t=t.replace(/（.*）$/,'');/* 意味は下の文で言う */try{y=g.why(V,me,a)}catch(e){console.error('手引き',V.g,e)}paint(`<b class="gr">おすすめ：${t}</b>${y}`,st,1);A.ui.fitEnv();A.ui.render()},60)};
document.addEventListener('click',e=>{const x=e.target.closest('[data-gd]');if(!x)return;const k=x.dataset.gd;if(k.startsWith('go:')){const id=k.slice(3);if(A.cur||A.sol)A.ui.exit(true);FD.gdStart(id)}else if(k==='real'){const id=K&&K.id;A.ui.exit(true);if(id)A.ui.setup(id)}});
})();
