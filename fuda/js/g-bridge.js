/* コントラクトブリッジ：4人、向かいどうしが組。ビッドで目標を決めて、13回の取り合い
   ビッドの数え方 b=(レベル-1)*5+種類。種類 0♣ 1♦ 2♥ 3♠ 4NT。-1パス -2ダブル -3リダブル */
(function(){
'use strict';
const FD=globalThis.FD,{ev,bad,take,rnd,shuffle,range,suit,rank,clone,sum}=FD;
const hi=c=>rank(c)===1?14:rank(c),ST=c=>3-suit(c),B=(l,s)=>(l-1)*5+s,lvl=b=>(b/5|0)+1,str=b=>b%5,SN=['♣','♦','♥','♠','NT'];
const srt=h=>h.sort((a,b)=>[0,1,3,2].indexOf(suit(a))-[0,1,3,2].indexOf(suit(b))||hi(b)-hi(a));
const bn=b=>b===-1?'パス':b===-2?'ダブル':b===-3?'リダブル':lvl(b)+SN[str(b)];

/* ---- 手札の点と形 ---- */
const HP=c=>Math.max(0,hi(c)-10);
function info(h){const len=[0,0,0,0],top=[[],[],[],[]];let p=0;h.forEach(c=>{const s=ST(c);len[s]++;top[s].push(hi(c));p+=HP(c)});const d=len.filter(x=>x<2).length,db=len.filter(x=>x===2).length;
  return{h:p,len,p:p+sum(len.map(x=>Math.max(0,x-4))),bal:!d&&db<2,stop:top.map((t,s)=>t.includes(14)||t.includes(13)&&len[s]>1||t.includes(12)&&len[s]>2||t.includes(11)&&len[s]>3),short:sum(len.map(x=>x===0?3:x===1?2:x===2?1:0))}}
const inR=(v,r)=>!r||v>=r[0]&&v<=r[1];
/* 条件 c に合うか。p 点（長いマークの分を足す） h 絵札の点 l 枚数 bal 平らな形 sup 切り札の応援（短いマークの分を足す） x そのほか */
const fits=(I,c)=>inR(I.p,c.p)&&inR(I.h,c.h)&&(!c.bal||I.bal)&&(!c.sup||inR(I.h+I.short,c.sup))&&(!c.l||Object.keys(c.l).every(s=>inR(I.len[s],c.l[s])))&&(!c.x||c.x(I));

/* ---- ビッドの決まり ---- その場面で言えるビッドを、優先する順に [ビッド,条件] で返す */
const M=[2,3],NT=4,any=[0,40],J=(a,b=13)=>[a,b];
function rules(A,inf,p){
  const q=(p+2)%4,real=A.filter(x=>x.b>=0),last=real[real.length-1],L=last?last.b:-1,mine=A.filter(x=>x.s===p&&x.b!==-1),part=A.filter(x=>x.s===q&&x.b!==-1),op=real[0],opp=A.filter(x=>x.s%2!==p%2&&x.b!==-1),R=[],add=(b,c,t,f)=>R.push([b,Object.assign({t,f},c)]);
  const done=()=>{const dl=A.slice().reverse().find(x=>x.b!==-1),ok=b=>b===-1||b>=0&&b>L&&b<35||b===-2&&dl&&dl.b>=0&&dl.s%2!==p%2||b===-3&&dl&&dl.b===-2&&dl.s%2!==p%2;const o=R.filter(x=>ok(x[0]));if(!o.some(x=>x[0]===-1))o.push([-1,{t:'パス'}]);return o};
  if(!op){/* 開始のビッド */
    add(B(2,0),{h:[22,40]},'とても強い手（22点以上）',2);add(B(2,NT),{h:[20,21],bal:1},'20〜21点で平らな手');add(B(1,NT),{h:[15,17],bal:1},'15〜17点で平らな手');
    add(B(1,3),{p:[12,24],h:[10,21],l:{3:J(5)},x:I=>I.len[3]>=I.len[2]},'12〜21点、♠5枚以上');add(B(1,2),{p:[12,24],h:[10,21],l:{2:J(5)}},'12〜21点、♥5枚以上');
    add(B(1,1),{p:[12,24],h:[11,21],l:{1:J(3),2:J(0,4),3:J(0,4)},x:I=>I.len[1]>I.len[0]||I.len[1]===I.len[0]&&I.len[1]>3},'12〜21点、♦3枚以上');add(B(1,0),{p:[12,24],h:[11,21],l:{0:J(3),2:J(0,4),3:J(0,4)}},'12〜21点、♣3枚以上');
    [3,2,1].forEach(s=>add(B(2,s),{h:[6,10],l:{[s]:J(6,6)}},`弱い手で${SN[s]}6枚`));[3,2,1,0].forEach(s=>add(B(3,s),{h:[5,10],l:{[s]:J(7)}},`弱い手で${SN[s]}7枚`));
    add(-1,{p:[0,12]},'12点未満');return done()}
  const ours=op.s%2===p%2,o=op.b,ol=lvl(o),os=str(o),P=inf[q];
  /* 1NT・2NT の開始に答える */
  const ntOpen=os===NT&&ol<3;
  if(ours&&ntOpen&&opp.length===0){const k=ol===1?0:1,lo=k?20:15,g=25-lo-(k?0:0),inv=k?99:8; // g：ゲームに行ける点
    if(op.s===q&&!mine.length){add(B(ol+1,0),{h:[k?5:8,40],x:I=>(I.len[2]===4||I.len[3]===4)&&I.len[2]<5&&I.len[3]<5},'4枚の♥か♠はある？ と聞く',1);add(B(ol+1,2),{l:{3:J(5)},x:I=>I.len[3]>=I.len[2]},'♠が5枚以上。♠を言ってもらう',1);add(B(ol+1,1),{l:{2:J(5)}},'♥が5枚以上。♥を言ってもらう',1);
      add(B(6,NT),{h:[33-lo,40]},'小スラム');if(!k)add(B(2,NT),{h:[8,9]},'8〜9点');add(B(3,NT),{h:[g,32-lo]},'ゲーム（3NT）');add(-1,{h:[0,g-1]},'ゲームには届かない');return done()}
    if(op.s===p&&mine.length===1&&part.length===1){const b=part[0].b;if(b===B(ol+1,0)){add(B(ol+1,2),{l:{2:J(4)}},'♥が4枚ある',0);add(B(ol+1,3),{l:{3:J(4)}},'♠が4枚ある',0);add(B(ol+1,1),{l:{2:J(0,3),3:J(0,3)}},'♥も♠も4枚はない',1);return done()}
      if(b===B(ol+1,1)){add(B(ol+1,2),{},'頼まれたとおり♥',0);return done()}if(b===B(ol+1,2)){add(B(ol+1,3),{},'頼まれたとおり♠',0);return done()}
      if(!k&&b===B(2,NT)){add(B(3,NT),{h:[16,17]},'上のほうなのでゲームへ');add(-1,{h:[15,15]},'下のほうなので止める');return done()}add(-1,{},'ここで止める');return done()}
    if(op.s===q&&mine.length===1&&part.length===2){const a=mine[0].b,r=part[1].b,m=str(r);if(a===B(ol+1,0)){if(m===2||m===3){add(B(4,m),{h:[g,40],l:{[m]:J(4)}},`${SN[m]}で合った。ゲームへ`);if(!k)add(B(3,m),{h:[8,9],l:{[m]:J(4)}},`${SN[m]}で合った。8〜9点`)}add(B(3,NT),{h:[g,40]},'ゲーム（3NT）');if(!k)add(B(2,NT),{h:[8,9]},'8〜9点');return done()}
      if(a===B(ol+1,1)||a===B(ol+1,2)){const s=a===B(ol+1,1)?2:3;add(B(4,s),{h:[g,40],l:{[s]:J(6)}},'6枚以上でゲームへ');add(B(3,NT),{h:[g,40]},`5枚の${SN[s]}。3NTか4${SN[s]}を選んで`,0);if(!k){add(B(3,s),{h:[8,9],l:{[s]:J(6)}},'6枚以上で8〜9点');add(B(2,NT),{h:[8,9]},'5枚で8〜9点')}add(-1,{h:[0,g-1]},'ゲームには届かない');return done()}}
    if(op.s===p&&mine.length===2&&part.length===2){const a=part[0].b,b=part[1].b,s=a===B(ol+1,1)?2:a===B(ol+1,2)?3:-1;if(s>=0){if(b===B(3,NT)){add(B(4,s),{l:{[s]:J(3)}},`${SN[s]}が3枚あるので、こちらで`);add(-1,{},'3NTのまま');return done()}if(b===B(2,NT)){add(B(4,s),{h:[16,17],l:{[s]:J(3)}},'ゲームへ');add(B(3,NT),{h:[16,17]},'ゲームへ');add(B(3,s),{l:{[s]:J(3)}},'下のほうなので止める')}else if(b===B(3,s))add(B(4,s),{h:[16,17]},'ゲームへ')}else{const m=str(b);if(b===B(2,NT))add(B(3,NT),{h:[16,17]},'ゲームへ');else if(b===B(3,m)&&m<4)add(B(4,m),{h:[16,17]},'ゲームへ')}
      if(a===B(ol+1,0)&&b===B(3,NT)&&str(mine[1].b)===2)add(B(4,3),{l:{3:J(4,4)}},'♠も4枚あるので、こちらで');add(-1,{},'ここで止める');return done()}}
  if(ours&&op.s===q&&!mine.length&&o!==B(2,0)&&!ntOpen){/* 組の人の開始に答える */
    const minor=os<2,f=minor?(os===0?5:4):3;
    if(ol===1){const free=opp.length>0;
      if(!minor){add(B(6,os),{sup:[21,40],l:{[os]:J(3)}},'小スラム');add(B(4,os),{sup:[13,20],l:{[os]:J(3)}},`${SN[os]}の応援、13点以上`);add(B(3,os),{sup:[10,12],l:{[os]:J(3)}},`${SN[os]}の応援、10〜12点`);add(B(2,os),{sup:[6,9],l:{[os]:J(3)}},`${SN[os]}の応援、6〜9点`)}
      if(opp.length===1&&opp[0].b>=0){const un=M.filter(m=>m!==os&&m!==str(opp[0].b));if(un.length&&L<B(3,0))add(-2,{h:[7,40],x:I=>un.every(m=>I.len[m]>=4)&&!un.some(m=>I.len[m]>5)},`まだ出ていない${un.map(m=>SN[m]).join('と')}が4枚以上`,1)}
      const order=I=>s=>range(4).every(t=>t===s||t===os||I.len[t]<I.len[s]||I.len[t]===I.len[s]&&(I.len[s]>4?t<s:t>s)||B(1,t)<=o&&I.len[t]<=I.len[s]);
      [1,2,3].forEach(s=>{if(s>os)add(B(1,s),{h:[6,40],l:{[s]:J(4)},x:I=>order(I)(s)},`${SN[s]}4枚以上、6点以上`,1)});[2,3].forEach(s=>{if(s>os)add(B(1,s),{h:[6,40],l:{[s]:J(4)}},`${SN[s]}4枚以上、6点以上`,1)});
      if(minor){add(B(3,NT),{h:[13,17],bal:1},'13点以上で平らな手');add(B(3,os),{h:[10,12],l:{[os]:J(f)}},`${SN[os]}の応援、10〜12点`);add(B(2,os),{h:[6,9],l:{[os]:J(f)}},`${SN[os]}の応援、6〜9点`)}
      [0,1,2].forEach(s=>{if(s<os||free)add(B(2,s),{p:[12,40],h:[10,40],l:{[s]:J(s===2?5:4)},x:I=>range(4).every(t=>t===os||t>=os||I.len[t]<=I.len[s])},`${SN[s]}${s===2?5:4}枚以上、11点以上`,1)});
      add(B(3,NT),{h:[13,18],bal:1},'13点以上で平らな手');add(B(2,NT),{h:[11,12],bal:1},'11〜12点で平らな手');add(B(1,NT),{h:[6,free?10:11]},'6〜10点');if(minor)[os].forEach(s=>add(B(3,s),{h:[13,40],l:{[s]:J(4)}},`${SN[s]}の応援、13点以上`,1));add(-1,{h:[0,7]},'6点未満');return done()}
    /* 弱い開始への返事 */
    if(!minor){add(B(4,os),{h:[15,40],l:{[os]:J(2)}},'ゲームへ');add(B(4,os),{h:[0,40],l:{[os]:J(4)}},'長い応援で、相手のじゃまをする')}add(B(3,NT),{h:[16,40],x:I=>I.stop.filter(Boolean).length>=3},'ゲームへ');if(ol===2)add(B(3,os),{l:{[os]:J(3)}},'応援して、相手のじゃまをする');add(-1,{},'ここで止める');return done()}
  if(ours&&op.s===p&&mine.length===1&&part.length===1&&ol===1&&os<4&&part[0].b>=0){/* 開始した人の2回目 */
    const r=part[0].b,rl=lvl(r),rs=str(r);
    if(rs===os){const g=os>1?4:5;if(rl===2){add(B(os>1?4:3,os>1?os:NT),{p:[19,40]},'強いのでゲームへ');add(B(3,os),{p:[16,18]},'16〜18点');add(-1,{p:[0,15]},'ここで十分')}else if(rl===3){if(os>1)add(B(4,os),{p:[14,40]},'14点以上でゲームへ');else add(B(3,NT),{h:[14,40]},'ゲームへ');add(-1,{p:[0,13]},'ここで十分')}else if(rl===4&&os>1){add(B(6,os),{p:[21,40]},'小スラム');add(-1,{},'ゲームに届いた')}return done()}
    if(rs<4&&rl===1){if(rs>1){add(B(4,rs),{p:[19,40],l:{[rs]:J(4)}},`${SN[rs]}で合った。19点以上`);add(B(3,rs),{p:[16,18],l:{[rs]:J(4)}},`${SN[rs]}で合った。16〜18点`);add(B(2,rs),{p:[0,15],l:{[rs]:J(4)}},`${SN[rs]}で合った。12〜15点`)}
      if(rs<3&&os<3)add(B(1,3),{h:[0,18],l:{3:J(4)}},'♠4枚、12〜18点');add(B(2,NT),{h:[18,19],bal:1},'18〜19点で平らな手');add(B(1,NT),{h:[12,14],bal:1},'12〜14点で平らな手');add(B(3,os),{p:[17,20],l:{[os]:J(6)}},`${SN[os]}6枚以上、17点以上`);
      range(4).forEach(s=>{if(s>os&&s!==rs&&B(2,s)>r)add(B(2,s),{p:[17,40],l:{[s]:J(4)}},`${SN[s]}4枚以上、17点以上`,1)});range(4).reverse().forEach(s=>{if(s<os&&s!==rs)add(B(2,s),{l:{[s]:J(4)}},`${SN[s]}4枚以上`)});add(B(2,os),{l:{[os]:J(5)}},`${SN[os]}5枚以上、12〜16点`);add(B(1,NT),{},'12〜14点');add(B(2,os),{},`${SN[os]}をもう一度`);return done()}
    if(rs===4&&rl===1){add(B(3,NT),{h:[19,40]},'ゲームへ');add(B(2,NT),{h:[17,18],bal:1},'17〜18点');add(B(3,os),{p:[17,40],l:{[os]:J(6)}},`${SN[os]}6枚以上、17点以上`);add(B(2,os),{l:{[os]:J(6)}},`${SN[os]}6枚以上`);range(4).reverse().forEach(s=>{if(s<os)add(B(2,s),{l:{[s]:J(4)},x:I=>!I.bal},`${SN[s]}4枚以上`)});add(-1,{},'ここで止める');return done()}}
  if(!ours&&!part.length&&!mine.length&&op){/* 相手が開始した：割りこむ */
    const their=[...new Set(opp.filter(x=>x.b>=0).map(x=>str(x.b)))],l0=s=>B(1,s)>L?1:B(2,s)>L?2:B(3,s)>L?3:4;
    if(their[0]!==undefined&&L<B(4,0)){if(L<B(1,NT))add(B(1,NT),{h:[15,18],bal:1,x:I=>their.every(s=>s>3||I.stop[s])},'15〜18点で平らな手、相手のマークに強い');
      [3,2,1,0].forEach(s=>{if(their.includes(s))return;const l=l0(s);if(l===1)add(B(1,s),{h:[8,16],l:{[s]:J(5)},x:I=>I.len[s]>=Math.max(...I.len)},`${SN[s]}5枚以上、8〜16点`);else if(l===2)add(B(2,s),{h:[11,16],l:{[s]:J(s>1?5:6)},x:I=>I.len[s]>=Math.max(...I.len)},`${SN[s]}${s>1?5:6}枚以上、11〜16点`);else if(l===3)add(B(3,s),{h:[13,18],l:{[s]:J(6)}},`${SN[s]}6枚以上、13点以上`);if(l===1)add(B(2,s),{h:[5,10],l:{[s]:J(6)}},`弱い手で${SN[s]}6枚`)});
      if(their.length<3&&!their.includes(4))add(-2,{h:[12,40],x:I=>I.h>17||range(4).every(s=>their.includes(s)?I.len[s]<3:I.len[s]>=3)},'12点以上で、ほかのマークがどれもある。選んで',1)}
    add(-1,{},'割りこまない');return done()}
  if(!ours&&part.length===1&&!mine.length&&part[0].b===-2&&L<B(4,0)){/* 組の人の「選んで」に答える */
    const their=[...new Set(opp.filter(x=>x.b>=0).map(x=>str(x.b)))],l0=s=>B(1,s)>L?1:B(2,s)>L?2:B(3,s)>L?3:4,best=I=>s=>range(4).every(t=>t===s||their.includes(t)||(I.len[t]+(t>1?.6:0)<=I.len[s]+(s>1?.6:0)));
    [3,2].forEach(s=>{if(!their.includes(s)){add(B(4,s),{h:[12,40],l:{[s]:J(4)},x:I=>best(I)(s)},'ゲームへ');add(B(Math.min(4,l0(s)+1),s),{h:[9,11],l:{[s]:J(4)},x:I=>best(I)(s)},`${SN[s]}4枚以上、9〜11点`)}});add(B(3,NT),{h:[13,40],x:I=>their.every(s=>I.stop[s])},'ゲームへ');add(B(2,NT),{h:[11,12],x:I=>their.every(s=>I.stop[s])},'11〜12点、相手のマークに強い');add(B(1,NT),{h:[6,10],bal:1,x:I=>their.every(s=>I.stop[s])&&I.len[2]<4&&I.len[3]<4},'6〜10点、相手のマークに強い');
    [3,2,1,0].forEach(s=>{if(!their.includes(s))add(B(l0(s),s),{x:I=>best(I)(s)},`いちばん長い${SN[s]}`)});return done()}
  /* ---- ここからは、わかった範囲を足し合わせて決める ---- */
  const Q=inf[p],lastP=A.slice().reverse().find(x=>x.s===q),force=lastP&&lastP.f&&!A.slice(A.indexOf(lastP)+1).some(x=>x.b!==-1),compet=last&&last.s%2!==p%2,top=last&&!compet?last:null;
  const lo=P.lo,mid=(P.lo+Math.min(P.hi,P.lo+6))/2;
  [3,2].forEach(s=>{const n=Math.max(0,8-P.len[s]);if(P.len[s]+Q.len[s]<3&&n>6)return;if(n>6)return;add(B(6,s),{p:[Math.max(0,33-lo),40],l:{[s]:J(n)}},'小スラム');if(L<B(4,s))add(B(4,s),{p:[Math.max(0,25-lo),40],l:{[s]:J(n)}},'ゲームへ');if(L<B(3,s)&&P.hi-P.lo>1)add(B(3,s),{p:[Math.max(0,Math.ceil(24-mid)),24-lo],l:{[s]:J(n)}},'もう少しあればゲーム')});
  if(!compet||L<B(3,NT)){add(B(6,NT),{h:[Math.max(0,33-lo),40],bal:1},'小スラム');if(L<B(3,NT))add(B(3,NT),{h:[Math.max(0,25-lo),40]},'ゲームへ');if(L<B(2,NT)&&P.hi-P.lo>1)add(B(2,NT),{h:[Math.max(0,Math.ceil(24-mid)),24-lo]},'もう少しあればゲーム')}
  if(compet){const g=L>=B(3,NT);if(g||lvl(L)>=4)add(-2,{h:[Math.max(10,23-lo),40]},'相手は届かない、とみた');range(4).reverse().forEach(s=>{const n=Math.max(0,8-P.len[s]);if(n>6)return;const l=B(2,s)>L?2:B(3,s)>L?3:9;if(l<4)add(B(l,s),{p:[Math.max(l===2?6:9,(l===2?17:20)-lo),40],l:{[s]:J(l===2?n:n+1)}},`${SN[s]}で競る`)});add(-1,{},'ここで下りる');return done()}
  /* 自分たちのビッドで止まっている */
  if(top){const s=str(top.b),good=I=>s===4||P.len[s]+I.len[s]>=(lvl(top.b)>2?7:7);if(!force)add(-1,{x:I=>good(I)},'ここで止める');
    range(4).reverse().forEach(t=>{const n=Math.max(0,8-P.len[t]);if(n>6)return;const l=B(lvl(L),t)>L?lvl(L):lvl(L)+1;if(l<=(force?4:3))add(B(l,t),{l:{[t]:J(n)}},`${SN[t]}のほうが合う`,0)});
    if(force){range(4).reverse().forEach(t=>{const l=B(lvl(L),t)>L?lvl(L):lvl(L)+1;if(l<4)add(B(l,t),{l:{[t]:J(5)}},`${SN[t]}5枚以上`,lo+Q.lo>=22?1:0)});const n=B(lvl(L),NT)>L?lvl(L):lvl(L)+1;if(n<4)add(B(n,NT),{},'とくに言うことがない',lo+Q.lo>=22?1:0)}}
  add(-1,{},'ここで止める');return done()}

/* これまでのビッドから、それぞれの手を読む */
function read(calls){const inf=range(4,()=>({lo:0,hi:40,len:[0,0,0,0],max:[13,13,13,13],bal:0})),A=[];
  calls.forEach(c=>{const R=rules(A,inf,c.s),r=R.find(x=>x[0]===c.b),x=r?r[1]:{t:'意味の決まっていないビッド'},I=inf[c.s];
    const lo=Math.max(I.lo,x.h?x.h[0]:x.p?Math.max(0,x.p[0]-1):x.sup?Math.max(0,x.sup[0]-2):0),h=Math.min(I.hi,x.h?x.h[1]:x.p?x.p[1]:x.sup?x.sup[1]:40);if(lo<=h){I.lo=lo;I.hi=h}
    if(x.l)Object.keys(x.l).forEach(s=>{I.len[s]=Math.max(I.len[s],x.l[s][0]);I.max[s]=Math.max(I.len[s],Math.min(I.max[s],x.l[s][1]))});else if(!r&&c.b>=0&&str(c.b)<4)I.len[str(c.b)]=Math.max(I.len[str(c.b)],4);if(x.bal){I.bal=1;I.len=I.len.map(v=>Math.max(v,2));I.max=I.max.map(v=>Math.min(v,5))}
    A.push({s:c.s,b:c.b,t:x.t,f:x.f})});return{A,inf}}
const can=(calls,p,b)=>{const real=calls.filter(x=>x.b>=0),L=real.length?real[real.length-1].b:-1,dl=calls.slice().reverse().find(x=>x.b!==-1);return b===-1||b>=0&&b<35&&b>L||b===-2&&!!dl&&dl.b>=0&&dl.s%2!==p%2||b===-3&&!!dl&&dl.b===-2&&dl.s%2!==p%2};
function call(calls,p,h){const{A,inf}=read(calls),I=info(h),R=rules(A,inf,p);return R.find(x=>fits(I,x[1]))||[-1,{t:'パス'}]}

/* ---- 点数 ---- made：取った組 */
function score(b,x,made,vul){const l=lvl(b),s=str(b),n=made-6-l;if(n>=0){const per=s<2?20:30,base=(l*per+(s===4?10:0))*[1,2,4][x];let v=base+(base>=100?(vul?500:300):50)+(l===6?(vul?750:500):l===7?(vul?1500:1000):0)+[0,50,100][x];v+=n*(x?(vul?200:100)*x:per);return v}
  const d=-n;if(!x)return-d*(vul?100:50);let v=0;for(let i=1;i<=d;i++)v+=vul?(i===1?200:300):i===1?100:i<4?200:300;return-v*x}
FD.br={B,lvl,str,SN,bn,info,read,can,call,score,ST,hi,rules};

/* ---- 出す ---- */
const legal=(S)=>{const h=S.hand[S.turn],T=S.trick;if(!T.length)return h;const f=h.filter(c=>suit(c)===suit(T[0].c));return f.length?f:h};
const win=(T,su)=>T.reduce((b,x)=>su!=null&&suit(x.c)===su?(suit(b.c)!==su||hi(x.c)>hi(b.c)?x:b):suit(x.c)===suit(b.c)&&hi(x.c)>hi(b.c)?x:b).s;
FD.br.legal=legal;FD.br.win=win;
/* 1枚選ぶ（見えているのは自分の手・公開の手・出た札だけ） */
function pol(S,R,nz){const q=S.turn,L=legal(S),T=S.trick,su=S.su,h=S.hand[q];if(L.length===1)return L[0];const dcs=q%2===S.dc%2,vis=dcs?S.hand[S.dc].concat(S.hand[S.dm]):S.dn?h.concat(S.hand[S.dm]):h,gone=S.gone,out=s=>{const o=[];for(let v=2;v<=14;v++){const c=s*13+(v===14?0:v-1);if(!gone[c]&&!vis.includes(c))o.push(v)}return o};
  let b=null,bs=-1e9;const O=[0,1,2,3].map(out);
  if(!T.length){const pr=(q+2)%4,ph=dcs?S.hand[pr]:pr===S.dm?S.hand[pr]:null;L.forEach(c=>{const s=suit(c),v=hi(c),n=h.filter(x=>suit(x)===s).length,o=O[s],boss=!o.some(x=>x>v),pt=ph?ph.filter(x=>suit(x)===s).map(hi):[];let g=0;
      if(dcs){if(su!=null&&s===su)g=O[su].length?(boss?7:pt.some(x=>!o.some(y=>y>x))?6-v*.2:2.5-v*.1)+(O[su].length<=1&&boss===false?-4:0):-3;else if(boss)g=su!=null&&O[su].length>0?3:5+Math.min(3,n*.4)+(pt.some(x=>x>v)?-3:0);else g=pt.some(x=>!o.some(y=>y>x))?4-v*.15:pt.length+n>=8?3-v*.05:pt.some(x=>x>=11)?2.5-v*.1:1-v*.1}
      else{const seq=h.includes(c-1)&&v<14&&v>10||v===14&&h.includes(s*13+12);if(boss)g=S.tn>6||su==null?5:3.5;else if(seq)g=4.4;else if(su!=null&&s===su)g=1;else if(su!=null&&n===1&&S.tn<4)g=4;else g=2+(su==null?n*.5:0)+(v>9?-1.2-(v-9)*.3:0)-Math.abs(v-6)*.04;if(S.dn&&q===(S.dm+3)%4){const d=S.hand[S.dm].filter(x=>suit(x)===s).map(hi);if(d.length&&Math.max(...d)<10)g+=1}}
      g+=R()*nz;if(g>bs){bs=g;b=c}});return b}
  const w=win(T,su),pw=w%2===q%2,ls=suit(T[0].c),last=T.length===3,W=L.filter(c=>win(T.concat({s:q,c}),su)===q),low=a=>a.reduce((x,y)=>hi(y)<hi(x)||hi(y)===hi(x)&&R()<.5?y:x);
  if(suit(L[0])===ls&&h.some(c=>suit(c)===ls)){if(!W.length)return low(L);if(last)return pw?low(L):low(W);const top=hi(T.find(x=>x.s===w).c),nx=(q+1)%4,kn=(dcs?nx===S.dc||nx===S.dm:nx===S.dm&&S.dn)?S.hand[nx].filter(c=>suit(c)===ls).map(hi):null;
    if(T.length===2){if(pw&&!O[ls].some(x=>x>top))return low(L);if(kn){const m=Math.max(0,...kn);if(pw&&top>m)return low(L);const ok=W.filter(c=>hi(c)>m);return ok.length?low(ok):m>14?low(L):low(L)}if(pw&&top>=11)return low(L);const o=O[ls],best=W.reduce((x,y)=>hi(y)>hi(x)?y:x);
      /* 間に抜けている絵札が1枚だけなら、低いほうで試す（フィネス） */
      if(dcs){const c=W.slice().sort((x,y)=>hi(x)-hi(y)).find(c=>{const u=o.filter(x=>x>hi(c)).length;return u===0||u===1&&hi(c)>9});return c!==undefined?c:o.some(x=>x>hi(best))?low(L):low(W.filter(c=>!o.some(x=>x>hi(c))))}
      const e=W.filter(c=>!range(hi(best)-hi(c)-1).some(i=>o.includes(hi(c)+1+i)));return low(e.length?e:[best])}
    const best=W.find(c=>!O[ls].some(x=>x>hi(c)));if(best!==undefined&&(su!=null&&S.tn>1||hi(T[0].c)>=12||R()<.35))return low(W.filter(c=>!O[ls].some(x=>x>hi(c))));return low(L)}
  /* 持っていない：切るか、捨てる */
  const tr=W.filter(c=>suit(c)===su);if(tr.length&&!(pw&&(last||T.find(x=>x.s===w)&&!O[ls].some(x=>x>hi(T.find(x=>x.s===w).c)))))return low(tr);
  L.forEach(c=>{const s=suit(c),v=hi(c),n=h.filter(x=>suit(x)===s).length;let g=-v*.5+n*.3;if(su!=null&&s===su)g-=9;if(!O[s].some(x=>x>v))g-=5;else if(v>=12&&n<=15-v)g-=3;g+=R()*nz;if(g>bs){bs=g;b=c}});return b}
/* 残りが少ないとき：4人の手がわかっているとして、最善を読みきる。返すのは dc 側が取れる組の数 */
function solve(H,T,turn,su,dc){const memo=new Map();const f=(T,q,al,be)=>{if(!T.length){if(!H[q].length)return 0;const k=H.map(h=>h.join()).join('|')+q;const m=memo.get(k);if(m!==undefined)return m;const r=go(T,q,0,H[q].length);memo.set(k,r);return r}return go(T,q,al,be)};
  const go=(T,q,al,be)=>{const h=H[q],me=q%2===dc%2,ls=T.length?suit(T[0].c):-1,fl=T.length?h.filter(c=>suit(c)===ls):h,L=fl.length?fl:h;let best=me?-1:99,pv=-9;const C=L.slice().sort((a,b)=>suit(a)-suit(b)||hi(b)-hi(a));for(const c of C){/* 続きの札は同じとみなす */if(pv>=0&&suit(pv)===suit(c)&&hi(pv)-hi(c)===1){pv=c;continue}pv=c;const i=h.indexOf(c);h.splice(i,1);T.push({s:q,c});let v;if(T.length===4){const w=win(T,su);v=(w%2===dc%2?1:0)+f([],w,0,99)}else v=f(T,(q+1)%4,al,be);T.pop();h.splice(i,0,c);if(me){if(v>best)best=v;if(v>al)al=v}else{if(v<best)best=v;if(v<be)be=v}if(al>=be&&T.length)break}return best};return f(T,turn,0,99)}
FD.br.solve=solve;
/* 見えない札を、ビッドの内容に合うように配る */
function dealt(V,p,R,inf){const kn=q=>Array.isArray(V.hand[q]),seen=new Set();V.gone.forEach((g,c)=>g&&seen.add(c));V.hand.forEach(h=>Array.isArray(h)&&h.forEach(c=>seen.add(c)));const un=range(52).filter(c=>!seen.has(c)),Q=range(4).filter(q=>!kn(q));let best=null,bv=1e9;
  for(let t=0;t<14;t++){const u=un.slice();for(let i=u.length-1;i>0;i--){const j=R()*(i+1)|0;[u[i],u[j]]=[u[j],u[i]]}const H=V.hand.map((h,q)=>kn(q)?h.slice():[]);let pen=0;
    u.sort((a,b)=>sum(Q.map(q=>V.vd[q][suit(b)]))-sum(Q.map(q=>V.vd[q][suit(a)])));for(const c of u){let o=Q.filter(q=>H[q].length<V.hand[q]&&!V.vd[q][suit(c)]);if(!o.length){pen+=6;o=Q.filter(q=>H[q].length<V.hand[q])}/* 長いと言ったマークは、その人に寄せる */const w=o.map(q=>1+Math.max(0,inf[q].len[ST(c)]-3)*.5);let x=R()*sum(w),i=0;while(i<o.length-1&&(x-=w[i])>0)i++;H[o[i]].push(c)}
    Q.forEach(q=>{const a=H[q].concat(V.pl[q]),I=info(a);pen+=Math.max(0,inf[q].lo-I.h)+Math.max(0,I.h-inf[q].hi);range(4).forEach(s=>pen+=Math.max(0,inf[q].len[s]-I.len[s])*2+Math.max(0,I.len[s]-inf[q].max[s]))});if(pen<bv){bv=pen;best=H}if(!pen)break}return best}
function sim(V,H,c,R){const S={hand:H.map(h=>h.slice()),trick:V.trick.slice(),turn:V.turn,su:V.su,dc:V.dc,dm:V.dm,dn:V.dn,gone:V.gone.slice(),tn:V.tn};let n=0,x=c;for(;;){take(S.hand[S.turn],x);S.trick.push({s:S.turn,c:x});S.gone[x]=1;S.dn=1;if(S.trick.length===4){const w=win(S.trick,S.su);if(w%2===S.dc%2)n++;S.trick=[];S.tn++;S.turn=w;if(!S.hand[w].length)return n;if(S.hand[w].length<=4)return n+solve(S.hand,[],w,S.su,S.dc)}else S.turn=(S.turn+1)%4;x=pol(S,R,.5)}}

const VUL=[[0,0],0,0,[1,1]];
FD.reg({
  id:'bridge',cat:'trump',name:'コントラクトブリッジ',sn:'ブリッジ',tn:'コントラクト<br>ブリッジ',min:4,max:4,n:4,sub:'4人',lv:true,
  opts:[{k:'len',l:'回数',c:[[1,'1回'],[4,'4回'],[8,'8回']],d:4},{k:'auto',l:'ビッドはおまかせ',b:1,d:false}],
  all:S=>[S.hand,S.trick.map(x=>x.c),S.used],
  init(S){S.dealer=rnd(S)*4|0;this.deal(S)},
  deal(S){S.round++;const d=shuffle(S,range(52));S.hand=range(4,()=>srt(d.splice(0,13)));S.bids=[];S.b=-1;S.x=0;S.dc=-1;S.dm=-1;S.su=null;S.dn=0;S.trick=[];S.used=[];S.gone=Array(52).fill(0);S.pl=range(4,()=>[]);S.vd=range(4,()=>[0,0,0,0]);S.tn=0;S.got=[0,0];S.sum=null;S.win=-1;S.lastT=null;const k=(S.round-1)%4,ds=S.dealer%2;S.vul=k===0?[0,0]:k===3?[1,1]:[ds===0?1:0,ds===1?1:0];S.turn=S.dealer;S.phase='bid';ev(S,'deal')},
  /* 出す札を決める人。CPUが攻める側で、組の人が人間なら、人間が両方の手を動かす */
  ctl(S,q){if(S.phase!=='play'||q%2!==S.dc%2)return q;return S.hm&&!S.hm[S.dc]&&S.hm[S.dm]?S.dm:S.dc},
  actors(S){return S.phase==='bid'?S.o.auto?[]:[S.turn]:S.phase==='play'?[this.ctl(S,S.turn)]:[]},
  auto(S){return S.phase==='bid'&&S.o.auto?620:S.phase==='trick'?1300:S.phase==='ready'?1700:S.phase==='redeal'?1500:0},
  bid(S,p,b){S.bids.push({s:p,b});ev(S,b>=0?'bid':b===-1?'pass':'rev',p,bn(b));if(b>=0){S.b=b;S.x=0}else if(b===-2)S.x=1;else if(b===-3)S.x=2;const n=S.bids.length;S.turn=(p+1)%4;
    if(n>=4&&S.bids.slice(-3).every(x=>x.b===-1)){if(S.b<0){S.phase='redeal';ev(S,'say',-1,'全員パス。配りなおし');return}const s=str(S.b),w=S.bids.filter(x=>x.b>=0).pop().s%2;S.dc=S.bids.find(x=>x.b>=0&&str(x.b)===s&&x.s%2===w).s;S.dm=(S.dc+2)%4;S.su=s===4?null:3-s;S.turn=(S.dc+1)%4;S.phase='ready'}},
  act(S,p,a){if(!this.actors(S).includes(p))bad();
    if(S.phase==='bid'&&a.t==='bid'){if(!can(S.bids,p,a.b))bad('いまより上のビッドを選んでください');this.bid(S,p,a.b);return}
    if(S.phase==='play'&&a.t==='play'){const q=S.turn;if(!S.hand[q].includes(a.c)||!legal(S).includes(a.c))bad('最初と同じマークを出してください');take(S.hand[q],a.c);S.pl[q].push(a.c);S.gone[a.c]=1;if(S.trick.length&&suit(a.c)!==suit(S.trick[0].c))S.vd[q][suit(S.trick[0].c)]=1;S.trick.push({s:q,c:a.c});ev(S,'play',q);if(!S.dn){S.dn=1;ev(S,'flip',S.dm)}if(S.trick.length===4){S.win=win(S.trick,S.su);S.phase='trick'}else S.turn=(q+1)%4;return}
    bad()},
  step(S){if(S.phase==='bid'){this.bid(S,S.turn,call(S.bids,S.turn,S.hand[S.turn])[0]);return}if(S.phase==='redeal'){S.round--;S.dealer=(S.dealer+1)%4;this.deal(S);return}if(S.phase==='ready'){S.phase='play';return}if(S.phase!=='trick')return;
    const w=S.win;S.got[w%2]++;S.trick.forEach(x=>S.used.push(x.c));S.lastT=S.trick;S.trick=[];S.tn++;S.turn=w;ev(S,'take',w);S.phase='play';if(!S.hand[w].length)this.end(S)},
  end(S){const s=S.dc%2,m=S.got[s],v=score(S.b,S.x,m,S.vul[s]),d=range(4,q=>q%2===s?Math.max(0,v):Math.max(0,-v));d.forEach((x,q)=>S.tot[q]+=x);S.sum={m,need:lvl(S.b)+6,v,d,b:S.b,x:S.x,dc:S.dc,vul:S.vul[s]};S.phase='end';S.dealer=(S.dealer+1)%4;ev(S,'win',v>0?S.dc:(S.dc+1)%4,v>0?'達成！':'届かず');if(S.round>=S.o.len)FD.finish(S,S.tot)},
  next(S){if(S.phase==='end'&&!S.over)this.deal(S)},
  view(S,p){const V=clone(S);V.rs=0;if(S.phase!=='end'){const c=S.dc>=0&&S.hm&&!S.hm[S.dc]&&S.hm[S.dm]&&p===S.dm;V.hand=S.hand.map((h,q)=>q===p||q===S.dm&&S.dn||c&&q===S.dc?h:h.length)}return V},
  cpu(V,p,r,lv){if(V.phase==='bid'){const c=call(V.bids,p,V.hand[p]);return{t:'bid',b:lv===0&&c[0]>=0&&r()<.12&&V.bids.some(x=>x.b>=0)?-1:c[0]}}
    const L=legal(V);if(L.length===1)return{t:'play',c:L[0]};const H0=V.hand;if(lv===0){if(r()<.3)return{t:'play',c:L[r()*L.length|0]}}
    const inf=read(V.bids).inf,q=V.turn,N=lv>1?(V.hand[p].length>9?30:44):lv?12:3;
    /* 続きの札はまとめて考える */
    const C=L.slice().sort((a,b)=>suit(a)-suit(b)||hi(a)-hi(b)).filter((c,i,a)=>!(i&&suit(a[i-1])===suit(c)&&range(hi(c)-hi(a[i-1])-1).every(k=>{const v=hi(a[i-1])+1+k;return V.gone[suit(c)*13+(v===14?0:v-1)]}))),v=C.map(()=>0);
    if(C.length===1)return{t:'play',c:C[0]};const need=lvl(V.b)+6-V.got[V.dc%2],sg=q%2===V.dc%2?1:-1,t0=Date.now();let pf=null,K=0;
    for(let k=0;k<N&&(k<5||Date.now()-t0<330);k++){K++;const H=dealt(V,p,r,inf);if(!pf){const S={hand:H,trick:V.trick,turn:q,su:V.su,dc:V.dc,dm:V.dm,dn:V.dn,gone:V.gone,tn:V.tn};pf=pol(S,r,.1)}const few=H[q].length<=5;C.forEach((c,i)=>{let n;if(few){const h=H.map(x=>x.slice()),T=V.trick.concat({s:q,c});take(h[q],c);if(T.length===4){const w=win(T,V.su);n=(w%2===V.dc%2?1:0)+solve(h,[],w,V.su,V.dc)}else n=solve(h,T,(q+1)%4,V.su,V.dc)}else n=sim(V,H,c,r);v[i]+=sg*(n+(n>=need?2.2:0))})}
    let b=0;C.forEach((c,i)=>{v[i]=v[i]/K+(c===pf?.35:0)-hi(c)*.004;if(v[i]>v[b])b=i});return{t:'play',c:C[b]}}
});
})();
