/* 着せ替えの画面と、オンラインで送るスタンプ。app.js のあとに読む */
(function(){
'use strict';
const FD=globalThis.FD,A=FD.app,{$,dlg,head,shut,ls,bal,K,REC,saveSet,SND,render,bubs}=A.ui,SET=A.SET,W=FD.wear,S=FD.SKINS,esc=FD.esc;
const num=n=>n.toLocaleString('ja-JP');

/* ================= 着せ替え ================= */
let section=0,tab='trump',tr=null; // tr=[置き場所, 番号]：まだ買っていない品のためし着せ
const own=(c,x)=>!x[2]||!!(REC.own&&REC.own[c+':'+x[0]]);
const SEC=()=>{const p=tab==='hana'?'h':'t';return[[p+'b','b','裏柄'],[p+'f',p,'絵柄'],[p+'d','d','卓']]};
const on=k=>tr&&tr[0]===k?tr[1]:W[k];
const tabs=()=>`<div class="seg" role="group" aria-label="種類">${[['trump','トランプ'],['hana','花札'],['stamp','スタンプ']].map(([v,n])=>`<button type="button" data-w="tab:${v}" class="${v===tab?'on':''}" aria-pressed="${v===tab}">${n}</button>`).join('')}</div>`;
function dress(t,keep){
  if(t)tab=t;if(tab==='stamp'){stamps(keep);return}const h=tab==='hana',p=h?'h':'t',y=keep?$('#dlg').scrollTop:0,R=h?160:142;
  const im=(k,sk,w)=>`<img src="${FD.img(k,sk)}" alt="" width="${w}" height="${Math.round(w*R/100)}" draggable="false">`;
  let buy='';if(tr){const s=SEC().find(x=>x[0]===tr[0]),x=S[s[1]].find(v=>v[0]===tr[1]),d=x[2]-bal();buy=d>0?`<p class="nt">「${x[1]}」は${x[2]}カシス。あと${num(d)}カシスで買えます</p>`:`<button type="button" class="btn pri" data-w="buy">「${x[1]}」を${x[2]}カシスで買う</button>`}
  dlg(head('着せ替え')+`<div class="wtop">${tabs()}
    <div class="dsk ${tab}${section===2?' sample-table':''}" data-desk="${on(p+'d')}">${im(p+'b',on(p+'b'),58)}${(h?[0,5,28,40]:[0,25,33,50]).map(c=>im(p+c,on(p+'f'),58)).join('')}</div>
    <div class="wcats" role="group" aria-label="着せ替える場所">${SEC().map(([, ,n],i)=>`<button type="button" data-w="sec:${i}" aria-pressed="${section===i}">${n}</button>`).join('')}</div></div>
    <div class="db">${SEC().slice(section,section+1).map(([k,c,n])=>`<section aria-label="${n}"><div class="wg">${S[c].map(x=>{const me=own(c,x),u=W[k]===x[0];return`<button type="button" class="wi${on(k)===x[0]?' on':''}" data-w="it:${k}:${x[0]}" aria-pressed="${on(k)===x[0]}">${c==='d'?`<i class="dsk ${tab}" data-desk="${x[0]}"></i>`:im(c==='b'?p+'b':p+(h?8:37),x[0],54)}<b>${x[1]}</b><small>${u?'使用中':me?(x[2]?'購入済み':'無料'):x[2]+'カシス'}</small></button>`}).join('')}</div></section>`).join('')}</div>
    <div class="acts foot wf">${buy}<p class="nt">手もとのカシス ${num(bal())}</p></div>`,'wardrobe');
  $('#dlg').scrollTop=y}
function wear(k,id){W[k]=id;REC.w=Object.assign({},REC.w,{[k]:id});ls('fuda-v1',REC);FD.desk();FD.reskin();if(A.cur)render()}
function item(k,id){const c=SEC().find(x=>x[0]===k)[1],x=S[c].find(v=>v[0]===id);if(own(c,x)){tr=null;wear(k,id)}else tr=[k,id];dress(0,1);const b=$(`#dlg [data-w="it:${k}:${id}"]`);if(b){
  b.focus({preventScroll:true});
  const bottom=b.getBoundingClientRect().bottom+6,limit=$('#dlg .wf').getBoundingClientRect().top;
  if(bottom>limit)$('#dlg').scrollTop+=bottom-limit;
}}
function buy(){if(!tr)return;if(tr[0]==='s'){buySt(tr[1]);return}const[k,id]=tr,c=SEC().find(x=>x[0]===k)[1],x=S[c].find(v=>v[0]===id);if(own(c,x)||!K.spend(x[2],`着せ替え「${x[1]}」`,'fuda')){dress(0,1);return}REC.own=Object.assign({},REC.own,{[c+':'+id]:1});tr=null;SND.win();wear(k,id);dress(0,1)}

/* ================= スタンプ ================= */
const MAX=8,GAP=5000;let next=0,tick=0;const last={};
const has=i=>!FD.STR[i]||!!(REC.own&&REC.own['s:'+i]);
/* 値段がつく前から使っていた分は、そのまま持っていることにする */
if(!REC.sm){REC.sm=1;const a=(Array.isArray(SET.stp)?SET.stp:[]).filter(i=>FD.STR[i]);if(a.length)REC.own=Object.assign({},REC.own,Object.fromEntries(a.map(i=>['s:'+i,1])));ls('fuda-v1',REC)}
const mine=()=>{const a=(Array.isArray(SET.stp)?SET.stp:FD.ST0).filter(i=>FD.ST[i]!==undefined).filter(has).slice(0,MAX);return a.length?a:FD.ST0};
const pn=()=>$('#spn');
function panel(){const e=pn(),w=Math.ceil((next-Date.now())/1000),off=w>0;
  e.innerHTML=`<div class="sg">${mine().map(i=>`<button type="button" data-w="send:${i}" class="${FD.stc(i)}"${off?' disabled':''}>${esc(FD.ST[i])}</button>`).join('')}</div><div class="sf"><button type="button" class="lnk" data-w="pick">スタンプをえらぶ</button><label><input type="checkbox" data-hs${(solo()?!SET.cst:SET.sth)?' checked':''}>${solo()?'CPUの分を隠す':'届いた分を隠す'}</label><span>${off?`あと${w}秒`:''}</span><button type="button" class="xb" data-w="stx" aria-label="閉じる">×</button></div>`;
  e.hidden=false;clearTimeout(tick);if(off)tick=setTimeout(()=>{if(!e.hidden)panel()},250)}
const stShut=FD.stShut=()=>{const e=pn();if(e.hidden)return false;e.hidden=true;clearTimeout(tick);return true};
function feed(n,t,i){const f=$('#stf'),d=document.createElement('p');d.className=FD.stc(i);d.innerHTML=`<small>${n}</small>${esc(t)}`;f.appendChild(d);while(f.children.length>4)f.firstChild.remove();setTimeout(()=>d.remove(),3200)}
/* 相手の一言は席の名前の上。自分の分、席に名前がないとき、席の幅に入らない長い言葉は、いちばん上の帯に出す */
const fits=(q,i)=>{const b=A.ui.nameEl(q),e=b&&b.closest('[data-z]');if(!e)return false;const s=document.createElement('span');s.className='bub stm'+FD.stc(i);s.style.visibility='hidden';s.textContent=FD.ST[i];e.appendChild(s);const w=s.offsetWidth;s.remove();return w<=e.offsetWidth+10};
function say(id,i){const t=FD.ST[i],R=A.room,c=A.cur;if(t===undefined||!R&&!c)return;const p=c&&c.pack,q=p&&p.ids?p.ids.indexOf(id):-1;SND.st();
  if(q>=0&&$('#sheet').hidden&&fits(q,i)){(c.sb=c.sb||{})[q]={x:t,s:FD.stc(i),t:Date.now()+2800};bubs()}
  else{const l=R&&R.list().find(x=>x.id===id);feed(R&&id===R.pid||q>=0&&q===p.me?'あなた':q>=0?FD.nm(q):l?esc(l.name):'',t,i)}}
/* ---- CPUのおしゃべり ---- 進行役の端末だけで考えて、オンラインでは全員へ送る */
const solo=()=>!A.room&&A.cur&&A.cur.mode==='cpu';
const bots=()=>{const c=A.cur;return c&&c.H&&c.pack&&c.mode!=='les'?FD.range(c.H.seats.length).filter(q=>c.H.seats[q].k==='cpu'):[]};
const any=a=>a[Math.random()*a.length|0];
let tok=0,lt=0;
/* 設定で切ってあれば、CPUの分は出さない。オンラインでは、切った人の画面からだけ消える */
const shown=id=>(solo()||!SET.sth)&&(SET.cst||!/^c\d$/.test(id));
FD.npcOff=()=>{if(solo())tok++;const c=A.cur;if(c&&c.sb&&c.pack)Object.keys(c.sb).forEach(q=>{if(c.pack.kinds[q]==='cpu')delete c.sb[q]});$('#stf').replaceChildren();if(solo())stShut()};
function emit(q,j){lt=Date.now();if(A.room)A.room.stamp(j,'c'+q);if(shown('c'+q))say('c'+q,j)}
const later=(f,ms)=>{const c=A.cur,k=tok;setTimeout(()=>{if(A.cur===c&&tok===k)f()},ms)};
/* だれかの一言に返す。ときどき、ほかのCPUもそれに乗る */
function reply(i,from=-1,dep=0){const a=bots().filter(q=>q!==from);if(!a.length)return;const q=any(a),n=A.cur.H.seats[q].name;
  later(()=>{const j=FD.npcReply(n,i);emit(q,j);if(dep<2&&Math.random()<[.55,.35][dep]*(A.room?.6:1))reply(j,q,dep+1)},(dep?1300:750)+Math.random()*900)}
const word=(q,k,ms,p)=>later(()=>{const j=FD.npcWord(A.cur.H.seats[q].name,k);emit(q,j);if(Math.random()<p)reply(j,q,1)},ms);
/* 対戦の流れに合わせて、CPUから話しかける。続けては言わない */
FD.npc=(p,ne,first)=>{const c=A.cur,V=p.V,a=bots();clearTimeout(c.slow);if(!a.length||!SET.cst&&solo())return;const G=FD.games[V.g],live=G.live===true,free=Date.now()-lt>9000;
  if(V.over){if(!c.nv){c.nv=1;const w=q=>G.cash?V.chip[q]>V.o.buy:(V.rank||[]).some(r=>r.s===q&&r.r===1),q=any(a);tok++;word(q,w(q)?'owin':'olose',2300,.5)}return}
  if(first&&!c.ns){c.ns=1;if(Math.random()<.8)word(any(a),'start',live?300:1500,live?0:.45);return}
  if(!live&&p.act&&solo()&&!c.nsl)c.slow=setTimeout(()=>{if(A.cur!==c||c.pack!==p||$('#dlg').open||document.hidden||Date.now()-lt<9000)return;c.nsl=1;word(any(a),'slow',0,0)},16000);
  if(!free||live&&V.phase==='play')return;
  const w=ne.find(x=>x.t==='win'||x.t==='settle');if(w){const q=any(a),d=w.d?w.d[q]:w.s===q?1:w.s>=0?-1:0;if(d&&Math.random()<.5)word(q,d>0?'win':'lose',900,.35);return}
  const b=ne.find(x=>['cut','rev','koi','doubt','boom','bust','yaku','waza','adj'].includes(x.t)&&x.s>=0),o=b&&a.filter(q=>q!==b.s);if(b&&o.length&&Math.random()<.35)word(any(o),'wow',900,.25)};
FD.onStamp=(id,i)=>{const n=Date.now();if(!Number.isInteger(i)||n-(last[id]||0)<900)return;last[id]=n;if(shown(id))say(id,i);if(!/^c\d$/.test(id)&&A.room&&A.room.host){tok++;reply(i)}};
function send(i){const R=A.room,s=solo();if(!R&&!s||Date.now()<next)return;next=Date.now()+(s?1500:GAP);stShut();if(R)R.stamp(i);say(R?R.pid:'c'+A.cur.pack.me,i);if(s||R.host){tok++;reply(i)}}
/* 上に使う8個、下に全部。上を押すと外れる。レアは、押すとためし見、下のボタンで買う */
let note='',rare=0;
const slots=a=>FD.range(MAX).map(n=>a[n]===undefined?'<i></i>':`<button type="button" class="${FD.stc(a[n])}" data-w="tg:${a[n]}" aria-label="${esc(FD.ST[a[n]])}を外す"><span>${esc(FD.ST[a[n]])}</span></button>`).join('');
function stamps(keep){const a=mine(),y=keep?$('#dlg').scrollTop:0,t=tr&&tr[0]==='s'?tr[1]:-1;let b='';
  if(t>=0){const c=FD.STR[t][0],d=c-bal();b=`<p class="spv"><span class="${FD.stc(t)}">${esc(FD.ST[t])}</span></p>`+(d>0?`<p class="nt">${c}カシス。あと${num(d)}カシスで買えます</p>`:`<button type="button" class="btn pri" data-w="buy">${c}カシスで買う</button>`)}
  dlg(head('着せ替え')+`<div class="wtop spt">${tabs()}<p id="spc" role="status">${note||`${a.length}／${MAX}個`}</p><div class="sg" id="sps">${slots(a)}</div><div class="wcats" role="group" aria-label="スタンプの種類">${['ふつう','レア'].map((n,i)=>`<button type="button" data-w="sec:${i}" aria-pressed="${rare===i}">${n}</button>`).join('')}</div></div><div class="db">${FD.STG.filter(g=>(g[0]==='レア')===!!rare).map(([n,l])=>`<section class="spg">${rare?'':`<h3>${n}</h3>`}<div class="sp">${l.map(i=>`<button type="button" class="${FD.stc(i)}${i===t?' try':''}" data-w="${has(i)?'tg':'sb'}:${i}" aria-pressed="${has(i)?a.includes(i):i===t}">${esc(FD.ST[i])}${has(i)?'':`<small>${FD.STR[i][0]}カシス</small>`}</button>`).join('')}</div></section>`).join('')}</div>
    <div class="acts foot wf">${b}<p class="nt">手もとのカシス ${num(bal())}</p></div>`,'wardrobe');note='';$('#dlg').scrollTop=y}
function tog(i){let a=mine().slice();tr=null;if(a.includes(i)){if(a.length<2)note='1個は残してください';else a=a.filter(x=>x!==i)}else if(a.length>=MAX)note=`${MAX}個まで。入れるなら、上のどれかを外す`;else a.push(i);
  SET.stp=a;saveSet();redo(i)}
function redo(i){stamps(1);const b=$(`#dlg .sp [data-w$=":${i}"]`);if(!b)return;b.focus({preventScroll:true});const o=b.getBoundingClientRect().bottom+8-$('#dlg .wf').getBoundingClientRect().top;if(o>0)$('#dlg').scrollTop+=o}
function buySt(i){if(!has(i)&&K.spend(FD.STR[i][0],`スタンプ「${FD.ST[i]}」`,'fuda')){REC.own=Object.assign({},REC.own,{['s:'+i]:1});ls('fuda-v1',REC);tr=null;SND.win();const a=mine().slice();if(a.length<MAX){a.push(i);SET.stp=a;saveSet()}else note='買いました。使うなら、上のどれかを外す'}redo(i)}
function pick(){stShut();tr=null;dress('stamp')}

document.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b||b.disabled)return;const[a,v,x]=b.dataset.w.split(':');
  if(a==='dress'){section=0;tr=null;dress(A.cur?(FD.games[A.cur.g].cat==='hana'?'hana':'trump'):A.sol?'trump':tab)}else if(a==='tab'||a==='sec'){tr=null;if(a==='sec'){if(tab==='stamp')rare=+v;else section=+v}dress(a==='tab'?v:tab);$('#dlg [data-w="'+a+':'+v+'"]').focus({preventScroll:true})}else if(a==='it')item(v,x);else if(a==='buy')buy();
  else if(a==='st'){if(!stShut())panel()}else if(a==='stx')stShut();else if(a==='send')send(+v);else if(a==='pick')pick();else if(a==='tg')tog(+v);else if(a==='sb'){tr=['s',+v];redo(+v)}});
document.addEventListener('pointerdown',e=>{if(!pn().hidden&&!e.target.closest('#spn')&&!e.target.closest('[data-w=st]'))stShut()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')stShut()});
document.addEventListener('change',e=>{if(e.target.dataset.hs!==undefined){if(solo()){SET.cst=!e.target.checked;if(!SET.cst)FD.npcOff();render()}else SET.sth=e.target.checked;saveSet()}});
FD.desk();
})();
