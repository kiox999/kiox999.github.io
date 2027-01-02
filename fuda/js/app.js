/* 画面の切り替え、設定、カシス、音、オンラインの部屋 */
(function(){
'use strict';
const FD=globalThis.FD,{esc,btn,env,range}=FD,$=q=>document.querySelector(q),K=globalThis.Koubou||{balance:()=>0,spend:()=>false,add:()=>0,track(){},onChange(){}};
const ls=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))}catch(e){}return null};
const SET=Object.assign({cst:false,name:'',bv:50,sv:50,cv:50,month:true,sp:1,quick:false,o:{}},ls('fuda-set')||{}),saveSet=()=>ls('fuda-set',SET);
/* 前の「オン・オフ」の設定から引き継ぐ */
if(SET.bgm===false)SET.bv=0;if(SET.snd===false)SET.sv=0;delete SET.bgm;delete SET.snd;
const REC=ls('fuda-v1')||{};if(!REC.g)REC.g={};if(REC.w)for(const k in FD.wear)if(REC.w[k])FD.wear[k]=REC.w[k];
if(SET.fast)SET.sp=2;delete SET.fast;env.month=SET.month;env.quick=SET.quick;const SPD=()=>[1.6,1.05,.5][SET.sp];
const CPU=['まつ','うめ','さくら','ふじ','きく','もみじ'];
let cur=null,room=null,sol=null,pick=null;

/* ---- 音 ---- */
/* 効果音はすべて1本にまとめて、大きすぎる音と重なりをおさえてから出す（BGMは別） */
let MO=null;const OUT=a=>{if(MO&&MO.context===a)return MO;const g=a.createGain(),c=a.createDynamicsCompressor();c.threshold.value=-18;c.knee.value=8;c.ratio.value=14;c.attack.value=.002;c.release.value=.2;g.gain.value=.9;g.connect(c).connect(a.destination);return MO=g};
let AC=null;const ctx=()=>SET.sv>0||SET.cv>0?mctx():null,mctx=()=>{try{if(AC&&AC.state==='closed')AC=null;AC=AC||new(window.AudioContext||window.webkitAudioContext)();acUp()}catch(e){AC=null}return AC};
/* iPad・iPhoneでは、ほかのアプリから戻ると音の出口が 'interrupted' のまま止まる。戻ったときと画面に触れたときに動かし、それでも進まなければ作りなおす */
let acSick=0,acT=0;const acUp=()=>{if(AC&&AC.state!=='running'){const p=AC.resume();if(p&&p.catch)p.catch(()=>{})}};
function acWake(){if(!AC)return;const a=AC,t=a.currentTime;acUp();clearTimeout(acT);acT=setTimeout(()=>{if(AC===a&&!document.hidden)acSick=a.state==='running'&&a.currentTime>t?0:1},450)}
function acNew(){acSick=0;const o=AC;if(bgN){if(BG[bgN.k].b)BG[bgN.k].p=bgP(bgN);bgN=null}AC=null;try{o.close()}catch(e){}if(mctx()){bgm(bgW,1);acWake()}}
['pointerdown','pointerup','touchend','click','keydown'].forEach(k=>addEventListener(k,()=>{if(!AC)return;if(acSick&&k!=='pointerdown')acNew();else if(AC.state!=='running')acWake()},{capture:true,passive:true}));
addEventListener('pageshow',e=>{if(e.persisted){acWake();bgm(bgW,1)}});addEventListener('focus',()=>{if(AC&&AC.state!=='running')acWake()});
addEventListener('pointerdown',()=>{if(ctx())seLoad()},{once:true,capture:true});
/* 弦をはじく音（合図・勝ち負け）。一度作ったら使い回す */
const PK={};const pluck=(f,t=0,v=.5,d=.9)=>{const a=ctx();if(!SET.sv||!a||a.state!=='running')return;const k=f+'|'+d;let b=PK[k];if(!b){const R=a.sampleRate,n=R*d|0,N=Math.round(R/f),y=(b=PK[k]=a.createBuffer(1,n,R)).getChannelData(0);let p=0;for(let i=0;i<N;i++){p+=((Math.random()*2-1)-p)*.22;y[i]=p}let m=0;for(let i=0;i<N;i++)m+=y[i]/N;for(let i=0;i<N;i++)y[i]-=m;for(let i=N;i<n;i++)y[i]=(y[i-N]*.5+y[i-N+1]*.5)*.9965;let M=0;for(const x of y)M=Math.max(M,Math.abs(x));for(let i=0;i<n;i++)y[i]*=.4/M*Math.min(1,i/(R*.014))*Math.min(1,(n-i)/(R*.12))}
  const s=a.createBufferSource(),g=a.createGain();s.buffer=b;/* はじく音は耳に響きやすいので、高い成分を落として、半分の大きさで鳴らす */const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=Math.min(2400,Math.max(800,f*2.4));lp.Q.value=.3;g.gain.value=v*.5*SET.sv/50;s.connect(lp).connect(g).connect(OUT(a));s.start(a.currentTime+t)};
/* 札とチップは録音。毎回ちがう1つを、高さと大きさを少しゆらして鳴らす */
let seB=null,seL=0;const seN={};
function seLoad(){const a=AC;if(seL||!a)return;seL=1;fetch('se/se4.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{const x=new Int16Array(b),B={};Object.entries(FD.SE.t).forEach(([k,L])=>B[k]=L.map(([o,n])=>{const u=a.createBuffer(1,n,FD.SE.sr),y=u.getChannelData(0);for(let i=0;i<n;i++)y[i]=x[o+i]/32768;return u}));seB=B}).catch(()=>{seL=0})}
/* 札の音の種類：0しぜん（録音） 1さらり（紙がすべる音） 2ことん（木の卓に置く音） 3シンプル */
const seS={};const synth=(a,t)=>{const k=t+'|'+(Math.random()*3|0);if(seS[k])return seS[k];const R=a.sampleRate,n=R*(t===2?.16:.06)|0,b=seS[k]=a.createBuffer(1,n,R),y=b.getChannelData(0),f=[208,196,220][+k.slice(2)];let p=0,q=0;for(let i=0;i<n;i++){const u=i/R;if(t===2)y[i]=(Math.sin(6.2832*f*u)*Math.exp(-u*34)+.35*Math.sin(6.2832*f*2.76*u)*Math.exp(-u*70))*Math.min(1,u/.004)*.34;else{p+=((Math.random()*2-1)-p)*.3;q+=(p-q)*.12;y[i]=(p-q)*Math.pow(1-i/n,3)*Math.min(1,u/.003)*.6}}return b};
const se=(k,v=.6,t=0,rate=1)=>{const a=ctx();if(!SET.cv||!a||a.state!=='running')return;seLoad();const ty=SET.ct|0,cd=k!=='chip'&&k!=='pot';if(cd&&ty>1){const s=a.createBufferSource(),g=a.createGain();s.buffer=synth(a,ty);s.playbackRate.value=(k==='deal'?1.25:k==='draw'?1.12:1)*(.97+Math.random()*.06);g.gain.value=(k==='deal'||k==='shuffle'?.4:k==='draw'?.6:.9)*SET.cv/50;s.connect(g).connect(OUT(a));s.start(a.currentTime+t);return}if(!seB)return;if(cd&&ty===1&&k!=='shuffle'&&k!=='fan')k='sa';const L=seB[k];let i=Math.random()*L.length|0;if(L.length>1&&i===seN[k])i=(i+1)%L.length;seN[k]=i;const s=a.createBufferSource(),g=a.createGain();s.buffer=L[i];s.playbackRate.value=rate*(.97+Math.random()*.06);g.gain.value=v*(.85+Math.random()*.25)*SET.cv/100;s.connect(g).connect(OUT(a));s.start(a.currentTime+t)};
/* 花札は厚くて小さい札：低めに、台を打つ音を重ねる */
/* 秒読みの音：やわらかい「ポン」。最後だけ高く長く */
const pon=(f,d,v)=>{const a=ctx();if(!SET.sv||!a||a.state!=='running')return;const t=a.currentTime,g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*SET.sv/50,t+.008);g.gain.exponentialRampToValueAtTime(.0005,t+d);g.connect(OUT(a));[[f,1],[f*2,.18]].forEach(([q,k])=>{const o=a.createOscillator(),h=a.createGain();o.frequency.value=q;h.gain.value=k;o.connect(h).connect(g);o.start(t);o.stop(t+d+.02)})};
/* 高さが動く短い音 [波形,はじめ,おわり,音量,長さ,遅れ] */
const tn=(w,a,b,v,d,l)=>{const c=ctx();if(!SET.sv||!c||c.state!=='running')return;const t=c.currentTime+(l||0),o=c.createOscillator(),g=c.createGain();o.type=w;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*SET.sv/50,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(OUT(c));o.start(t);o.stop(t+d+.02)};
/* ダーツマシンの電子音。実機は 3.1kHz を中心に 150Hz で細かく震える「ピッ」。そのままだと耳にきついので、
   震えは浅く、倍音は足さず、短く小さく鳴らす。2マークなら「ピピッ」と2回 */
const buzz=(l,n)=>{const c=ctx();if(!SET.sv||!c||c.state!=='running')return;const v=SET.sv/50;for(let i=0;i<n;i++){const t=c.currentTime+l+i*.17,d=.11,o=c.createOscillator(),m=c.createOscillator(),mg=c.createGain(),a=c.createGain(),g=c.createGain();
  o.type='sine';o.frequency.value=3120;m.type='sine';m.frequency.value=150;mg.gain.value=.3;a.gain.value=.7;m.connect(mg).connect(a.gain);o.connect(a).connect(g);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.055*v,t+.008);g.gain.setValueAtTime(.055*v,t+d);g.gain.exponentialRampToValueAtTime(.0006,t+d+.09);g.connect(OUT(c));o.start(t);m.start(t);o.stop(t+d+.1);m.stop(t+d+.1)}};
const SND={count:()=>pon(523.3,.26,.055),go:()=>pon(784,.6,.06),card:()=>se('place',.8,0,env.hana?.9:1),draw:()=>se('draw',.8,0,env.hana?.92:1),dart:(k,x={})=>{/* 刺さる「こつん」のあと、少し間をおいてマシンの電子音。マークの数だけ長く鳴る */
  const P=(f,t,v=.3,d=.5)=>pluck(f,t,v,d),T=[];if(k!=='dud'){tn('sine',330,140,.26,.05,0);tn('triangle',1300,400,.05,.025,0);buzz(.17,x.w>1?2:1)}
  if(k==='dud'){tn('sine',120,70,.14,.1,0);return}T.forEach(y=>tn(...y));
  /* マーク：1つめ、2つめ、3つめと音が上がる */
  
  /* OPEN：明るく駆け上がる「タララン！」。CUT：上から切り落とす「ズバッ」のあとに、低い「ドン」 */
  if(k==='open'){[523.3,659.3,784].forEach((f,i)=>tn('triangle',f,f,.14,.11,.1+i*.075));tn('triangle',1046.5,1046.5,.16,.42,.33);tn('sine',2093,2093,.05,.42,.33);}
  if(k==='cut'){tn('sawtooth',1800,120,.1,.2,.09);tn('square',900,90,.045,.16,.09);tn('sine',150,48,.3,.3,.24);tn('square',98,62,.07,.2,.25)}
  /* 得点：チャリン。続けて入るほど高くなる */
  if(k==='pt'||x.g&&k!=='cut'){const u=[1,1,1.122,1.26][x.n||1],t=k==='open'?.38:.1;[988,1318.5].forEach((f,i)=>tn('sine',f*u,f*u,.1,.22,t+i*.09));tn('sine',1976*u,1970*u,.05,.35,t+.09)}},tally:n=>[523.3,659.3,784].concat(n>=30?[1046.5]:[],n>=60?[1318.5]:[]).forEach((f,i)=>pluck(f,i*.085,.32)),/* ルーレットが1つ進む音。小さく、短く */
  roul:()=>{tn('triangle',540,420,.05,.045,0)},gon:()=>{tn('sine',150,48,.1,.3,.16);tn('sawtooth',196,392,.035,.3,.16);[392,587.3,784].forEach((f,i)=>pluck(f,.5+i*.07,.2));tn('sine',784,784,.05,.5,.66)},usu:end=>{tn('sine',170,52,.13,.22,.42);tn('triangle',90,60,.05,.12,.42);if(end)[392,349.2,311.1,233.1].forEach((f,i)=>pluck(f,.75+i*.16,.22))},cfx:()=>{[0,1,2].forEach(i=>tn('sine',190,55,.1,.13,.18+i*.17));[392,523,659,784].forEach((f,i)=>pluck(f,.72+i*.1,.2))},boom:()=>{tn('sine',330,62,.18,.42,0);[[520,.2],[680,.3],[860,.38]].forEach(([f,t])=>tn('sine',f,f*1.5,.045,.09,t));pluck(392,.42,.2);pluck(587.3,.5,.22)},take:()=>se('shove',.8,0,env.hana?.92:1),fan:()=>se('fan',.75),shuf:()=>{se('shuffle',.8);range(5,i=>se('deal',.7,.8+i*.1))},deal:()=>range(6,i=>se('deal',.7,i*.1+Math.random()*.015,env.hana?.92:1)),chip:()=>{se('chip',.8);if(Math.random()<.5)se('chip',.5,.08)},pot:()=>se('pot',.8),acc:()=>{pluck(392,0,.5);pluck(587.3,.09,.6)},hakkaku:()=>[[0,220,.4],[.17,220,.4],[.36,293.7,.48],[.4,440,.4]].forEach(([t,f,v])=>pluck(f,t,v,t>.3?1.2:.5)),waza:()=>{pluck(440,0,.28,.5);pluck(659.3,.1,.3);pluck(880,.2,.24)},win:()=>[392,440,523.3,659.3,784].forEach((f,i)=>pluck(f,i*.09,.55)),lose:()=>[523.3,440,349.2].forEach((f,i)=>pluck(f,i*.15,.42)),turn:()=>{tn('sine',370,300,.055,.1,0);tn('triangle',740,600,.014,.05,0)},tick:()=>pluck(1046.5,0,.2,.12),st:()=>{pluck(784,0,.4);pluck(1046.5,.07,.36)}};
/* ぶたの鳴き声（録音）。3通りから選ぶ */
let puB=[];const puLoad=()=>{const a=ctx();if(!a||puB.length)return;puB=[0,0,0];puB.forEach((_,i)=>fetch(`se/buta${i+1}.m4a`).then(r=>r.arrayBuffer()).then(b=>a.decodeAudioData(b)).then(b=>puB[i]=b).catch(()=>{}))};
/* GAME SHOT：重い一撃 → せり上がる音 → 和音とファンファーレ。最後の音を長く伸ばす */
const TN0=tn;SND.shot=()=>{/* 大きい演出の音は、ほかの音の6割におさえる */const tn=(ty,a,b,g,...r)=>TN0(ty,a,b,g*.6,...r);tn('sine',240,42,.42,.32,0);tn('triangle',1500,300,.07,.03,0);tn('sawtooth',180,1500,.045,.36,.1);tn('sine',360,3000,.03,.36,.1);
  [82.4,164.8,246.9,329.6].forEach(f=>{tn('sawtooth',f,f,.05,.9,.48);tn('square',f*2,f*2,.018,.7,.48)});tn('sine',110,40,.4,.4,.48);
  [[659.3,.48,.13],[830.6,.6,.13],[987.8,.72,.13],[1318.5,.84,1.1]].forEach(([f,t,d])=>{tn('triangle',f,f,.15,d,t);tn('square',f,f,.03,d,t)});tn('sine',2637,2637,.04,1,.84);tn('sine',1975.5,1975.5,.03,1,.84)};
SND.call=b=>{if(b){pluck(659.3,0,.42);pluck(987.8,.09,.5);pluck(1318.5,.18,.4)}else{tn('sine',440,440,.04,.1,0);tn('sine',587.3,587.3,.04,.2,.08)}};
/* ファンタジーランド：幕が閉まる → ドン → 文字 → 幕が開く。招待券：すべり込む音と、判子 */
SND.fland=()=>{se('fan',.55);tn('sine',130,46,.11,.34,.5);tn('triangle',82,55,.05,.16,.5);[196,246.9,293.7,392].forEach((f,i)=>tn('triangle',f,f,.035,.34,.62+i*.09));tn('sine',587.3,587.3,.03,.5,1);se('fan',.6,2.15);[392,493.9,587.3,784].forEach((f,i)=>tn('triangle',f,f,.032,.26,2.2+i*.08))};
SND.ftick=()=>{se('shove',.7);tn('sine',160,55,.1,.2,.62);tn('triangle',95,60,.045,.12,.62);[293.7,392,493.9].forEach((f,i)=>tn('triangle',f,f,.035,.24,.8+i*.09))};
/* 演出の音。叫ぶせりふは太鼓、知らせは案内の2音、判子は「ドン」のあとに結果の音。弦の音は使わない */
SND.say=k=>{const m=k==='doubt'?1.22:k==='kaku'?.86:1;(k==='kaku'?[0,.13,.26]:[0,.13]).forEach((t,i,L)=>{const z=i===L.length-1;tn('sine',230*m,78*m,z?.1:.06,z?.26:.13,t);tn('triangle',500*m,250*m,.03,.06,t)})};
SND.ann=()=>{tn('sine',659.3,659.3,.05,.32,.05);tn('sine',523.3,523.3,.05,.5,.27)};
SND.stamp=ok=>{tn('sine',165,52,.12,.2,.1);tn('triangle',300,120,.04,.06,.1);if(ok){tn('sine',523.3,523.3,.05,.16,.38);tn('sine',784,784,.05,.4,.5)}else tn('sine',246.9,185,.065,.42,.38)};
SND.baba=()=>{tn('sine',392,147,.07,.5,.05);tn('triangle',196,98,.04,.3,.5)};
SND.buta=()=>{const a=ctx(),L=puB.filter(Boolean);if(!SET.sv||!a||a.state!=='running')return;if(!L.length){SND.acc();return}const s=a.createBufferSource(),g=a.createGain();s.buffer=L[Math.random()*L.length|0];s.playbackRate.value=.95+Math.random()*.12;g.gain.value=.36*SET.sv/50;s.connect(g).connect(OUT(a));s.start(a.currentTime+.18)};
/* クリケットとファンタジーランドの拍手。名前が出そろうところで入って、2秒半で消える */
let clB=[];const clLoad=()=>{const a=ctx();if(!a||clB.length)return;clB=[0,0];clB.forEach((_,i)=>fetch(`se/clap${i+1}.m4a`).then(r=>r.arrayBuffer()).then(b=>a.decodeAudioData(b)).then(b=>clB[i]=b).catch(()=>{}))};
SND.clap=(d=.7)=>{const a=ctx(),L=clB.filter(Boolean);if(!SET.sv||!a||a.state!=='running'||!L.length)return;const s=a.createBufferSource(),g=a.createGain();s.buffer=L[Math.random()*L.length|0];g.gain.value=.45*SET.sv/50;s.connect(g).connect(OUT(a));s.start(a.currentTime+d)};
const EVS={deal:'deal',play:'card',put:'card',get:'take',flip:'draw',draw:'draw',meld:'fan',pair:'take',take:'take',chip:'chip',settle:'pot',rev:'acc',koi:'acc',doubt:'acc',cut:'acc',yaku:'acc',coin:'chip'};

/* ---- BGM ---- 頭（f）から鳴らし、s〜e をくり返す。前奏つきの曲は f:0（_tools/mkloop*.py） */
const BG={shinobi:{u:'bgm-shinobi.m4a',f:0,s:4.058,e:48.916},bouken:{u:'bgm-bouken.m4a',f:0,s:5.108,e:155.064},hana2:{u:'bgm-hana2.m4a',f:0,s:4.068,e:56.828},yoru:{u:'bgm-yoru.m4a',f:0,s:18.388,e:51.524},hana:{u:'bgm-hana.m4a?v=2',e:31.8866},trump:{u:'bgm-trump.m4a?v=2',f:0,s:14.488,e:100.566},sol:{u:'bgm-sol.m4a',e:76.7802},yoko:{u:'bgm-yoko.m4a',f:0,s:16.188,e:51.115},bet:{u:'bgm-bet.m4a',f:0,s:5.558,e:53.557},speed:{u:'bgm-speed.m4a',f:0,s:14.438,e:46.492},kekka:{u:'bgm-kekka.m4a',f:0,s:15.766,e:53.681,a:.02}};
/* shinobi：だまし合い・正体かくし。hana2：長くなる花札。bouken：敵と戦うソリティア */
const SB={scoundrel:'bouken',capture:'bouken',fantastic4:'bouken'},GB={kaito:'shinobi',fuse:'shinobi',tanuki:'shinobi',sheriff:'shinobi',usu:'shinobi',doubt:'shinobi',hachi:'hana2',roppyaku:'hana2',mushi:'hana2',cricket:'yoru',dobon:'yoru',buta:'yoru',tako:'yoru',baba:'yoru',n99:'yoru',indian:'bet',poker:'bet',blackjack:'bet',highlow:'bet',bacc:'bet',keiba:'bet',ooru:'bet',speed:'speed'},bgOf=g=>GB[g]||(FD.games[g].cat==='hana'?'hana':'trump');
let bgN=null,bgW='';const bgG=()=>.32*Math.pow(SET.bv/50,1.5);
/* re：対戦の途中で曲を行き来するとき。前に止めた所から続ける */
const bgP=n=>{const B=BG[n.k],a=B.s||.5,e=Math.min(B.e,B.b.duration),x=n.o+n.g.context.currentTime-n.t;return x<e?x:a+(x-a)%(e-a)};
function bgm(k,re){bgW=k||'';const on=SET.bv>0&&k&&!document.hidden;
  if(bgN&&(!on||bgN.k!==k)){if(re&&BG[bgN.k].b)BG[bgN.k].p=bgP(bgN);const n=bgN,a=n.g.context;bgN=null;n.g.gain.cancelScheduledValues(a.currentTime);n.g.gain.setTargetAtTime(0,a.currentTime,.18);setTimeout(()=>{try{n.s.stop()}catch(e){}},900)}
  if(!on||bgN)return;const a=mctx(),B=BG[k];if(!a)return;
  const go=()=>{if(bgW!==k||!SET.bv||document.hidden||bgN)return;const s=a.createBufferSource(),g=a.createGain();s.buffer=B.b;s.loop=true;s.loopStart=B.s||.5;s.loopEnd=Math.min(B.e,B.b.duration);g.gain.value=0;g.gain.setTargetAtTime(bgG(),a.currentTime,re?.12:B.a||.35);s.connect(g).connect(a.destination);const o=re&&B.p||(B.f===0?0:.5);B.p=0;s.start(0,o);bgN={k,s,g,o,t:a.currentTime}};
  bgLoad(k).then(ok=>ok&&go())}
/* 先に読んでおく（最終結果の曲は、対戦が終わった時点で読みはじめる） */
const bgLoad=k=>{const B=BG[k],a=mctx();if(!a||!SET.bv)return Promise.resolve(0);return B.l=B.l||fetch(B.u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((y,n)=>a.decodeAudioData(b,y,n))).then(b=>{B.b=b;return 1}).catch(()=>{B.l=0;return 0})};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)acWake();bgm(bgW,1)});
/* ---- アプリとして入れる ---- ブラウザが対応していれば確認画面を出し、なければ入れ方を案内する */
let ip=null;const isApp=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true,instB=()=>{$('#inst').hidden=isApp()};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ip=e;instB()});addEventListener('appinstalled',()=>{ip=null;$('#inst').hidden=true;shut();toast('アプリを入れました')});
instB();
async function install(){if(ip){const p=ip;ip=null;p.prompt();try{await p.userChoice}catch(e){}return}
  const u=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(u)||/Mac/.test(u)&&navigator.maxTouchPoints>1,an=/Android/.test(u),L=ios?['Safari でこのページを開く','下の「共有」ボタン（四角から矢印）を押す','「ホーム画面に追加」を選ぶ']:an?['右上の「⋮」を押す','「Chrome で開く」があれば、先にそれで開きなおす','「ホーム画面に追加」か「アプリをインストール」を選ぶ']:['Chrome か Edge でこのページを開く','アドレス欄の右はしにある、インストールの印を押す','「インストール」を選ぶ'];
  dlg(head('アプリを入れる')+`<div class="db"><ol class="ins">${L.map(x=>`<li>${x}</li>`).join('')}</ol><p class="nt">CPU対戦とソリティアは、通信なしでも遊べます。</p></div>`)}
/* 横丁の曲は、最初にどこか触ってから（それまでブラウザが音を止めている） */
['click','keydown'].forEach(t=>addEventListener(t,function f(e){if(!$('#gate').hidden)return;removeEventListener(t,f);if(!bgW&&!(e.target.closest&&e.target.closest('a')))bgm('yoko')}));
/* 札の絵を先に読んでおく（配られた直後に白くならないように） */
const PL={};const preload=h=>{const x=h?'h':'t',k=x+FD.wear[x+'f']+FD.wear[x+'b'];if(PL[k])return;PL[k]=range(h?48:54,i=>x+i).concat(x+'b').map(x=>{const i=new Image();i.src=FD.img(x);if(i.decode)i.decode().catch(()=>{});return i})};

/* ---- 小さな知らせ ---- */
let tt;const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2200)};
const CALL1=/^(ニル！|じゅうろく！|ページワン！|ノック！|ジン！|カナスタ！|赤いカナスタ！|♠Q！|ファンタジーランド(へ|続行)|都落ち|反則あがり|バースト|鬼札！|怪盗！|切り札は(スペード|ハート|ダイヤ|クラブ)|切り札なし)$/,CALL2=/^(1人とばし|逆回り|＋\d+枚|\d+人スキップ|9リバース|11バック|しばり|数字しばり|\d+連続！|ハート解禁|切り札請求|.{1,3}にする|ダイヤの7|(スペード|ハート|ダイヤ|クラブ|グランド|ヌル)(・オープン)?)$/,CALL3=/^(もう1回|ポン|チー|追加！|あと1枚|ハンド)$/;
/* 山場の言葉ごとの演出。帯の色と動きを変える。続けて出るときは、前のが終わるまで待つ */
const FXT=[[/^(革命|下剋上)/,'kaku'],[/ドボン/,'dobon'],[/^爆発/,'baku'],[/^ダウト/,'doubt'],[/^(ナポレオン！|地主！)$/,'oya'],[/^(こいこい！|サゲ！)$/,'koi'],[/^スコパ！$/,'scopa'],[/^(ストップ！|51！)$/,'stop'],[/^切り札(は|なし)/,'kiri'],[/^役がずれた$/,'zure']];
let fxT=0;FD.fxLeft=()=>Math.max(0,fxT-Date.now());
/* 画面に大きく出すものは、必ず1つずつ。前のが終わってから次を出す（ms 次を待たせる時間、d 出すまでの間） */
const slot=(ms,f,d=0)=>{const c=cur,w=Math.max(d,fxT-Date.now());fxT=Date.now()+w+ms;setTimeout(()=>{if(cur!==c)return;$$('.bfx,.splash,.cfx,.gon,.usf').forEach(e=>e.remove());f()},w)};
/* 誰がやったかを書かなくていいもの：場の全員にかかること、出た札を見ればわかること */
const NN=/^(切り札|革命|階段革命|下剋上|\d切り！|ろくろ首|救急車|砂嵐|.+ボンバー！|爆弾！|ロケット！|♠Q！|鬼札！|トランプ |ドミノ |ノー|バルビュ|.+の勝ち|達成！|届かず|役がずれた|盗まれた|もう誰も返せません)/;
const fx=(t,cls,who,mute)=>{slot(1450,()=>{/* 口に出して言うせりふ（！で終わる）は、ギザギザの吹き出しにする */const st=/stamp/.test(cls),sh=/[！!]$/.test(t)&&!st,e=document.createElement('div');/* せりふでないもの（切り札の発表など）は、上から出る案内の帯にする */e.className='bfx '+cls+(sh?' shout':st?'':' ann');e.setAttribute('role','status');e.innerHTML=`<div>${who?`<small>${esc(who)}</small>`:''}<strong style="font-size:min(${sh?80:92}px,${((sh?56:74)/(Math.max(3,[...t].length)+.4)).toFixed(1)}vw)"${sh||st?'':' class="an"'}>${esc(t)}</strong></div>`;$('#play').appendChild(e);/* 音は、出た瞬間に鳴らす。ドボンとあがりは別の音がある */if(!mute&&cls!=='dobon'){if(st)SND.stamp(/ok/.test(cls));else if(cls==='baba')SND.baba();else if(sh)SND.say(cls);else SND.ann()}setTimeout(()=>e.remove(),1500)})},fxWho=(s,t)=>s>=0&&!NN.test(t||'')?s===env.me?'あなた':env.names[s]||'':'';
const splash=(t,big,sub,cl)=>{const e=document.createElement('div');e.className='splash'+(big?' big':'')+(cl?' cl':'');e.textContent=t;if(sub!=null)e.classList.add(big?'ha':'wz');if(sub){const u=document.createElement('small');u.textContent=sub;e.prepend(u)}e.style.fontSize=`min(${big?92:sub!=null?48:62}px,${(86/(Math.max(2,[...t].length)+1.7)).toFixed(1)}vw)`;$('#tbl').parentNode.appendChild(e);setTimeout(()=>e.remove(),sub!=null?1550:1150)};
const count=(t,go)=>{document.querySelectorAll('.cdn').forEach(e=>e.remove());const e=document.createElement('div');e.className='cdn'+(go?' go':'');e.textContent=t;$('#play').appendChild(e);setTimeout(()=>e.remove(),go?800:880)};
const trap=()=>{if(!history.state||!history.state.f)history.pushState({f:1},'')};
const dlg=(h,cls='')=>{trap();const d=$('#dlg');d.className=cls;d.innerHTML=h;if(!d.open)d.showModal();d.scrollTop=0;return d};
const shut=()=>{const d=$('#dlg');if(d.open)d.close()};
const head=t=>`<div class="dh"><h2>${t}</h2><button type="button" class="xb" data-d="close" aria-label="閉じる">×</button></div>`;
const show=v=>{if(v!=='play'&&AC)bgm('yoko');if(v!=='play'&&ro){ro=false;rk='';$('#rp').hidden=true;$('#play').classList.remove('dock');$('#rb').setAttribute('aria-expanded',false)}['home','lobby','play'].forEach(x=>$('#'+x).hidden=x!==v);document.body.dataset.v=v;if(v!=='home')trap();scrollTo(0,0)};

/* ---- カシス ---- 持ちこんだ分は fuda-esc に控え、ゲームが途切れても返せるようにする */
const bal=()=>K.balance(),purse=()=>{$('#bal').textContent=bal().toLocaleString('ja-JP')};
const payIn=(g,x,sid)=>{if(!K.spend(x,`${FD.games[g].name}に持ちこみ`,'fuda'))return false;ls('fuda-esc',{g,sid,amt:x});purse();return true};
const payOut=()=>{const e=ls('fuda-esc');ls('fuda-esc',null);if(e&&e.amt>0)K.add(e.amt,`${FD.games[e.g]?FD.games[e.g].name:'ゲーム'}から持ち帰り`,'fuda');purse();return e?e.amt:0};
const inPlay=(V,q)=>V.phase==='end'?0:V.g==='poker'?V.in[q]:V.g==='keiba'?V.bets[q]?FD.sum(V.bets[q].map(b=>b.x)):0:V.g==='indian'?V.bet[q]:V.g==='dobon'?0:V.g==='blackjack'?(V.hands[q].length?FD.sum(V.hands[q].map(h=>h.b)):V.bets[q]||0):V.bets[q]?FD.sum(V.bets[q]):0;

/* 難易度：ルールを覚えて、遊べるようになるまでの大変さ（1〜5） */
const DF={fuse:4,spades:3,gonin:4,sheriff:3,fantastic4:3,mstack:2,multi:2,tanuki:3,scoundrel:2,capture:3,acesup:1,montecarlo:1,montana:2,thieves:3,garden:3,clock:2,tricks3:2,kaito:2,skat:5,roppyaku:3,scopa:2,dou:3,cribbage:4,durak:3,hachi:5,cricket:3,dobon:2,indian:2,usu:1,gwhist:3,koikoi:3,hanaawase:2,mushi:2,oicho:2,daifugo:2,shichi:1,baba:1,doubt:1,shinkei:1,speed:1,seven:3,napoleon:4,hearts:3,page:2,fifty:2,gin:3,ofc:4,canasta:4,barbu:4,bridge:5,tako:1,n99:2,golf:2,whist:2,ohhell:3,buta:1,poker:3,blackjack:2,highlow:1,bacc:1,keiba:1,ooru:2,klondike:2,freecell:3,spider:3,pyramid:1,tripeaks:1,golfs:1},DW=['','すぐ遊べる','かんたん','ふつう','やや難しい','難しい'];
/* 星は2種類。プレイ難易度＝ルールを覚える手間。クリア難易度＝1人遊びの、完成のしにくさ */
const CF={fantastic4:4,multi:2,scoundrel:4,capture:4,acesup:5,montecarlo:4,montana:4,thieves:5,garden:3,clock:1,klondike:3,freecell:2,spider:4,pyramid:3,tripeaks:3,golfs:4},CW=['','ほぼ解ける','解きやすい','ふつう','解きにくい','なかなか解けない'];
const st5=(t,n,w)=>`<span class="df"${t?'':` role="img"`} aria-label="${t||'プレイ難易度'} 5段階の${n}">${t?`<b>${t}</b>`:''}<i>${'★'.repeat(n)}</i><i class="o">${'★'.repeat(5-n)}</i>${t?`<em>${w}</em>`:''}</span>`;
/* 遊び方でクリアのむずかしさが大きく変わるものは、選んでいる遊び方の★を出す */
const CFM={fantastic4:{2:3,0:4,1:5}},cfOf=(id,o)=>CFM[id]&&o?CFM[id][o.m||0]||CF[id]:CF[id];
const star=(id,w,o)=>w?st5('プレイ難易度',DF[id],DW[DF[id]])+(CF[id]?st5('クリア難易度',cfOf(id,o),CW[cfOf(id,o)]):''):st5('',DF[id]);
/* ================= ホーム ================= */
const CH={fuse:'爆',spades:'剣',gonin:'五',sheriff:'官',fantastic4:'四',mstack:'協',multi:'積',tanuki:'狸',scoundrel:'悪',capture:'捕',acesup:'捨',montecarlo:'対',montana:'並',thieves:'賊',garden:'園',clock:'時',tricks3:'三',kaito:'盗',skat:'伏',roppyaku:'六',scopa:'掃',dou:'闘',cribbage:'釘',durak:'愚',hachi:'八',cricket:'的',dobon:'沈',indian:'額',usu:'鈍',gwhist:'独',ofc:'段',canasta:'籠',barbu:'髭',bridge:'約',koikoi:'来',mushi:'虫',hearts:'心',page:'頁',fifty:'止',gin:'組',highlow:'高',bacc:'庄',pyramid:'塔',tripeaks:'峰',golfs:'芝',tako:'蛸',n99:'九',keiba:'馬',ooru:'間',golf:'球',whist:'静',ohhell:'獄',buta:'豚',hanaawase:'花',oicho:'株',daifugo:'富',shichi:'七',baba:'婆',doubt:'嘘',shinkei:'憶',speed:'速',seven:'橋',napoleon:'皇',poker:'賭',blackjack:'廿一',klondike:'金',freecell:'空',spider:'蜘'};
const NM=id=>(FD.games[id]||FD.sols[id]).name,SNM=id=>(FD.games[id]||FD.sols[id]||{}).sn||NM(id),NS=G=>G.ns||range(G.max-G.min+1,i=>G.min+i);
/* 並べかえと絞りこみ。並びだけ覚えておき、絞りこみは開くたびに戻す */
/* 棚の見出しと並び。中は、有名・かんたんなものから重いものへ。新しいゲームはここに足す（書き忘れたものは、近い見出しの最後に出る） */
const GR=[['hana','花札','koikoi hanaawase mushi roppyaku hachi oicho'],
  ['std','クラシック','baba shinkei shichi daifugo speed doubt page buta usu n99 durak'],
  ['set','セットコレクション','tako fifty golf scopa seven gin cricket cribbage canasta ofc'],
  ['trick','トリックテイキング','hearts whist spades tricks3 gwhist ohhell tanuki napoleon gonin barbu skat bridge'],
  ['role','ロール＆チーム','dou kaito fuse sheriff mstack'],
  ['cash','カジノゲーム','blackjack poker highlow bacc keiba ooru indian dobon'],
  ['sol','ソリティア','klondike spider freecell pyramid tripeaks golfs montecarlo acesup clock garden montana thieves multi fantastic4 capture scoundrel']].map(([k,t,l])=>[k,t,l.split(' ')]),
  CT=GR.map(([k,t])=>[k,t]),ctOf=id=>(GR.find(g=>g[2].includes(id))||[FD.sols[id]?'sol':FD.games[id].cat==='hana'?'hana':FD.games[id].cash?'cash':'std'])[0],FL={c:'',n:'',d:''};
const ALL=()=>{const A=FD.order.concat(Object.keys(FD.sols));return GR.flatMap(([k,,l])=>l.filter(id=>A.includes(id)).concat(A.filter(id=>!l.includes(id)&&ctOf(id)===k)))},plays=id=>(REC.g[id]||{}).n||0;
/* 看板の名前：いちばん長い行の字数（半角は0.7字）を渡して、幅に収まる大きさにする */
const sign=t=>{const L=t.split('<br>'),n=Math.max(...L.map(x=>[...x].reduce((a,c)=>a+(c.charCodeAt(0)<256?.7:1),0)));return`<span class="nr"><b${L.length>1?' class="two"':''} style="--n:${n};--m:${[...t.replace('<br>','')].length}">${t}</b></span>`};
const tile=(id,n)=>`<button type="button" class="tile y${n%5}" data-g="${id}"><span class="aw"></span><span class="lt" aria-hidden="true">${CH[id]}</span>${sign((FD.games[id]||FD.sols[id]||{}).tn||NM(id))}<span class="art"><img src="shots/${id}.webp?v=d240cf" width="436" height="314" loading="lazy" decoding="async" alt="" draggable="false"></span><span class="dai"><small>${FD.games[id]?FD.games[id].sub:'1人'}</small></span><span class="cp">${star(id)}${LEAD[id]}</span></button>`;
const SO=[['cat','種類ごと'],['easy','かんたんな順'],['hard','難しい順'],['rec','よく遊ぶ順']];
/* 部屋の中で選ぶときは、いま居る人数で遊べるものだけを並べる */
const inRoom=()=>room&&document.body.dataset.v==='lobby'?room.list().length||1:0;
const seatN=(m,l)=>{const G=FD.games[m.g];if(!G)return 0;const mx=m.g==='poker'&&(m.o||{}).type==='draw'?5:G.max,lo=Math.max(2,l),L=NS(G).filter(x=>x>=lo&&x<=mx);return L.find(x=>x>=Math.min(mx,m.n||G.n))||L[L.length-1]||0};
function shelf(){const A=ALL(),so=SO.some(x=>x[0]===SET.so)?SET.so:'cat',rm=inRoom(),L=A.filter(id=>{const G=FD.games[id];if(rm&&!(G&&seatN({g:id,o:{}},rm)))return false;return(!FL.c||ctOf(id)===FL.c)&&(!FL.n||(G?NS(G).includes(+FL.n):FL.n==='1'))&&(!FL.d||DF[id]===+FL.d)});
  const put=a=>`<div class="tiles">${a.map(id=>tile(id,A.indexOf(id))).join('')}</div>`,by=f=>L.slice().sort((a,b)=>f(a)-f(b)||A.indexOf(a)-A.indexOf(b));
  $('#shelf').innerHTML=!L.length?'<p class="nog">この条件で遊べるゲームはありません</p>':so==='cat'?CT.map(([k,t])=>{const a=L.filter(id=>ctOf(id)===k);return a.length?`<h2>${t}</h2>${put(a)}`:''}).join(''):put(by(so==='easy'?id=>DF[id]:so==='hard'?id=>-DF[id]:id=>-plays(id)));
  const on=FL.c||FL.n||FL.d;$('#cnt').textContent=rm>1?`${rm}人で遊べる${L.length}種`:`${L.length}種`;if(rm){const e=$(`#shelf [data-g="${room.m.g}"]`);if(e)e.classList.add('sel')}$('#frs').hidden=!on}
function filters(){const sel=(k,l,o,v)=>`<label><span>${l}</span><select data-f0="${k}">${o.map(([x,t])=>`<option value="${x}"${String(v)===String(x)?' selected':''}>${t}</option>`).join('')}</select></label>`;
  const rm=inRoom(),N=[1,2,3,4,5,6].filter(i=>!rm||i>=Math.max(2,rm));if(rm){if(FL.c==='sol')FL.c='';if(FL.n&&!N.includes(+FL.n))FL.n=''}
  $('#flt').innerHTML=sel('c','種類',[['','すべて']].concat(rm?CT.filter(x=>x[0]!=='sol'):CT),FL.c)+sel('n','人数',[['','すべて']].concat(N.map(i=>[i,i+'人で'])),FL.n)+sel('d','難しさ',[['','すべて']].concat([1,2,3,4,5].map(i=>[i,'★'.repeat(i)+' '+DW[i]])),FL.d)+sel('so','並び',SO,SET.so||'cat')+`<p><b id="cnt"></b><button type="button" id="frs" hidden>条件をリセット</button></p>`}
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.f0;if(!k)return;if(k==='so'){SET.so=e.target.value;saveSet()}else FL[k]=e.target.value;shelf()});
document.addEventListener('click',e=>{if(e.target.id==='frs'){FL.c=FL.n=FL.d='';filters();shelf()}});
function home(){
  show('home');$('#home .ft').before($('#flt'),$('#shelf'));purse();env.hana=false;filters();shelf();
  const lv=ls('fuda-live');$('#cont').innerHTML=lv&&(lv.g||lv.room)?`<button type="button" class="btn pri" data-h="cont">${lv.g?`${NM(lv.g)}の続き${lv.mode==='cpu'?'':'（部屋 '+esc(lv.room.code)+'）'}`:`部屋 ${esc(lv.room.code)} にもどる`}</button>`:''}
const seg=(k,c,v,l)=>`<div class="seg${/tl$/.test(k)?' five':''}" role="group" aria-label="${l}">${c.map(([x,t,off])=>`<button type="button" data-o="${k}:${x}" class="${String(v)===String(x)?'on':''}" aria-pressed="${String(v)===String(x)}"${off?' disabled':''}>${t}</button>`).join('')}</div>`;
const getO=id=>{const G=FD.games[id]||{},s=SET.o[id]||{},o={};((FD.games[id]||FD.sols[id]).opts||[]).forEach(q=>o[q.k]=s[q.k]!==undefined&&(q.b||q.c.some(c=>c[0]===s[q.k]))?s[q.k]:q.d);return{o,n:G.id&&NS(G).includes(s.n)?s.n:G.n,lv:s.lv==null?1:s.lv,tl:s.tl==null?30:s.tl}};
const LEAD={fuse:'爆弾魔のうそを見抜き、爆発を止める',spades:'味方と2人で、言った組数を取りきる',gonin:'2人と3人に分かれて、絵札を取り合う',koikoi:'役ができたら勝負どころ。やめるか、続けるか',hanaawase:'同じ月の花を合わせて、点の高い札を取る',mushi:'「鬼札」は何にでも合う。短く遊べる花合わせ',roppyaku:'先に600点。四光がそろえば、その場で勝ち',hachi:'配られた瞬間から役がつく、本格派の花札',oicho:'月を足して、一の位が9に近いほうが勝ち',baba:'最後に1枚だけ残った人の負け',shinkei:'場所を覚えて、同じ数字を2枚めくる',shichi:'7から順につなげて、手札をなくす',daifugo:'強い札を出して、先にあがる。革命で大逆転',speed:'順番なしの早出し。1つ違いの札を重ねる',doubt:'うそをついて出せる。ばれたら全部引き取り',page:'同じマークか数字を出して、手札をなくす',buta:'輪から1枚めくる。同じマークが続いたら引き取り',usu:'誰かがそろえたら、コインの取り合い',n99:'合計が99を超えたら負け。押しつけ合い',tako:'裏の札を、Aから順の場所へ。先に全部表にする',fifty:'同じマークを集めて、51に近づける',golf:'裏の6枚を入れ替えて、合計を小さくする',scopa:'足し算で場の札を取る。全部取れば「スコパ」',seven:'同じ数字か連番を3枚。手札を先になくす',gin:'組をつくって、余りが少ないうちに終わらせる',cricket:'ダーツのクリケットを、トランプで',cribbage:'15や連番で点をためて、先にゴールする',canasta:'同じ数字を7枚集めれば「カナスタ」',ofc:'13枚を上・中・下に置いて、役をつくる',hearts:'♥と♠Qは減点。取らずに押しつける',whist:'向かいの人と組んで、相手より多く取る',tricks3:'ねらうのは3組ちょうど。4組取ると減点',gwhist:'前半で強い手札を集めて、後半で勝負',ohhell:'何組取れるか予想して、ぴったり当てる',tanuki:'切り札も点のマークも、伏せた札で決まる',napoleon:'誰が味方かは秘密。絵札を取り合う',barbu:'取る、逃げる、早く出す。7種目で競う',skat:'競り勝った1人が、2人を相手に戦う',bridge:'取る組数を味方と約束して、守りきる',dou:'地主1人に、農民2人。先に出しきれば勝ち',durak:'攻めて、守る。最後まで札が残ったら負け',kaito:'正体を隠した怪盗が、ダイヤの7をねらう',sheriff:'金をねらう強盗、追う保安官、街を守る市長',mstack:'相談しながら、4人全員の手札を出しきる',blackjack:'21に近いほうが勝ち。超えたら、そこで負け',poker:'役の強さと、はったりで勝負',highlow:'次の札は上か、下か。やめどきが肝心',bacc:'どちらの手が9に近いか、賭けるだけ',keiba:'4枚のAが走る。1着はどれ？',ooru:'次の札が2枚の間に入るか。いくら賭ける？',indian:'自分の札だけ見えない。相手の賭け方で読む',dobon:'場の札と手札の合計が同じなら「ドボン！」',klondike:'赤と黒を交互に重ねて、Aから順に積む',spider:'KからAまで並べると、まとめて消える',freecell:'札は全部見える。4つの空きでやりくり',pyramid:'足して13になる2枚を取って、山を崩す',tripeaks:'1つ違いの札を続けて取り、3つの山を崩す',golfs:'1つ違いの札を取る。山札は1周だけ',montecarlo:'となり合う同じ数字を、2枚ずつ取る',acesup:'同じマークの弱い札を捨てて、Aだけ残す',clock:'時計の形に積んで、文字盤の数字にそろえる',garden:'花束の16枚をうまく使って、花壇を空にする',montana:'すきまに1枚ずつ動かして、2からKまで並べる',thieves:'2組104枚。動かせるのは1枚ずつ',multi:'役のちがう4人を動かして、手札を出しきる',fantastic4:'4枚のパーティで、敵のピラミッドを崩す',capture:'倒した敵の札が、自分の手札になる',scoundrel:'武器と薬で、44枚の迷宮を抜ける'};
const $$=q=>[...document.querySelectorAll(q)];
function setup(id,online){const same=$('#dlg').open&&pick&&pick.id===id&&$('#dlg .rr'),was=same?$$('#dlg details').map(d=>d.open):[],wy=same?$('#dlg').scrollTop:0;
  const G=FD.games[id],D=FD.sols[id];/* 練習のあとは、練習用の空の設定を持ちこさない */pick=Object.assign({id},pick&&pick.id===id&&!pick.les?pick:getO(id));pick.online=online;const P=pick,L=(G||D).opts,rec=REC.g[id];
  if(G&&G.cash&&P.o.stake&&bal()<50)P.o.stake=false;if(G&&G.cash&&P.o.stake)while(P.o.buy>bal())P.o.buy=P.o.buy===500?300:P.o.buy===300?100:50;
  const row=(l,h)=>`<div class="row"><span>${l}</span>${h}</div>`;let h='';
  if(G&&G.max>G.min){const nn=id==='poker'&&P.o.type==='draw'?5:G.max;P.n=Math.min(P.n,nn);if(inRoom())P.n=NS(G).find(x=>x<=nn&&x>=Math.max(2,inRoom(),P.n))||P.n;h+=row(G.cash&&G.min===1?'席の数':'人数',seg('n',NS(G).filter(x=>x<=nn).map(x=>[x,x+'人',!!inRoom()&&x<Math.max(2,inRoom())]),P.n,'人数'))}
  if(G&&G.lv)h+=row('CPU',seg('lv',[[0,'よわい'],[1,'ふつう'],[2,'つよい']],P.lv,'CPUの強さ'));
  if(G&&G.live!==true){if(online&&!P.tl)P.tl=60;h+=row('持ち時間',seg('tl',(online?[]:[[0,'なし']]).concat([10,20,30,60].map(x=>[x,x+'秒'])),P.tl,'1手の持ち時間'))}
  const B=L.filter(q=>q.b);L.filter(q=>!q.b).forEach(q=>h+=row(q.l,seg('o.'+q.k,q.c.map(([v,t])=>[v,t,q.k==='buy'&&P.o.stake&&v>bal()]),P.o[q.k],q.l)));
  if(G&&G.pre){const at=G.pre.findIndex(([,o])=>Object.keys(o).every(k=>P.o[k]===o[k]));h+=`<div class="row"><span>ローカルルール</span><div class="seg" role="group" aria-label="ローカルルール">${G.pre.map(([t],i)=>`<button type="button" data-o="pre:${i}" class="${i===at?'on':''}" aria-pressed="${i===at}">${t}</button>`).join('')}</div></div>`}
  if(B.length&&B.length<3)h+=`<div class="tg">${B.map(q=>`<label><input type="checkbox" data-t="${q.k}"${P.o[q.k]?' checked':''}${q.k==='stake'&&bal()<50?' disabled':''}><span>${q.l}</span></label>`).join('')}</div>`;else if(B.length)h+=`<details class="ru op"><summary>${G&&G.pre?'1つずつ選ぶ':'オプション'}</summary><div class="tg${G&&G.pre?' two':''}">${B.map(q=>`<label><input type="checkbox" data-t="${q.k}"${P.o[q.k]?' checked':''}${q.k==='stake'&&bal()<50?' disabled':''}><span>${q.l}${q.s?`<small>${q.s}</small>`:''}</span></label>`).join('')}</div></details>`;
  const sv=D&&FD.solSaved()[id];
  dlg(head(NM(id))+`<div class="db"><p class="ld">${LEAD[id]}</p>${star(id,1,P.o)}${!online&&FD.LES&&FD.LES[id]?`<button type="button" class="btn lesb" data-ls="go:${id}">遊んで覚える${REC.les&&REC.les[id]?'<small>済</small>':''}</button>`:''}${!online&&FD.GUIDE&&FD.GUIDE[id]?`<button type="button" class="btn lesb" data-gd="go:${id}">手引きつきで1回遊ぶ</button>`:''}${h}${G&&G.cash?`<p class="nt">手もとのカシス ${bal().toLocaleString('ja-JP')}${P.o.stake?'。持ちこみの残りは、終わると戻ります':''}</p>`:''}<details class="ru rr"><summary>ルール</summary>${FD.ruleHtml(id,P.o)}</details>${rec&&rec.n?`<p class="nt">${rec.n}回遊んで${rec.w}勝${rec.b?`・自己ベスト ${rec.b/60|0}:${String(rec.b%60).padStart(2,'0')}`:''}</p>`:''}</div>
   <div class="acts foot">${online?inRoom()?btn('l:set','これにする','pri'):btn('d:mk','部屋をつくる','pri'):G?btn('d:cpu',G.min===1&&P.n===1?'はじめる':'CPUと遊ぶ','pri')+(G.max>1?btn('d:net','友達と遊ぶ','dark'):''):(sv?btn('d:solc','続きから','pri'):'')+btn('d:sol',sv?'新しく配る':'はじめる',sv?'dark':'pri')}</div>`);
  if(was.length)was.forEach((o,i)=>{const d=$$('#dlg details')[i];if(d)d.open=o});$('#dlg').scrollTop=wy}
function keep(){SET.o[pick.id]=Object.assign({n:pick.n,lv:pick.lv},pick.tl==null?{}:{tl:pick.tl},pick.o);saveSet()}
const askName=(t,go)=>{dlg(head(t)+`<form class="db" id="nf"><label class="fl">名前<input id="nm" maxlength="10" value="${esc(SET.name)}" autocomplete="nickname" required></label><div class="acts"><button class="btn pri">${go}</button></div></form>`);return new Promise(ok=>{$('#nf').onsubmit=e=>{e.preventDefault();const v=FD.netName($('#nm').value);SET.name=v;saveSet();ok(v)}})};

/* ================= 遊ぶ ================= */
const saveLive=()=>{if(!cur||!cur.H)return;const H=cur.H;ls('fuda-live',H.S.over?room?{mode:'lobby',room:room.save()}:null:{mode:cur.mode,g:H.g,S:H.S,seats:H.seats,o:H.o,lv:H.lv,sid:H.sid,stake:H.stake,turn:H.turn,room:room?room.save():null})};
function begin(c){const hn=FD.games[c.g].cat==='hana';preload(hn);bgm(bgOf(c.g));cur=Object.assign({s:{},last:0,bub:{}},c);shut();show('play');$('#play').className=(FD.games[cur.g].cat==='hana'?'hana':'trump');FD.desk();$('#sheet').hidden=true;$('#tbl').innerHTML=''}
function mkHost(c){const H=new FD.Host(Object.assign({speed:SPD(),send:(q,p)=>{const s=H.seats[q];if(s.k==='me')onPack(p);else if(room&&s.pid)room.view(s.pid,p)},save:saveLive},c));return H}
function playCpu(){
  const P=pick,G=FD.games[P.id],sid=Date.now().toString(36);keep();settleOld();if(G.cash&&P.o.stake&&!payIn(P.id,P.o.buy,sid)){toast('カシスが足りません');setup(P.id);return}
  begin({mode:'cpu',g:P.id});cur.H=mkHost({g:P.id,o:P.o,lv:P.lv,turn:G.live===true?0:(P.tl||0)*1000,sid,stake:!!(G.cash&&P.o.stake),seats:range(P.n,i=>i?{k:'cpu',name:CPU[i-1]}:{k:'me',name:SET.name||'あなた'})});cur.H.start()}
/* 手引きつきの1回戦：ゆっくり進め、記録や中断には残さない */
function playGuide(id,g,seed){const o=Object.assign(FD.defs(id),g.o),hm=range(g.n,i=>!i);begin({mode:'cpu',g:id,gd:1});cur.H=mkHost({g:id,o,lv:1,turn:0,sid:'gd',stake:false,speed:1.1,rd:1.8,save:()=>{},S:FD.create(id,g.n,o,seed,{hm}),seats:range(g.n,i=>i?{k:'cpu',name:CPU[i-1]}:{k:'me',name:SET.name||'あなた'})});cur.H.start()}
/* 前の途中のゲームを片づける（持ちこんだカシスは戻す） */
function settleOld(){const l=ls('fuda-live');ls('fuda-live',null);payOut();if(l&&l.room&&!room){const r=new FD.Room({players(){},meta(){},view(){},act(){},gone(){}});(l.room.host?r.reopen(l.room):r.join(l.room.code,{},l.room)).then(()=>r.leave()).catch(()=>r.close())}}
async function resume(){
  const l=ls('fuda-live');if(!l)return home();
  if(l.mode==='cpu'){begin({mode:'cpu',g:l.g});cur.H=mkHost({g:l.g,o:l.o,lv:l.lv,sid:l.sid,stake:l.stake,seats:l.seats,S:l.S,turn:l.turn||0});cur.last=l.S.evn;cur.H.start();return}
  toast('つないでいます');
  try{if(l.room.host&&l.mode==='lobby'){room=mkRoom();await room.reopen(l.room);if(room.m.st!=='lobby')room.meta({st:'lobby'});lobby()}
    else if(l.room.host){room=mkRoom();await room.reopen(l.room);begin({mode:'host',g:l.g});cur.H=mkHost({g:l.g,o:l.o,lv:l.lv,sid:l.sid,stake:l.stake,seats:l.seats,S:l.S,turn:l.turn||60000});cur.last=l.S.evn;cur.H.start()}
    else{room=mkRoom();await room.join(l.room.code,{},l.room);if(!cur)lobby()}}
  catch(e){if(room){room.close();room=null}if(e.message!=='gone'){toast('つながりませんでした。通信を確認してください');return}ls('fuda-live',null);const x=payOut();toast('部屋はもうありません'+(x?`。${x}カシスを戻しました`:''));home()}}

function onPack(p){
  if(!cur)return;const V=p.V,me=p.me;env.names=p.names;env.kinds=p.kinds;env.me=me;env.hana=FD.games[V.g].cat==='hana';
  if(p.err){if(cur.mode!=='les')toast(p.err);cur.busy=0;render();return}
  if(p.stake&&cur.mode==='guest'){const e=ls('fuda-esc');if((!e||e.sid!==p.sid)&&!V.over&&cur.paid!==p.sid){cur.paid=p.sid;if(e)payOut();payIn(V.g,V.o.buy,p.sid)}}
  const key=[V.round,V.phase,V.turn,V.at,V.hi,V.street,V.tn].join('|');if(cur.key!==key){const u=FD.UI[V.g],s=cur.s;cur.s=u.keep?{c:s.c,by:s.by}:V.g==='daifugo'||V.g==='doubt'||V.g==='whist'||V.g==='ohhell'?{c:s.c}:V.g==='speed'?s:{};cur.key=key;cur.hide=false}
  if(V.g==='daifugo'&&V.phase==='clear')cur.s={};
  const was=cur.pack&&cur.pack.act;cur.pack=p;cur.busy=0;cur.dl=p.left&&p.act?Date.now()+p.left:0;cur.full=p.full||0;
  const fst=!cur.last,ne=V.ev.filter(e=>e.i>cur.last);/* 文の中の {席} は名前にする */ne.forEach(e=>{if(typeof e.x==='string'&&/\{\d\}/.test(e.x))e.x=e.x.replace(/\{(\d)\}/g,(_,q)=>+q===me?'あなた':env.names[q]||'')});cur.last=V.evn;if(cur.H&&cur.mode!=='les'&&FD.npc)FD.npc(p,ne,fst);
  const e=ls('fuda-esc');if(p.stake&&e&&e.sid===p.sid){const a=V.chip[me]+inPlay(V,me);if(a!==e.amt){e.amt=a;ls('fuda-esc',e)}}
  /* ナポレオン：札が置かれたのを見せてから、副官発覚 → 勝ち方の名前 の順に出す */
  ne.filter(x=>x.t==='adj'||x.t==='waza').forEach(x=>{const a=x.t==='adj';slot(1450,()=>{splash(x.x,a,a?fxWho(x.s):'');SND[a?'hakkaku':'waza']()},350*Math.max(.75,SPD()))});
  const tst=[];
  ne.forEach(x=>{if(x.t==='adj'||x.t==='waza')return;
    if(x.t==='dart'){SND.dart(x.k,x);return}if(x.t==='boom'){/ドボン/.test(x.x)?fx(x.x,'dobon',fxWho(x.s)):V.g==='fuse'?fx(x.x,'baku','',1):splash(x.x,1);SND.boom();return}
    if(x.t==='rev'&&x.x==='GAME ON'){const e=document.createElement('div');e.className='gon';e.setAttribute('role','status');e.innerHTML=`<i></i><i></i><b></b><strong>${[...'GAME'].map((l,i)=>`<u style="animation-delay:${.18+i*.05}s">${l}</u>`).join('')}<u class="sp"></u>${[...'ON'].map((l,i)=>`<u style="animation-delay:${.45+i*.06}s">${l}</u>`).join('')}</strong><span>${x.s===me?'あなた':esc(env.names[x.s]||'')}が先攻</span>`;slot(1890,()=>{$('#play').appendChild(e);SND.gon();setTimeout(()=>e.remove(),1900)},60);return}
    if(V.g==='usu'&&x.t==='doubt'&&x.s>=0){const e=document.createElement('div'),n=V.let[x.s],ote=/お手つき/.test(x.x);e.className='usf'+(n>=4?' all':'');e.setAttribute('role','status');e.innerHTML=`<small>${ote?'お手つき！':n>=4?'4文字そろった…':'取りそこねた！'}</small><p>${x.s===me?'あなた':esc(env.names[x.s]||'')}</p><div>${[...'うすのろ'].map((l,i)=>`<b class="${i<n-1?'on':i===n-1?'on new':''}">${l}</b>`).join('')}</div>`;slot(1800,()=>{$('#play').appendChild(e);SND.usu(n>=4);setTimeout(()=>e.remove(),1750)},250);return}
    if(x.t==='cfx'){const e=document.createElement('div');e.className='cfx';e.setAttribute('role','status');e.innerHTML=FD.cricketFx(x.f,x.x,x.f.k==='shot'?'':x.sub,x.s===me);slot(1700,()=>{$('#play').appendChild(e);if(x.f.k!=='shot'){SND.cfx();SND.clap()}else{SND.shot();SND.clap()};setTimeout(()=>e.remove(),1750)},60);return}
    if(x.s>=0&&x.x&&!(V.g==='fuse'&&x.t==='rev')&&!(V.g==='ofc'&&x.s===me&&x.t==='say'))cur.bub[x.s]={x:x.x,t:Date.now()+1700};else if(x.x&&x.s<0)tst.push(x)});
  if(V.g==='cricket'&&V.phase==='tally'&&V.gain&&cur.ty!==V.k){cur.ty=V.k;SND.tally(V.gain)}else if(V.g==='cricket'&&V.phase==='play')cur.ty=-1;
  /* オールは1人ずつ勝負が続くので、ほかの人のチップや結果の音は鳴らさない（めくる音だけ） */
  const nq=V.g==='ooru'?ne.filter(x=>x.t==='deal'||x.s===me||x.t==='flip'||x.t==='yaku').map(x=>x.s===me||x.t==='deal'?x:{t:'flip'}):ne,sd=[...new Set(nq.map(x=>EVS[x.t]).filter(Boolean))];const pig=V.g==='buta'&&ne.some(x=>x.t==='doubt');if(V.g==='buta')puLoad();if(V.g==='cricket'||V.g==='ofc')clLoad();
  /* 演出が出るときは、演出のほうの音だけにする */const own=ne.some(x=>['koi','rev','cut','doubt'].includes(x.t)&&x.x),acc=sd.includes('acc')&&(pig||!own);(acc?[pig?'buta':'acc']:sd.filter(x=>x!=='acc').slice(0,2)).forEach(x=>SND[x==='deal'&&V.round<=1&&!env.hana?'shuf':x]());
  /* 専用の演出があるもの（GAME ON、うすのろの文字）は、ふつうの大きい文字を重ねない */
  const sp=ne.filter(x=>['koi','rev','cut','doubt','win'].includes(x.t)&&x.x&&x.x!=='GAME ON'&&!(V.g==='usu'&&x.t==='doubt')).pop();
  /* スピードの開始：3・2・1・スタート！ を画面のまん中に大きく出す */
  if(V.g==='speed'&&V.wait&&V.phase==='flip'&&!cur.cd){const c=cur;c.cd=1;['3','2','1'].forEach((t,i)=>setTimeout(()=>{if(cur===c&&c.cd===1){count(t);SND.count()}},300+i*900))}
  if(V.g==='speed'&&cur.cd===1&&V.phase==='play'){cur.cd=2;count('スタート！',1);SND.go()}
  /* 51のストップがかかった周と、ページワンで残り1枚の人がいるあいだは、急ぐ曲にする */
  if(['fifty','page','keiba','kaito'].includes(V.g)&&!V.over){const b=bgOf(V.g),hot=V.g==='kaito'?V.shown&&V.phase!=='end':V.g==='keiba'?!['bet','end'].includes(V.phase):V.g==='fifty'?V.stop>=0:V.phase==='play'&&V.hand.some(h=>(Array.isArray(h)?h.length:h)===1);if(bgW===(hot?b:'speed'))bgm(hot?'speed':b,1);bgLoad('speed')}
  if(V.g==='ofc'&&cur.mode!=='les')ofcFan(V,me,ne);
  /* 何を大きく出すかを先に決めて、同じ言葉を席の吹き出しや案内で二度出さない */
  const role=cur.mode!=='les'&&V.phase==='play'&&['kaito','fuse'].includes(V.g)&&ne.some(x=>x.t==='deal'),cal=re=>role||sp?null:ne.filter(x=>!(V.g==='ofc'&&x.s===me&&/^ファンタジー/.test(x.x))&&x.s>=0&&typeof x.x==='string'&&re.test(x.x)).pop(),c1=cal(CALL1),c2=c1||fxT-Date.now()>600?null:cal(CALL2),
    shr=V.g==='sheriff'&&cur.mode!=='les'&&cur.shr!==V.round&&V.role.every(r=>r>=0)?FD.sheriff.R[V.role[me]]:'',big=role?null:sp||c1||c2;
  ne.forEach(x=>{const b=cur.bub[x.s];if(b&&b.x===x.x&&(x===big||big&&x.x===big.x&&x.s===big.s||shr&&x.s===me&&x.x===shr))delete cur.bub[x.s]});tst.forEach(x=>{if(x!==sp)toast(x.x)});
  render();let shown=1;if(V.g==='kaito'&&cur.mode!=='les'&&V.phase==='play'&&ne.some(x=>x.t==='deal')){fx(V.thief===me?'怪盗':'刑事','oya','あなたは')}else if(V.g==='fuse'&&cur.mode!=='les'&&V.phase==='play'&&ne.some(x=>x.t==='deal')){fx(V.role[me]===1?'爆弾魔':'市民','oya','あなたは')}else if(sp){const th=FXT.find(([r])=>r.test(sp.x));fx(sp.x,th?th[1]:'',V.g==='gonin'?'':fxWho(sp.s,sp.x),sp.t==='win'||pig)}else shown=0;
  /* ダウト：めくった結果を、判子で出す。引き取るのがダウトと言った人なら、出した札は本物で、ダウトは失敗 */
  if(V.g==='doubt'){const d=ne.find(x=>x.t==='doubt');if(d)cur.dbt=d.s;const t=ne.find(x=>x.t==='take');if(t&&cur.dbt!=null){const ok=t.s===cur.dbt;cur.dbt=null;fx(ok?'失敗':'成功！','stamp '+(ok?'ng':'ok'),fxWho(t.s)+'が引き取る')}}
  /* ババ抜き：自分がジョーカーを引いてしまったとき */
  if(V.g==='baba'&&Array.isArray(V.hand[me])){const has=V.hand[me].some(c=>c>=52);if(has&&cur.hadJ===false&&cur.mode!=='les')fx('ババ！','baba','引いてしまった');cur.hadJ=has}
  /* シェリフ：3人の役が決まったら、自分の役を大きく出す */
  if(shr){cur.shr=V.round;fx(shr,'oya','あなたは')}
  /* 見せ場のひとこと：大きいものはまん中に、場の全員にかかる小さいものは上の帯に。その人だけのことは、席の吹き出しと音だけ */
  if(!shown){if(c1)fx(c1.x,'',fxWho(c1.s,c1.x),acc);else if(c2)slot(700,()=>{splash(c2.x,0,V.g==='skat'?fxWho(c2.s):'',1);SND.call(0)});else if(cal(CALL3))SND.call(0)}
  if(p.act&&!was&&V.n>1&&!V.over&&FD.games[V.g].id!=='speed')SND.turn();
  const w=ne.find(x=>x.t==='win'||x.t==='settle'||x.t==='over');if(w){const d=w.d?w.d[me]:null,good=d!=null?d>0:V.over&&FD.games[V.g].coop?V.cw:V.over&&V.rank?V.rank.some(r=>r.s===me&&r.r===1):w.s===me;setTimeout(()=>good?SND.win():d===0||0||d==null&&w.s<0?0:SND.lose(),250)}
  if(V.over&&!cur.done&&cur.mode!=='les'&&!cur.gd){cur.done=true;if(V.n>1||FD.games[V.g].cash){const r=REC.g[V.g]=REC.g[V.g]||{n:0,w:0};r.n++;if(FD.games[V.g].cash?V.chip[me]>V.o.buy:(FD.games[V.g].coop?V.cw:V.rank.some(x=>x.s===me&&x.r===1)))r.w++;ls('fuda-v1',REC)}if(p.stake)cur.back=payOut();if(cur.mode==='guest'&&room){ls('fuda-live',{mode:'lobby',room:room.save()});setTimeout(okFlag,400)}}
  if(V.over&&AC)bgLoad('kekka');clearTimeout(cur.sh);const need=(V.phase==='end'||V.over)&&cur.mode!=='les';if(!need)$('#sheet').hidden=true;else if(!$('#sheet').hidden)sheet();else cur.sh=setTimeout(()=>{if(cur&&!cur.hide)sheet()},Math.max(FD.fxLeft()+100,V.g==='ofc'&&V.sum&&V.sum.fan[me]&&!V.over?3100:V.g==='poker'||V.g==='blackjack'||V.g==='oicho'?1500:1300))}

/* OFC：ファンタジーランドのあいだは、卓がサーカスのテントに変わる。入れたときは招待券、始まるときは幕 */
function ofcFan(V,me,ne){const P=$('#play'),E=V.phase==='end',inF=E?V.sum.was[me]:V.fan[me],c=cur,add=(cls,h,ms,snd)=>{const e=document.createElement('div');e.className=cls;e.setAttribute('role','status');e.innerHTML=h;P.appendChild(e);snd();setTimeout(()=>e.remove(),ms)};
  const L=(w,t)=>[...w].map((l,i)=>`<u style="animation-delay:${(t+i*.045).toFixed(3)}s">${l}</u>`).join('');
  if(E&&ne.some(x=>x.t==='win')&&V.sum.fan[me]){const was=V.sum.was[me],b=V.row[me][FD.ofc.key(V.row[me],was)];fxT=Math.max(fxT,Date.now()+2900);setTimeout(()=>{if(cur===c)add('ftk',`<div><p>招待券</p><section><small>${was?'次の回も':'次の回'}</small><strong>FANTASY<br>LAND</strong><span class="set" style="--cw:min(${b.length>3?8.4:10.5}vw,${b.length>3?40:50}px)">${b.map(x=>FD.card(x,{k:''})).join('')}</span></section><em>${was?'続行':'入場'}</em></div>`,2700,SND.ftick)},250)}
  if(!inF){if(P.classList.contains('fland')){P.classList.remove('fland');bgm(bgOf('ofc'),1)}c.fls=0;return}
  if(V.phase==='put'&&ne.some(x=>x.t==='deal')){c.fls=(c.fls||0)+1;const n=c.fls;fxT=Math.max(fxT,Date.now()+3000);
    setTimeout(()=>{if(cur!==c)return;add('flc',`<i></i><i></i><div><strong>${L('FANTASY',.62)}</strong><strong>${L('LAND',.95)}</strong><span>${n>1?n+'回つづけて！':'13枚まるごと！'}</span></div><aside>${FD.range(34,i=>`<s style="left:${(i*37+11)%100}%;--d:${(2.05+(i*7%10)*.05).toFixed(2)}s;--x:${(i*53%120)-60}px;--c:${['#ffd34d','#fff6dd','#f0603a','#3fb7a6'][i%4]}"></s>`).join('')}</aside>`,4300,()=>{SND.fland();SND.clap(1.3)})},60);
    setTimeout(()=>{if(cur===c){P.classList.add('fland');bgm('yoru',1)}},620)}
  /* 再開や途中からのときは、幕なしで切りかえる */else if(!P.classList.contains('fland')&&!c.fls){c.fls=1;P.classList.add('fland');bgm('yoru',1)}}

/* 札の移動を見せながら描きなおす */
function patch(root,h){
  const old=new Map();root.querySelectorAll('[data-k]').forEach(e=>old.set(e.dataset.k,{r:e.getBoundingClientRect(),i:e.querySelector('img')}));
  const ac=document.activeElement,fa=ac&&root.contains(ac)?ac.dataset.a:null;const tmp=document.createElement('div');tmp.innerHTML=h;
  tmp.querySelectorAll('[data-k]').forEach(e=>{const o=old.get(e.dataset.k),i=e.querySelector('img');if(o&&o.i&&i&&o.i.src===i.src)i.replaceWith(o.i)});
  root.replaceChildren(...tmp.childNodes);fit(root);
  if(fa){const n=[...root.querySelectorAll('[data-a]')].find(e=>e.dataset.a===fa);if(n)n.focus({preventScroll:true})}
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const Z=k=>{let e=root.querySelector(`[data-z="${k}"]`);if(!e&&k==='last')e=null;return e?e.getBoundingClientRect():null};
  const lastS=cur&&cur.pack?(cur.pack.V.ev.filter(x=>x.s>=0).pop()||{}).s:-1,d=SET.sp===2?170:SET.sp?290:380;
  root.querySelectorAll('[data-k]').forEach(e=>{const o=old.get(e.dataset.k);let a=o&&o.r;if(!a&&old.size){const f=e.dataset.f;a=f?Z(f==='last'||f==='sx'?'s'+lastS:f):null;if(!a)return}if(!a)return;const b=e.getBoundingClientRect();if(!b.width)return;
    const dx=a.left+a.width/2-b.left-b.width/2,dy=a.top+a.height/2-b.top-b.height/2,sc=Math.max(.3,Math.min(2.5,(o?a.width:Math.min(a.width,b.width*.8))/b.width));if(Math.abs(dx)+Math.abs(dy)<3&&Math.abs(sc-1)<.03)return;
    const base=getComputedStyle(e).transform;e.style.zIndex=20;const an=e.animate([{transform:`translate(${dx}px,${dy}px) scale(${sc})`},{transform:base==='none'?'none':base}],{duration:d,easing:'cubic-bezier(.2,.75,.3,1)'});an.onfinish=()=>e.style.zIndex=''})}
/* はみ出すときだけ札を小さくする */
function fit(root){const m=root.querySelector('.mid');if(!m||m.dataset.fix)return;let w=parseFloat(m.style.getPropertyValue('--cw'));for(let i=0;i<14&&w>26&&(m.scrollHeight>m.clientHeight+1||m.scrollWidth>m.clientWidth+1);i++){w*=.92;m.style.setProperty('--cw',w.toFixed(1)+'px')}}
/* 画面の広さに合わせて、卓の幅と札の大きさを決める */
function fitEnv(){const p=$('#play');env.W=innerWidth-(p.classList.contains('dock')?380:0);env.H=innerHeight-($('#les').offsetHeight||0);if(document.body.classList.contains('lesbig'))env.H=Math.max(730,env.H);env.TW=env.W>1000?Math.min(env.W-Math.min(80,env.W*.04),1620):env.W;env.big=Math.max(1,Math.min(1.55,env.W/1000,env.H/640));p.style.setProperty('--big',env.big.toFixed(3))}
function render(){
  if(!cur||!cur.pack)return;const{V,me}=cur.pack,U=FD.UI[V.g];fitEnv();
  const d=U.draw(V,me,cur.s),cw=Math.min(U.cw*(innerWidth>700?1.25:1)*env.big,innerHeight*.155/(env.hana?1.6:1.42)*1.5),end=V.phase==='end'||V.over;
  patch($('#tbl'),`<div class="sts">${d.seats||''}</div><div class="mid" style="--cw:${cw.toFixed(1)}px"${d.fix?' data-fix="1"':''}>${d.mid}</div><div class="low">${d.low||''}</div><div class="msg${cur.pack.act&&!end?' mine':''}"><p>${end&&cur.hide?'':d.msg||''}</p><span id="tm"></span><div class="btns">${end&&cur.hide?btn('sheet','結果','pri'):end?'':d.btns||''}</div></div>${d.hand!==undefined?d.hand:''}`);
  $('#pt').textContent=V.g==='baba'&&V.o.jiji?'ジジ抜き':innerWidth<900?SNM(V.g):NM(V.g);$('#pr').textContent=d.top||'';if(cur.s.hb){const b=$(`#tbl [data-a="${cur.s.hb}"]`);if(b)b.classList.add('hintb')}clock();$('#stb').hidden=!chat();hintBar();bubs();ruleDraw();if(FD.lesMark)FD.lesMark();if(cur.gd&&FD.gdDraw)FD.gdDraw(cur)}
/* ヒント：つよいCPUに、自分から見える札だけで考えさせる */
const hintable=V=>!['shinkei','speed','baba','tako','usu'].includes(V.g)&&!(V.phase==='bet'&&V.g!=='poker')&&V.phase!=='call'||(V.g==='napoleon'&&V.phase==='call')||(V.g==='doubt'&&V.phase==='call');
const canHint=()=>!!(cur&&cur.pack&&cur.pack.act&&cur.mode==='cpu'&&!cur.pack.V.over&&hintable(cur.pack.V));
function hintBar(){const b=$('#hi'),V=cur&&cur.pack&&cur.pack.V;b.hidden=SET.nohint||!(sol&&!sol.S.les||cur&&cur.mode==='cpu'&&V&&!['shinkei','speed','baba','tako','usu'].includes(V.g));b.disabled=!sol&&!canHint()}
function hint(){if(!canHint())return;const{V,me}=cur.pack,a=FD.games[V.g].cpu(V,me,Math.random,2);if(!a)return;const t=tipFor(a);render();toast('おすすめ：'+t)}
/* おすすめの手を、選んだ状態にして、言葉にする */
function tipFor(a){const{V,me}=cur.pack,s=cur.s;if(FD.UI[V.g].tip){const r=FD.UI[V.g].tip(V,me,s,a);s.hb=r[1];return r[0]}const N=c=>env.hana?FD.hana.name(c):FD.cname(c),L=c=>c.map(N).join(' ');let t='',b='';
  if(a.t==='play'){if(Array.isArray(a.c)){s.c=a.c.slice();b='play';t=L(a.c)}else{if(V.g==='napoleon')s.c=[a.c];else s.c=a.c;b='go';if(a.to!=null){s.ht=a.to;t=`${N(a.c)}で ${N(a.to)} を取る`}else t=N(a.c)}}
  else if(a.t==='pick'){s.ht=a.to;t=N(a.to)}else if(a.t==='pass'){b='pass';t='パス'}else if(a.t==='koi'){b='koi:'+(a.go?1:0);t=a.go?'こいこい':'あがる'}
  else if(a.t==='give'||a.t==='toss'||a.t==='swap'){s.c=a.c.slice();b=a.t;t=a.c.length?L(a.c):'そのまま'}else if(a.t==='bomb'){s.r=a.r.slice();b='bomb';t=a.r.map(r=>FD.RN[r]).join('・')}
  else if(a.t==='meld'){s.c=a.c.slice();b='meld';t='この組を出す'}else if(a.t==='lay'){s.c=[a.c];b='lay:'+a.m;t=`${N(a.c)}を付ける`}else if(a.t==='drop'){s.c=[a.c];b='drop';t=`${N(a.c)}を捨てる`}else if(a.t==='draw'){b='draw';t='引く'}
  else if(a.t==='claim'){const i=a.c?V.claim.can[me].findIndex(o=>o.c===a.c||o.c.join()===a.c.join()):-1;b=i<0?'no':'take:'+i;t=i<0?'見送る':V.claim.can[me][i].k==='pon'?'ポン':'チー'}
  else if(a.t==='bid'){s.su=a.su;s.n=a.n;b='bid';t=`${FD.SU[a.su]}で${a.n}枚`}else if(a.t==='call'&&V.g==='napoleon'){s.p=a.c;b='call';t=N(a.c)}else if(a.t==='bury'){s.c=a.c.slice();b='bury';t=L(a.c)}
  else if(a.t==='call'&&V.g==='doubt'){b=a.d?'dbt':'ok';t=a.d?'ダウト':'見送る'}else if(a.t==='call'){b='call';t=V.cur>V.bet[me]?'コール':'チェック'}else if(a.t==='fold'){b='fold';t='降りる'}else if(a.t==='raise'){s.o=1;s.r=a.to;b='raise';t=`${a.to}まで上げる`}
  else if(a.t==='hit'&&V.g==='oicho'){b='hit:'+(a.d?1:0);t=a.d?'引く':'止める'}else{b='m:'+a.t;t={hit:'ヒット',stand:'スタンド',double:'ダブル',split:'スプリット',sur:'降りる'}[a.t]||''}
  s.hb=b;return t}
/* 取った札を大きく見る */
function caps(q){const V=cur.pack.V,c=V.cap[q],K=['光','タネ','短冊','カス'];dlg(head(FD.nm(q)+'が取った札')+`<div class="db cv">${K.map((t,k)=>{const x=c.filter(y=>FD.hana.kind(y)===k).sort((a,b)=>a-b);return x.length?`<h3>${t} ${x.length}枚</h3><div class="cvr">${x.map(y=>FD.card(y,{h:true,k:''})).join('')}</div>`:''}).join('')}</div>`)}
/* 席の中の名前。スピードのように名前を書いていない席や、自分の行では無し */
const nameEl=q=>{const e=$(`#tbl [data-z="s${q}"]`),p=cur&&cur.pack;return e&&p&&!e.matches('.me-row')?$$(`#tbl [data-z="s${q}"] b`).find(b=>{const t=b.textContent.trim();return t===p.names[q]||q===p.me&&t==='あなた'}):null};
function bubs(){if(!cur)return;const n=Date.now(),t=$('#tbl');t.querySelectorAll('.bub').forEach(b=>b.remove());let nx=0;
  const put=(m,st)=>{for(const q in m){const b=m[q];if(b.t<=n){delete m[q];continue}nx=Math.max(nx,b.t-n);const e=t.querySelector(`[data-z="s${q}"]`),nb=st&&e&&nameEl(q);if(!e||st&&!nb)continue;const s=document.createElement('span');s.className='bub'+(st?(b.in?' stm':' stm in')+(b.s||''):'');b.in=1;s.textContent=b.x;e.appendChild(s);/* 一言は名前の行に重ねる。札と枚数は隠さない */if(st){const g=document.createRange();g.selectNodeContents(nb);const o=s.offsetParent||e,a=o.getBoundingClientRect(),n=g.getBoundingClientRect();s.style.minWidth=n.width+18+'px';const x=Math.max(6,Math.min(n.left-8,innerWidth-6-s.offsetWidth));s.style.left=x-a.left-o.clientLeft+'px';s.style.top=n.top+n.height/2-s.offsetHeight/2-a.top-o.clientTop+'px';continue}const r=s.getBoundingClientRect(),m2=(r.left+r.right)/2,w2=s.offsetWidth/2,d=m2-w2<6?6-m2+w2:m2+w2>innerWidth-6?innerWidth-6-m2-w2:0;if(d)s.style.marginLeft=d+'px'}};
  put(cur.bub);put(cur.sb||{},1);clearTimeout(cur.bt);if(nx)cur.bt=setTimeout(bubs,300)}
/* 残り時間：帯と秒。CPU戦では、設定やルールを開いているあいだ止まる */
let tks=0;function clock(){const c=cur;if(!c||c.mode==='les')return;const hold=c.mode==='cpu'&&($('#dlg').open||ro||document.hidden);if(c.H&&c.mode==='cpu'&&!!c.H.held!==hold){if(hold)c.rem=Math.max(0,(c.dl||0)-Date.now());c.H.hold(hold);if(!hold&&c.dl)c.dl=Date.now()+c.rem}
  const e=$('#tm');if(!e)return;const r=c.dl?hold?c.rem:c.dl-Date.now():0,l=Math.ceil(r/1000);if(!(l>0)||!c.full){if(e.innerHTML)e.innerHTML='';return}
  if(!e.firstChild)e.innerHTML='<i><b></b></i><em></em>';e.querySelector('b').style.width=Math.min(100,r/c.full*100).toFixed(1)+'%';e.querySelector('em').textContent=hold?'停止中':l+'秒';e.classList.toggle('hot',l<=5);if(l<=5&&!hold&&l!==tks)SND.tick();tks=l}
setInterval(clock,200);
/* スタンプを送れる相手がいるか（CPUもふくむ） */
const chat=()=>!!(room||SET.cst&&cur&&cur.mode==='cpu'&&cur.pack&&cur.pack.kinds.includes('cpu'));
function act(a){if(!cur||!a||cur.busy)return;if(cur.H){const q=cur.H.seats.findIndex(s=>s.k==='me'),e=cur.H.submit(q,a);if(e){toast(e);render()}}else if(room){cur.busy=FD.games[cur.g].live?0:1;room.act(a);setTimeout(()=>{if(cur)cur.busy=0},2500)}}
/* 局の終わり・最終結果 */
function sheet(){
  const{V,me}=cur.pack,G=FD.games[V.g],U=FD.UI[V.g],own=cur.mode!=='guest',gb=cur.gd?btn('x','もう一度').replace('data-a="x"',`data-gd="go:${V.g}"`)+btn('x','ふつうに遊ぶ','pri').replace('data-a="x"','data-gd="real"'):'';let h;const fin=V.over&&(cur.fin||!U.sum||G.cash);
  if(!fin){const s=U.sum(V,me);h=`<h2${s.small?' class="sm"':''}>${s.t}</h2>${s.sub?`<p class="sub">${s.sub}</p>`:''}${s.h}<div class="acts">${V.over?gb||btn('fin','最終結果','pri'):own?btn('next','次へ','pri'):'<p class="nt">部屋主を待っています</p>'}${G.cash&&!V.over?btn('quit','やめる'):''}</div>`}
  else{const w=V.rank.filter(r=>r.r===1),top=w.some(r=>r.s===me),d=G.cash?V.chip[me]-V.o.buy:0;if(d>=0)bgm('kekka');h=G.cash?`<h2>${d>=0?'おつかれさま':'チップ切れ'}</h2><p class="pl">${d>=0?'+':''}${d}${V.o.stake?'カシス':''}</p>`:G.coop?`<h2>${V.cw?'クリア！':'行きづまり'}</h2><p class="pl">${V.cw?`引いた札 ${V.dr}枚`:'出せる札がなくなりました'}</p>`:V.n===1?`<h2>おわり</h2><p class="pl">${V.rank[0].l}</p>`:`<h2>${w.length>1&&top?'同点1位':top?'優勝！':FD.nm(w[0].s)+'の優勝'}</h2><ol class="rk">${V.rank.map(r=>`<li class="${r.s===me?'me':''}"><b>${r.r}</b><span>${FD.nm(r.s)}</span><em>${r.l}</em></li>`).join('')}</ol>`;
    h+=`<div class="acts">${cur.gd?gb:cur.mode==='cpu'?btn('again','もう一回','pri'):cur.mode==='host'?btn('again','もう一回','pri')+btn('back','ゲームを選ぶ'):`<p class="nt">部屋主を待っています</p>${btn('exit','部屋を出る')}`}${cur.mode==='cpu'?btn('exit','やめる'):''}</div>`}
  const e=$('#sheet');e.innerHTML=`<div class="sh">${h}<div class="pks">${chat()?'<button type="button" class="peek" data-w="st">スタンプ</button>':''}<button type="button" class="peek" data-a="peek">場を見る</button></div></div>`;e.hidden=false}

/* 途中でやめる */
function askQuit(){if(cur&&(cur.mode==='les'||cur.gd)){exit(true);return}const V=cur.pack&&cur.pack.V,st=cur.pack&&cur.pack.stake&&V&&!V.over,h=cur.mode;
  if(!V||V.over){if(room&&h==='host')Lb.back();else if(room)askLeave();else exit();return}const a=st?V.chip[env.me]:0,ip=st?inPlay(V,env.me):0;
  dlg(head('ゲームをやめる？')+`<div class="db">${st?`<p>${a}カシスを持ち帰ります。${ip?`賭けている${ip}は戻りません。`:''}</p>`:h==='guest'?'<p>あなたの席はCPUが引きつぎます。</p>':''}<div class="acts">${btn('d:close','続ける','pri')}${h==='cpu'?btn('d:redo','最初からやり直す','dark')+btn('d:pause','中断してもどる','dark'):h==='host'?btn('l:back','部屋にもどる','dark'):''}${btn('d:quit',h==='host'?'部屋を閉じる':h==='guest'?'部屋を出る':'やめる','')}</div></div>`)}
const askLeave=()=>dlg(head(room&&room.host?'部屋を閉じる？':'部屋を出る？')+`<div class="db"><div class="acts">${btn('d:close','もどる','pri')}${btn('l:leave',room&&room.host?'部屋を閉じる':'部屋を出る')}</div></div>`);
const cashOut=()=>{const p=cur&&cur.pack;if(p&&p.stake&&!p.V.over){const e=ls('fuda-esc');if(e){e.amt=p.V.chip[p.me];ls('fuda-esc',e)}const x=payOut();if(x)toast(`${x}カシスを持ち帰りました`)}};
function exit(pause){if(FD.lesEnd)FD.lesEnd();if(FD.gdEnd)FD.gdEnd();shut();if(cur){clearTimeout(cur.sh);if(cur.H)cur.H.stop();/* 練習や手引きを終えても、中断してある対戦は消さない */if(!pause&&cur.mode!=='les'&&!cur.gd){cashOut();ls('fuda-live',null)}cur=null}if(room){room.leave();room=null}if(sol){sol.stop();sol=null}$('#sol').hidden=true;$('#tbl').hidden=false;home()}

/* ================= オンラインの部屋 ================= */
const NE=e=>e.message==='gone'?'その番号の部屋はありません':e.message==='full'?'部屋がいっぱいです':'つながりませんでした。通信を確認してください';
function mkRoom(){return new FD.Room({
  players(l){if(!room)return;if(cur&&cur.H)cur.H.seats.forEach((s,q)=>{if(s.k!=='net')return;const p=l.find(x=>x.id===s.pid);if(!p)cur.H.leave(q);else cur.H.setOff(q,!p.on)});if(!$('#lobby').hidden)lobby()},
  stamp(id,i){FD.onStamp(id,i)},
  act(id,a){if(a&&a.t==='want'){if(!room||!FD.games[a.g])return;const w=Object.assign({},room.m.w);w[id]=a.g;room.meta({w});const x=room.list().find(p=>p.id===id);if(x)toast(`${x.name}さん「${SNM(a.g)}がやりたい」`);if(!$('#lobby').hidden)lobby();return}
    if(!cur||!cur.H||!a||a.t==='next')return;const q=cur.H.seats.findIndex(s=>s.pid===id);if(q<0)return;const e=cur.H.submit(q,a);if(e)room.view(id,{V:cur.H.G.view(cur.H.S,q),me:q,names:cur.H.seats.map(x=>x.name),kinds:cur.H.seats.map(x=>x.k),left:0,act:cur.H.G.actors(cur.H.S).includes(q),err:e})},
  meta(m){if(!room||room.host)return;if(m.st==='lobby'){if(room.stash)room.done=room.stash.sid;if(cur){if(cur.pack&&cur.pack.stake&&!cur.pack.V.over)payOut();clearTimeout(cur.sh);cur=null;shut()}okFlag();lobby()}else if(m.st==='play'){if(!cur&&!$('#lobby').hidden)lobby();if(room.stash)gview(room.stash)}},
  view(p){if(room&&!room.host){room.stash=p;gview(p)}},
  gone(k){if(!room)return;room.close();room=null;const st=ls('fuda-esc');const over=cur&&cur.pack&&cur.pack.V.over;ls('fuda-live',null);const x=st?payOut():0;if(over){toast('部屋が閉じられました');cur.mode='cpu_';sheetEnd();return}cur=null;home();toast((k?'部屋から外されました':'部屋が閉じられました')+(x?`。${x}カシスを戻しました`:''))},
  link(v){$('#off').hidden=v},err(){toast('通信に失敗しました')}})}
function sheetEnd(){const e=$('#sheet');e.querySelectorAll('.acts').forEach(x=>x.innerHTML=btn('exit','ホームへ','pri'))}
function gview(p){if(!room||room.m.st!=='play'||(room.done===p.sid))return;if(cur&&cur.sid!==p.sid){clearTimeout(cur.sh);cur=null}if(!cur){begin({mode:'guest',g:p.V.g,sid:p.sid});title(p.V.g);cur.last=p.V.round>1||p.V.evn>8?p.V.evn:0;ls('fuda-live',{mode:'guest',g:p.V.g,room:room.save()})}onPack(p)}
const okFlag=()=>{if(room&&!room.host){const m=room.m;room.ok(!m.stake||bal()>=m.stake)}};
const setM=(P,G)=>({g:P.id,o:P.o,lv:P.lv,tl:P.tl||60,n:Math.max(2,P.n),stake:G.cash&&P.o.stake?P.o.buy:0});
/* 部屋をつくる。ゲームは、入ってから選ぶ（ゲームの画面から来たときは、それを選んだ状態で始める） */
async function make(P){if(P)keep();if(!FD.netOk()){toast('このブラウザではオンライン対戦が使えません');return}const nm=await askName('部屋をつくる','つくる');dlg('<div class="db ct"><p>部屋をつくっています…</p></div>');
  settleOld();room=mkRoom();try{await room.create(P?setM(P,FD.games[P.id]):{g:'',o:{},lv:1,tl:60,n:0,stake:0},{name:nm});shut();lobby()}catch(e){room.close();room=null;shut();toast(NE(e))}}
async function joinBy(code){const nm=await askName('部屋 '+esc(code),'入る');dlg('<div class="db ct"><p>つないでいます…</p></div>');settleOld();room=mkRoom();try{await room.join(code,{name:nm});shut();okFlag();if(!cur)lobby()}catch(e){room&&room.close();room=null;shut();toast(NE(e))}}
const optText=m=>{const G=FD.games[m.g],a=[];(G.opts||[]).forEach(q=>{const v=(m.o||{})[q.k];if(q.b){if(v&&q.k!=='stake')a.push(q.l)}else{const c=q.c.find(x=>x[0]===v);if(c)a.push(q.k==='buy'?`持ちこみ ${c[1]}`:q.k==='jk'?`ジョーカー${c[1]}`:/^\d+$/.test(c[1])?`${q.l} ${c[1]}`:c[1])}});return a.join('・')};
const title=g=>{fxT=0;/* スピードは、すぐ3・2・1が出る */if(g!=='speed')slot(1150,()=>splash(SNM(g)),250)};
function lobby(){
  if(!room)return;const nw=document.body.dataset.v!=='lobby';if(nw)show('lobby');ls('fuda-live',{mode:'lobby',room:room.save()});
  const m=room.m,G=FD.games[m.g],l=room.list(),h=room.host,n=seatN(m,l.length),bad=l.find(p=>!p.ok),w=m.w||{},pl=m.st==='play';room.url=location.origin+location.pathname+'#r='+room.code;
  $('#lb').innerHTML=`<div class="rmh"><p class="code"><small>部屋番号</small><b>${esc(room.code)}</b></p>${btn('l:share','友達を呼ぶ','pri')}<button type="button" class="btn" data-w="st">スタンプ</button>${btn('l:ask',h?'部屋を閉じる':'部屋を出る')}</div>
   <ul class="pls">${l.map(p=>`<li><span class="${p.on?'':'off'}">${esc(p.name)}${p.host?'<small>部屋主</small>':''}${p.id===room.pid?'<small>あなた</small>':''}${p.ok?'':'<small class="ng">カシス不足</small>'}</span>${FD.games[w[p.id]]?h?`<button type="button" class="wnt" data-a="l:game:${w[p.id]}">${SNM(w[p.id])}がやりたい</button>`:`<em class="wnt">${SNM(w[p.id])}がやりたい</em>`:''}${h&&!p.host?`<button type="button" class="lnk" data-a="l:kick:${p.id}">外す</button>`:''}</li>`).join('')}${G&&!pl?range(Math.max(0,n-l.length),()=>'<li class="cpu"><span>CPU</span></li>').join(''):''}</ul>
   <section class="nx${G?'':' no'}">${G?`<img src="shots/${m.g}.webp?v=d240cf" width="436" height="314" alt=""><div><small>${pl?'対戦中':'つぎのゲーム'}</small><b>${G.name}</b><p>${esc(optText(m))}${m.tl&&G.live!==true?`${optText(m)?'・':''}1手${m.tl}秒`:''}${m.stake?'・カシスを賭ける':''}</p></div>
     <div class="acts">${pl?'<p class="nt">終わるまでお待ちください</p>':h?btn('l:start','はじめる','pri',!!bad||!n)+btn('l:game:'+m.g,'設定'):'<p class="nt">部屋主がはじめるのを待っています</p>'}${btn('l:rules','ルール')}</div>${pl?'':!n?`<p class="nt ng">${G.name}は${G.max}人までです</p>`:bad?`<p class="nt ng">${esc(bad.name)}さんのカシスが足りません</p>`:''}`:`<p>${h?'下からゲームをえらぶ':'部屋主がゲームを選んでいます'}</p>`}</section>`;
  /* 棚は、人数かゲームが変わったときだけ並べなおす（見ている途中で動かさない） */
  const e=$('#lsh'),k=l.length+'|'+m.g;if(nw){e.append($('#flt'),$('#shelf'));e.dataset.k=''}if(e.dataset.k!==k){if(e.dataset.k.split('|')[0]!==String(l.length))filters();e.dataset.k=k;shelf()}
  $('#lsh p.lsn').textContent=h?'':'やりたいゲームを選んで、部屋主に伝えよう'}
function startRoom(){const m=room.m,l=room.list(),n=seatN(m,l.length),sid=Date.now().toString(36);if(!n||l.some(p=>!p.ok))return false;
  if(m.stake&&!payIn(m.g,m.stake,sid)){toast('カシスが足りません');return false}
  let se=l.map(p=>({k:p.id===room.pid?'me':'net',name:p.name,pid:p.id,off:!p.on}));const us=se.map(s=>s.name);const free=CPU.filter(c=>!us.includes(c));while(se.length<n)se.push({k:'cpu',name:free[se.length-l.length]||'CPU'});for(let i=se.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[se[i],se[j]]=[se[j],se[i]]}
  begin({mode:'host',g:m.g});title(m.g);cur.H=mkHost({g:m.g,o:m.o,lv:m.lv,sid,stake:!!m.stake,seats:se,turn:(m.tl||60)*1000});room.meta({st:'play',w:null}).then(()=>cur&&cur.H&&cur.H.push());cur.H.start();return true}
async function share(){const t={title:'切り札横丁',text:`切り札横丁で遊ぼう（部屋番号 ${room.code}）`,url:room.url};if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share(t);return}catch(e){if(e.name==='AbortError')return}}try{await navigator.clipboard.writeText(`${t.text}\n${t.url}`);toast('招待をコピーしました')}catch(e){dlg(head('招待リンク')+`<div class="db"><input readonly value="${esc(t.url)}" onfocus="this.select()"></div>`)}}

/* ================= ひとり遊び ================= */
async function playSol(sv){preload(false);bgm(SB[pick.id]||'sol');const P=pick;keep();if(!sv){const k=playSol.k=(playSol.k||0)+1;if($('#dlg').open||sol)dlg('<div class="db ct"><p>配っています…</p></div>');sv=await FD.solDeal(P.id,P.o);if(playSol.k!==k||!$('#dlg').open)return}shut();$('#sdead').hidden=true;show('play');$('#play').className='trump';FD.desk();$('#stb').hidden=true;$('#sheet').hidden=true;$('#tbl').hidden=true;$('#sol').hidden=false;env.hana=false;$('#pt').textContent=innerWidth<900?SNM(P.id):NM(P.id);const tf=s=>`${s/60|0}:${String(s%60).padStart(2,'0')}`;if(sol)sol.stop();
  fitEnv();sol=new((FD.solClass||{})[P.id]||FD.Sol)($('#sb'),P.id,P.o,sv,{snd:x=>x==='tick'?SND.roul():x==='flip'?SND.draw():x==='deal'?se('deal',.4):SND.card(),say:toast,dead(s){const n=s.back;$('#sdead').innerHTML=`<p><b>${s.deadT||'詰み'}</b>${s.deadT?s.deadM:'ここからは完成できません'}</p><div class="btns">${n>=0?btn('s:back',`${n+1}手戻す<small>解ける所まで</small>`,'pri'):''}${btn('s:new','配りなおす',n>=0?'':'pri')}${btn('s:keep','続ける')}</div>`;if($('#sdead').hidden)SND.lose();$('#sdead').hidden=false},info(s){hintBar();if(s.st!=='dead')$('#sdead').hidden=true;const lm=(s.S.o.en?0:s.S.o.tl)*60;$('#pr').textContent=(s.S.o.en&&s.S.pyr?`${(s.S.clr||0)+1}面め　`:'')+(lm?`${innerWidth<430?'':'残り'}${tf(Math.max(0,lm-s.S.t0))}`+(innerWidth<560?'':`　${s.S.mv}手`):`${tf(s.S.t0)}　${s.S.mv}手`);$('#pr').classList.toggle('hot',!!lm&&lm-s.S.t0<=30);$('#sbt').innerHTML=btn('s:undo','戻す','',!s.h.length)+btn('s:new','配りなおす')+(s.canFin()?btn('s:fin','仕上げる','pri'):'')+(P.id==='spider'?btn('s:deal',`山札をめくる（${s.S.st.length/10}）`,'',!s.S.st.length):'')+(s.xbtn?s.xbtn():'');const hb=s.hb&&$(`#sbt [data-a="${s.hb}"]`);if(hb)hb.classList.add('hintb')},
    hold:()=>$('#dlg').open||ro,
    late(s){SND.lose();$('#sheet').innerHTML=`<div class="sh"><h2>時間切れ</h2><p class="pl">${s.S.mv}手</p><div class="acts">${btn('s:new','もう一回','pri')}${btn('s:more','時間なしで続ける')}${btn('exit','やめる')}</div></div>`;$('#sheet').hidden=false},
    win(s){SND.win();const r=REC.g[P.id]=REC.g[P.id]||{n:0,w:0};r.w++;r.n=Math.max(r.n,r.w);const b=!r.b||s.S.t0<r.b;if(b)r.b=s.S.t0;const q=modeRec(P.id,s.S.o);let qb=0;if(q){q.w++;q.n=Math.max(q.n,q.w);qb=!q.b||s.S.turn<q.b;if(qb)q.b=s.S.turn}ls('fuda-v1',REC);$('#sheet').innerHTML=`<div class="sh"><h2>完成！</h2><p class="pl">${tf(s.S.t0)}　${s.S.mv}手</p>${s.G&&s.G.score?`<p class="pl">${s.G.score(s.S)}</p>`:''}${q?`<p class="nt">${s.G.modes[s.S.o.m||0]}：${q.n}回中${q.w}勝　最短 ${q.b}ターン${qb&&q.w>1?'（更新）':''}</p>`:''}<p class="nt">${b?'自己ベスト更新！':'自己ベスト '+tf(r.b)}</p><div class="acts">${btn('s:new','もう一回','pri')}${btn('exit','やめる')}</div></div>`;s.party(()=>{if(sol!==s)return;$('#sheet').hidden=false;setTimeout(()=>{if(sol===s&&!$('#sheet').hidden)bgm('kekka')},500)})}});hintBar();sol.rs();if(!sv.mv)sol.dealAnim();if(sv.un&&!sv.mv)toast('この配りは、解けないかもしれません')}
const modeRec=(id,o)=>{const g=FD.solG&&FD.solG[id];if(!g||!g.modes)return null;const r=REC.g[id]=REC.g[id]||{n:0,w:0},k=o.m||0;r.m=r.m||{};return r.m[k]=r.m[k]||{n:0,w:0,b:0}};
const newSol=()=>{const r=REC.g[pick.id]=REC.g[pick.id]||{n:0,w:0};r.n++;{const q=modeRec(pick.id,pick.o);if(q)q.n++}ls('fuda-v1',REC);playSol()};

/* ================= 操作 ================= */
/* ルール：遊びながら見られる。広い画面では右に並べ、スマホでは手札の上に重ねる */
let ro=false,rk='';
function rules(on){ro=on;const e=$('#rp');e.hidden=!on;$('#rb').setAttribute('aria-expanded',on);const dk=on&&innerWidth>=1000;$('#play').classList.toggle('dock',dk);
  if(!on){rk='';render();if(sol)dispatchEvent(new Event('resize'));return}
  const id=sol?pick.id:cur.g,p=cur&&cur.pack;e.innerHTML=`<div class="rh0"><b>${NM(id)}のルール</b><button type="button" id="rx" aria-label="閉じる">×</button></div><div class="rb0" tabindex="0"></div>`;e.dataset.rg=id;render();if(sol&&dk)dispatchEvent(new Event('resize'));ruleDraw();e.querySelector('.rb0').scrollTop=0}
function ruleDraw(){if(!ro)return;const e=$('#rp'),id=sol?pick.id:cur&&cur.g,b=e.querySelector('.rb0');if(!id||!b)return;const p=cur&&cur.pack,h=FD.ruleHtml(id,p?p.V.o:pick.o,p&&p.V,p&&p.me,1);if(h!==rk){const y=b.scrollTop;rk=h;b.innerHTML=h;b.scrollTop=y}
  const m=$('#tbl .msg'),top=$('.pbar').offsetHeight;let bt=8;if(m&&cur&&!$('#play').classList.contains('dock')){const y=m.getBoundingClientRect().top;bt=y-top>300?innerHeight-y:8}e.style.bottom=bt+'px'}
/* 音量：左のスピーカーで消す・戻す */
const volRow=(k,t)=>`<div class="vol${SET[k]?'':' off'}" data-vr="${k}"><button type="button" data-vm="${k}" aria-label="${t}を消す" aria-pressed="${!SET[k]}"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z" fill="currentColor"/><path class="on" d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/><path class="no" d="M16 9.5l5 5M21 9.5l-5 5"/></svg></button><label for="v-${k}">${t}</label><input type="range" id="v-${k}" data-v="${k}" min="0" max="100" step="5" value="${SET[k]}"><output>${SET[k]}</output></div>`;
function setVol(k,v){const was=SET[k];if(SET.gm)delete SET.gm[k];SET[k]=v;if(v)SET[k+'0']=v;saveSet();const r=$(`[data-vr=${k}]`);if(r){r.classList.toggle('off',!v);r.querySelector('output').textContent=v;r.querySelector('input').value=v;r.querySelector('button').setAttribute('aria-pressed',!v)}
  if(k==='bv'){if(bgN&&v){const a=bgN.g.context;bgN.g.gain.cancelScheduledValues(a.currentTime);bgN.g.gain.setTargetAtTime(bgG(),a.currentTime,.05)}else if(!!was!==!!v)bgm(bgW||'yoko')}}
function menu(){const id=sol?pick.id:cur?cur.g:'koikoi';dlg(head('設定')+`<div class="db">${volRow('bv','BGM')}${volRow('cv','札の音')}<div class="row"><span>札の音の種類</span>${seg('ct',[[0,'しぜん'],[1,'さらり'],[2,'ことん'],[3,'シンプル']],SET.ct|0,'札の音の種類')}</div>${volRow('sv','合図の音')}<div class="row"><span>進む速さ</span>${seg('sp',[[0,'ゆっくり'],[1,'ふつう'],[2,'はやい']],SET.sp,'進む速さ')}</div><div class="tg"><label><input type="checkbox" data-x="quick"${SET.quick?' checked':''}><span>1回のタップで出す</span></label><label><input type="checkbox" data-x="nohint"${SET.nohint?' checked':''}><span>ヒントを隠す</span></label><label><input type="checkbox" data-x="cst"${SET.cst?' checked':''}><span>CPUのスタンプ</span></label>${FD.games[id]&&FD.games[id].cat==='hana'?`<label><input type="checkbox" data-x="month"${SET.month?' checked':''}><span>月の数字</span></label>`:''}</div><div class="acts"><button type="button" class="btn" data-w="dress">着せ替え</button><button type="button" class="btn" data-w="pick">スタンプ</button></div></div>`)}
const D={close:shut,cpu:playCpu,net(){setup(pick.id,1)},mk(){make(pick)},sol:newSol,solc(){const s=FD.solSaved()[pick.id],en=pick.o.en;Object.assign(pick.o,s.o);/* エンドレスは、続きからでも、いま選んだほうに合わせる */if(en!==undefined){pick.o.en=en;s.o.en=en}playSol(s)},pause(){exit(true)},quit(){exit()},
  /* CPU対戦を、同じ設定で最初からやり直す */
  redo(){const H=cur&&cur.H;if(!H||cur.mode!=='cpu')return;pick=Object.assign({id:H.g},getO(H.g),{o:H.o,lv:H.lv,n:H.seats.length});shut();clearTimeout(cur.sh);H.stop();cashOut();ls('fuda-live',null);cur=null;playCpu()}};
const Lb={share,start:startRoom,ask(){askLeave()},leave(){shut();ls('fuda-live',null);if(cur){exit();return}room.leave();room=null;home()},kick(i){room.kick(i)},
  /* 部屋主はそのまま設定へ。ほかの人は、やりたいゲームとして伝える */
  game(i){if(room.host){pick=null;setup(i,1);return}dlg(head(NM(i))+`<div class="db"><p class="ld">${LEAD[i]}</p>${star(i,1)}<details class="ru rr"><summary>ルール</summary>${FD.ruleHtml(i,getO(i).o)}</details></div><div class="acts foot">${btn('l:want:'+i,'これがやりたい','pri')}</div>`)},
  want(i){shut();room.act({t:'want',g:i});toast('部屋主に伝えました')},
  rules(){const m=room.m;dlg(head(NM(m.g)+'のルール')+`<div class="db">${FD.ruleHtml(m.g,m.o)}</div>`)},
  set(){const P=pick,G=FD.games[P.id];keep();if(!seatN(setM(P,G),room.list().length)){toast(`${G.name}は${G.max}人までです`);return}shut();room.meta(Object.assign(setM(P,G),{w:null}));lobby();scrollTo({top:0,behavior:'smooth'})},
  back(){shut();cashOut();if(cur){clearTimeout(cur.sh);cur.H.stop();cur=null}$('#sheet').hidden=true;room.meta({st:'lobby'});lobby()},
  again(){const c=cur;c.H.stop();clearTimeout(c.sh);if(!startRoom())Lb.back()}};
/* 早い者勝ちのゲームは、押した瞬間に動かす。指を離すまで待つと、その間にほかの人の手で画面が描きなおされて、押したことにならない */
const live=b=>b&&cur&&cur.pack&&FD.games[cur.pack.V.g].live&&!b.disabled;
/* 札をつかんで運ぶ（UI に drag があるゲームだけ）。動かさずに離したら、いつものタップになる */
let dg=null,dgT=0;const kEl=c=>$(`#tbl [data-k="t${c}"]`);
function drag(e,b,a,c){if(dg)return;const C=cur,x0=e.clientX,y0=e.clientY,id=e.pointerId,tc=e.pointerType!=='mouse',D=()=>FD.UI[C.pack.V.g].drag,ok=()=>cur===C&&D().can(C.pack.V,C.pack.me,c);
  const r=b.getBoundingClientRect(),ox=x0-r.left-r.width/2,oy=y0-r.top-r.height/2;let g=null,w=r.width,h=r.height,cx=0,cy=0;dg={c};
  const mark=()=>{document.querySelectorAll('#tbl .drop,#tbl .swp').forEach(x=>x.classList.remove('drop','swp'));if(!g||!ok())return null;const t=D().at(C.pack.V,C.pack.me,C.s,c,cx,cy);if(t&&t.el)t.el.classList.add('drop');if(t&&t.sw!=null){const s=kEl(t.sw);if(s)s.classList.add('swp')}const o=kEl(c);if(o)o.classList.add('lift');return t};
  const mv=v=>{if(v.pointerId!==id)return;const dx=v.clientX-x0,dy=v.clientY-y0;if(!g){if(Math.hypot(dx,dy)<7)return;if(!ok()){end();return}
      g=document.createElement('div');g.className='dgh';const im=(kEl(c)||b).querySelector('img');w=Math.max(w,54);h=w*1.42;g.style.cssText=`width:${w}px;height:${h}px`;if(im)g.appendChild(im.cloneNode());$('#play').appendChild(g)}
    /* 指で隠れないように、タッチのときは札を少し上に出す */cx=v.clientX-(tc?0:ox);cy=v.clientY-(tc?h*.55:oy);g.style.transform=`translate(${cx-w/2}px,${cy-h/2}px)`;mark()};
  const end=()=>{['pointermove','pointerup','pointercancel'].forEach((k,i)=>removeEventListener(k,[mv,up,up][i]));dg=null;if(g)g.remove();document.querySelectorAll('#tbl .lift,#tbl .drop,#tbl .swp').forEach(x=>x.classList.remove('lift','drop','swp'))};
  const up=v=>{if(v.pointerId!==id)return;dgT=Date.now();if(!g){end();if(v.type==='pointerup'&&ok()){C.s.hb='';FD.UI[C.pack.V.g].on(C.pack.V,C.pack.me,C.s,a,String(c));render()}return}const t=v.type==='pointerup'?mark():null;/* 離した場所から、置き場所まで動かす */const o=kEl(c);if(o){const q=o.getBoundingClientRect();o.style.transform=`translate(${cx-q.left-q.width/2}px,${cy-q.top-q.height/2}px)`}
    end();if(cur!==C)return;if(t&&ok()){D().put(C.pack.V,C.pack.me,C.s,c,t);SND.card()}render()};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)}
/* 札は指を離したときにもう動かしているので、そのあとに来るクリックは使わない */
addEventListener('click',e=>{const t=Date.now()-dgT;if(!e.detail||t>500)return;const b=e.target.closest&&e.target.closest('#tbl [data-a]'),D=cur&&cur.pack&&FD.UI[cur.pack.V.g].drag;if(t<80||b&&D&&D.by.includes(b.dataset.a.split(':')[0])){e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('dragstart',e=>{if(e.target.closest&&e.target.closest('#tbl'))e.preventDefault()});
document.addEventListener('pointerdown',e=>{const b=e.target.closest('#tbl [data-a]');if(!b||e.button||!cur||!cur.pack)return;const{V,me}=cur.pack,D=FD.UI[V.g].drag,[a,c]=b.dataset.a.split(':');if(D&&D.by.includes(a)&&D.can(V,me,+c))drag(e,b,a,+c)});
document.addEventListener('pointerdown',e=>{const b=e.target.closest('#tbl [data-a]');if(!live(b)||e.button)return;const s=b.dataset.a,i=s.indexOf(':'),{V,me}=cur.pack,a=i<0?s:s.slice(0,i);if(['cap','no','sheet'].includes(a))return;const r=FD.UI[V.g].on(V,me,cur.s,a,i<0?'':s.slice(i+1));if(r)act(r);else render()});
document.addEventListener('click',e=>{if(e.detail&&live(e.target.closest('#tbl [data-a]'))&&!/^(cap|no|sheet)/.test(e.target.closest('#tbl [data-a]').dataset.a))return;
  const g=e.target.closest('[data-g]');if(g){if(inRoom())Lb.game(g.dataset.g);else{pick=null;setup(g.dataset.g)}return}
  const h=e.target.closest('[data-h]');if(h){const k=h.dataset.h;if(k==='cont')resume();if(k==='mk')make();if(k==='join'){dlg(head('部屋に入る')+`<form class="db" id="jf"><label class="fl">部屋番号<input id="jc" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required></label><div class="acts"><button class="btn pri">次へ</button></div></form>`);$('#jf').onsubmit=v=>{v.preventDefault();joinBy($('#jc').value)};$('#jc').focus()}return}
  const vm=e.target.closest('[data-vm]');if(vm){const k=vm.dataset.vm;setVol(k,SET[k]?0:SET[k+'0']||50);if(k==='cv')SND.card();if(k==='sv')SND.turn();return}
  const x=e.target.closest('[data-d]');if(x){shut();return}
  const o=e.target.closest('[data-o]');if(o){const[k,v0]=[o.dataset.o.slice(0,o.dataset.o.indexOf(':')),o.dataset.o.slice(o.dataset.o.indexOf(':')+1)],v=isNaN(v0)?v0:+v0;if(k==='sp'||k==='ct'){SET[k]=v;saveSet();if(k==='ct'){if(!SET.cv)setVol('cv',SET.cv0||50);se('place',.8);se('draw',.8,.32);se('place',.8,.64);range(3,i=>se('deal',.7,1+i*.1))}else if(cur&&cur.H)cur.H.speed=SPD();o.parentNode.querySelectorAll('button').forEach(b=>{const y=b===o;b.classList.toggle('on',y);b.setAttribute('aria-pressed',y)});return}if(k==='pre')Object.assign(pick.o,FD.games[pick.id].pre[v][1]);else if(k[1]==='.')pick.o[k.slice(2)]=v;else pick[k]=v;setup(pick.id,pick.online);const f=$(`#dlg [data-o="${o.dataset.o}"]`);if(f)f.focus();return}
  if(e.target.closest('#hi')){sol?sol.hint():hint();return}if(e.target.closest('#bk')){sol?exit():cur&&askQuit();return}if(e.target.closest('#mn')||e.target.closest('#mn2')){menu();return}if(e.target.closest('#inst')){install();return}if(e.target.closest('#rb')){rules(!ro);return}if(e.target.closest('#rx')){rules(false);$('#rb').focus();return}
  const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const s=b.dataset.a,i=s.indexOf(':'),a=i<0?s:s.slice(0,i),v=i<0?'':s.slice(i+1);
  if(a==='d'){D[v]&&D[v]();return}if(a==='l'){const[c,y]=v.split(':');Lb[c](y);return}
  if(a==='s'&&sol){if(v==='undo')sol.undo();if(v==='hint')sol.hint();if(v==='back')sol.undoTo(sol.back);if(v==='keep')$('#sdead').hidden=true;if(v==='more'){$('#sheet').hidden=true;sol.S.o=Object.assign({},sol.S.o,{tl:0});sol.over=0;sol.save();sol.cb.info(sol)}if(v==='new'){$('#sheet').hidden=true;/* 配りなおしは、いま遊んでいる設定のまま */if(pick&&pick.id===sol.S.k)pick.o=Object.assign({},pick.o,sol.S.o,sol.S.o.tl===0&&pick.o.tl?{tl:pick.o.tl}:{});newSol()}if(v==='fin')sol.finish();if(v==='deal')sol.flip();if(v.startsWith('x:')&&sol.cmd)sol.cmd(v.slice(2));return}
  if(b.closest('#sheet')||a==='sheet'){if(a==='next'){act({t:'next'})}else if(a==='fin'){cur.fin=1;sheet()}else if(a==='peek'){if(!cur){return}cur.hide=true;$('#sheet').hidden=true;render()}else if(a==='sheet'){cur.hide=false;sheet();render()}else if(a==='quit')askQuit();else if(a==='exit')exit();
    else if(a==='again'&&cur.mode==='host')Lb.again();
    else if(a==='again'){const H=cur.H;pick={id:H.g,o:H.o,n:H.seats.length,lv:H.lv,tl:(H.turn||0)/1000};H.stop();if(FD.games[H.g].cash&&H.o.stake&&bal()<H.o.buy){cur=null;home();setup(H.g);return}playCpu()}
    else if(a==='back')Lb.back();return}
  if(cur&&b.closest('#tbl')){const{V,me}=cur.pack;if(a==='cap'){caps(+v);return}if(a==='no'){const w=FD.UI[V.g].why;toast(w&&w(V,me,cur.s,+v)||'いまは出せません');return}cur.s.hb='';const r=cur.mode==='les'&&a==='open'&&![].concat(FD.lesNow().T.a||[]).includes('open')?{t:'raise',to:0}:FD.UI[V.g].on(V,me,cur.s,a,v);if(r)act(r);else render();return}});
document.addEventListener('keydown',e=>{const t=e.target;if((e.key==='Enter'||e.key===' ')&&t.getAttribute&&t.getAttribute('role')==='button'){e.preventDefault();t.click()}});
/* 端末の「戻る」：開いているものを1つずつ閉じる */
addEventListener('popstate',()=>{if(FD.stShut&&FD.stShut()){trap();return}if($('#dlg').open){shut();trap();return}if(ro){rules(false);trap();return}const v=document.body.dataset.v;if(v==='play'){trap();if(sol)exit();else if(cur)askQuit()}else if(v==='lobby'){trap();askLeave()}});
$('#dlg').addEventListener('click',e=>{if(e.target===$('#dlg')&&!$('#nf'))shut()});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.v==='cv'){SND.card();return}if(t.dataset.v==='sv'){SND.turn();return}if(t.dataset.v)return;if(t.dataset.t){const tk=t.dataset.t;pick.o[tk]=t.checked;if(t.dataset.t==='stake'||FD.games[pick.id]&&FD.games[pick.id].pre){const mk=$('#dlg [data-a="l:set"]'),y=$('#dlg').scrollTop;setup(pick.id,pick.online);$('#dlg').scrollTop=y;$(`#dlg [data-t="${tk}"]`).focus({preventScroll:true});if(mk){const b=$('#dlg [data-a="d:mk"]');b.textContent='これにする';b.dataset.a='l:set'}}/* ルール表も、いまの設定に合わせる */else{const r=$('#dlg .rr');if(r)r.innerHTML='<summary>ルール</summary>'+FD.ruleHtml(pick.id,pick.o)}}
  if(t.dataset.x){SET[t.dataset.x]=t.checked;saveSet();env.month=SET.month;env.quick=SET.quick;if(t.dataset.x==='cst'&&!t.checked&&FD.npcOff)FD.npcOff();if(cur&&cur.H)cur.H.speed=SPD();hintBar();render()}
  if(t.dataset.s&&cur){const{V,me}=cur.pack;FD.UI[V.g].on(V,me,cur.s,t.dataset.s,t.value);render()}});
document.addEventListener('input',e=>{if(e.target.dataset.v){setVol(e.target.dataset.v,+e.target.value);return}if(e.target.dataset.s==='r'&&cur){cur.s.r=+e.target.value;const V=cur.pack.V,b=$('#tbl [data-a="raise"]');if(b)b.textContent=cur.s.r===+e.target.max?'オールイン':`${V.cur?'レイズ':'ベット'} ${cur.s.r}`}});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(ro)$('#play').classList.toggle('dock',innerWidth>=1000);fitEnv();render();ruleDraw()},80)});addEventListener('keydown',e=>{if(e.key==='Escape'&&ro&&!$('#dlg').open)rules(false)});
K.onChange(purse);if(K.track)K.track('切り札横丁');
/* 続きがないのに控えだけ残っていたら戻す */
if(!ls('fuda-live')&&ls('fuda-esc')){const x=payOut();if(x)setTimeout(()=>toast(`${x}カシスを戻しました`),400)}
/* 入口：音を出すかを先に聞く。同じタブで開きなおしたときは聞かない */
function enter(on){$('#gate').hidden=true;document.body.classList.remove('gated');try{sessionStorage.setItem('fuda-in','1')}catch(e){}
  /* gm＝「音なし」で消した分。次に「音を出す」で戻す（設定でさわったら忘れる） */
  const g=SET.gm||{};if(on){['bv','sv','cv'].forEach(k=>{if(!SET[k]&&g[k])SET[k]=g[k]});delete SET.gm;if(!SET.bv&&!SET.sv&&!SET.cv){SET.bv=SET.bv0||50;SET.sv=SET.sv0||50;SET.cv=SET.cv0||50}}else{['bv','sv','cv'].forEach(k=>{if(SET[k])g[k]=SET[k];SET[k]=0});SET.gm=g}saveSet();if(on){mctx();if(!cur&&!sol)bgm('yoko')}else if(!bgW)bgW='yoko';go()}
$('#gate').addEventListener('click',e=>{const b=e.target.closest('[data-in]');if(b){e.stopPropagation();enter(b.dataset.in==='1')}});
function go(){const r=location.hash.match(/^#r=(\d{4})$/);if(r){history.replaceState(null,'',location.pathname);const l=ls('fuda-live');if(l&&l.room&&l.room.code===r[1])resume();else joinBy(r[1])}}
home();let seen=0;try{seen=sessionStorage.getItem('fuda-in')}catch(e){}if(seen){$('#gate').hidden=true;document.body.classList.remove('gated');go()}else $('#gate .btn').focus({preventScroll:true});
FD.app={get cur(){return cur},get room(){return room},get sol(){return sol},SET,ui:{fx,tipFor,playGuide,$,dlg,head,shut,ls,bal,K,REC,saveSet,SND,render,bubs,nameEl,btn,toast,begin,onPack,fitEnv,setup,exit,setSol:x=>{sol=x},
  /* 練習に入る前の片づけ（途中の対戦は消さない） */
  exitQuiet(){if(sol){sol.stop();sol=null}cur=null},
  openSol(id){preload(false);bgm(SB[id]||'sol');pick={id,o:{},les:1};show('play');$('#play').className='trump';FD.desk();$('#stb').hidden=true;$('#hi').hidden=true;$('#sheet').hidden=true;$('#tbl').hidden=true;$('#sol').hidden=false;env.hana=false}}};
})();
/* 横丁の夜空：家並みの影と、つるした提灯 */
(function(){
const r=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();let h='';
for(let i=0;i<46;i++)h+=`<circle cx="${(r()*1400).toFixed(0)}" cy="${(r()*120).toFixed(0)}" r="${(r()*1.1+.5).toFixed(1)}" fill="#fff" opacity="${(r()*.6+.25).toFixed(2)}"/>`;
[[ '#241b40',150,.45],['#1b1433',192,.75]].forEach(([c,y0,li],k)=>{for(let x=-30-k*40;x<1420;){const w=80+r()*80,y=y0+r()*38,g=r()<.6;h+=`<path d="M${x-7} ${y}L${x+(g?w/2:14)} ${y-(g?26:18)}${g?'':`H${x+w-14}`}L${x+w+7} ${y}V${y+5}H${x+w}V300H${x}V${y+5}H${x-7}Z" fill="${c}"/>`;for(let a=0;a<2;a++)for(let b=0;b<3;b++)if(r()<li)h+=`<rect x="${(x+12+b*(w-20)/3).toFixed(0)}" y="${(y+18+a*30).toFixed(0)}" width="13" height="17" rx="1.5" fill="#ffc766" opacity="${(r()*.4+.3).toFixed(2)}"/>`;x+=w+4}});
const ln=(y,dy,n,s,o)=>{const q=t=>{const u=t%1;return y+4*dy*u*(1-u)};h+=`<path d="${Array.from({length:5},(_,i)=>`M${i*350-175} ${y}Q${i*350} ${y+dy*2} ${i*350+175} ${y}`).join('')}" stroke="#0d0a18" stroke-width="2" fill="none"/>`;for(let i=0;i<5;i++)for(let j=0;j<n;j++){const u=(j+.5)/n,x=i*350-175+u*350,Y=y+4*dy*u*(1-u);h+=`<g transform="translate(${x.toFixed(0)} ${Y.toFixed(1)}) scale(${s})" opacity="${o}"><circle cy="17" r="30" fill="url(#gw)"/><rect x="-6" y="1" width="12" height="4" fill="#1a1110"/><ellipse cy="17" rx="11.5" ry="13.5" fill="${(i*n+j)%2?'#fff0c9':'#ee4f27'}"/><path d="M-11 13H11M-11 21H11" stroke="#000" stroke-opacity=".18" stroke-width="1.2"/><rect x="-6" y="29" width="12" height="4" fill="#1a1110"/></g>`}};
ln(48,20,7,.62,.75);ln(56,34,5,1,1);
document.getElementById('sky').innerHTML=`<svg viewBox="0 0 1400 300"><defs><radialGradient id="gw"><stop offset="0" stop-color="#ffb35c" stop-opacity=".6"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient></defs>${h}</svg>`;
})();
