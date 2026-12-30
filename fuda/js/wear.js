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
function dress(t,keep){
  if(t)tab=t;const h=tab==='hana',p=h?'h':'t',y=keep?$('#dlg').scrollTop:0,R=h?160:142;
  const im=(k,sk,w)=>`<img src="${FD.img(k,sk)}" alt="" width="${w}" height="${Math.round(w*R/100)}" draggable="false">`;
  let buy='';if(tr){const s=SEC().find(x=>x[0]===tr[0]),x=S[s[1]].find(v=>v[0]===tr[1]),d=x[2]-bal();buy=d>0?`<p class="nt">「${x[1]}」は${x[2]}カシス。あと${num(d)}カシスで買えます</p>`:`<button type="button" class="btn pri" data-w="buy">「${x[1]}」を${x[2]}カシスで買う</button>`}
  dlg(head('着せ替え')+`<div class="wtop"><div class="seg" role="group" aria-label="種類">${[['trump','トランプ'],['hana','花札']].map(([v,n])=>`<button type="button" data-w="tab:${v}" class="${v===tab?'on':''}" aria-pressed="${v===tab}">${n}</button>`).join('')}</div>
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
function buy(){if(!tr)return;const[k,id]=tr,c=SEC().find(x=>x[0]===k)[1],x=S[c].find(v=>v[0]===id);if(own(c,x)||!K.spend(x[2],`着せ替え「${x[1]}」`,'fuda')){dress(0,1);return}REC.own=Object.assign({},REC.own,{[c+':'+id]:1});tr=null;SND.win();wear(k,id);dress(0,1)}

/* ================= スタンプ ================= */
const MAX=8,GAP=5000;let next=0,tick=0,cpu=0;const last={};
const mine=()=>{const a=(Array.isArray(SET.stp)?SET.stp:FD.ST0).filter(i=>FD.ST[i]!==undefined).slice(0,MAX);return a.length?a:FD.ST0};
const pn=()=>$('#spn');
function panel(){const e=pn(),w=Math.ceil((next-Date.now())/1000),off=w>0;
  e.innerHTML=`<div class="sg">${mine().map(i=>`<button type="button" data-w="send:${i}"${off?' disabled':''}>${esc(FD.ST[i])}</button>`).join('')}</div><div class="sf"><button type="button" class="lnk" data-w="pick">スタンプをえらぶ</button><label><input type="checkbox" data-hs${SET.sth?' checked':''}>届いた分を隠す</label><span>${off?`あと${w}秒`:''}</span><button type="button" class="xb" data-w="stx" aria-label="閉じる">×</button></div>`;
  e.hidden=false;clearTimeout(tick);if(off)tick=setTimeout(()=>{if(!e.hidden)panel()},250)}
const stShut=FD.stShut=()=>{const e=pn();if(e.hidden)return false;e.hidden=true;clearTimeout(tick);return true};
function feed(n,t){const f=$('#stf'),d=document.createElement('p');d.innerHTML=`<small>${n}</small>${esc(t)}`;f.appendChild(d);while(f.children.length>4)f.firstChild.remove();setTimeout(()=>d.remove(),3200)}
/* 席が見えていれば吹き出し、待合室や結果の画面では上に並べる */
function say(id,i){const t=FD.ST[i],R=A.room,c=A.cur;if(t===undefined||!R)return;const p=c&&c.pack,q=p&&p.ids?p.ids.indexOf(id):-1;SND.st();
  if(q>=0&&$('#sheet').hidden&&$(`#tbl [data-z="s${q}"]`)){(c.sb=c.sb||{})[q]={x:t,t:Date.now()+2800};bubs()}
  else{const l=R.list().find(x=>x.id===id);feed(id===R.pid?'あなた':q>=0?FD.nm(q):l?esc(l.name):'',t)}}
function reply(i){const R=A.room,c=A.cur,n=Date.now();if(!R||!R.host||!c||!c.H||n<cpu||Math.random()<.2)return;const a=FD.range(c.H.seats.length).filter(q=>c.H.seats[q].k==='cpu');if(!a.length)return;cpu=n+2500;const q=a[Math.random()*a.length|0],j=FD.stReply(i);
  setTimeout(()=>{if(A.room!==R||A.cur!==c)return;R.stamp(j,'c'+q);say('c'+q,j)},900+Math.random()*1000)}
FD.onStamp=(id,i)=>{const n=Date.now();if(!Number.isInteger(i)||n-(last[id]||0)<900)return;last[id]=n;if(!SET.sth)say(id,i);if(!/^c\d$/.test(id))reply(i)};
function send(i){const R=A.room;if(!R||Date.now()<next)return;next=Date.now()+GAP;stShut();R.stamp(i);say(R.pid,i);reply(i)}
/* 上に選んだ8個、下に全部。上を押すと外れる */
const slots=a=>FD.range(MAX).map(n=>a[n]===undefined?'<i></i>':`<button type="button" data-w="tg:${a[n]}" aria-label="${esc(FD.ST[a[n]])}を外す"><span>${esc(FD.ST[a[n]])}</span></button>`).join('');
function pick(){stShut();const a=mine();dlg(head('スタンプをえらぶ')+`<div class="spt"><p id="spc" role="status">${a.length}／${MAX}個</p><div class="sg" id="sps">${slots(a)}</div></div><div class="db">${FD.STG.map(([n,l])=>`<section class="spg"><h3>${n}</h3><div class="sp">${l.map(i=>`<button type="button" data-w="tg:${i}" aria-pressed="${a.includes(i)}">${esc(FD.ST[i])}</button>`).join('')}</div></section>`).join('')}</div>`);$('#dlg').style.setProperty('--dh',$('#dlg .dh').offsetHeight+'px')}
function tog(i){let a=mine().slice();const c=$('#spc');if(a.includes(i)){if(a.length<2){c.textContent='1個は残してください';return}a=a.filter(x=>x!==i)}else{if(a.length>=MAX){c.textContent=`${MAX}個まで。上のどれかを押して外す`;return}a.push(i)}
  SET.stp=a;saveSet();const b=$(`#dlg .sp [data-w="tg:${i}"]`);b.setAttribute('aria-pressed',a.includes(i));$('#sps').innerHTML=slots(a);c.textContent=`${a.length}／${MAX}個`}

document.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b||b.disabled)return;const[a,v,x]=b.dataset.w.split(':');
  if(a==='dress'){section=0;tr=null;dress(A.cur?(FD.games[A.cur.g].cat==='hana'?'hana':'trump'):A.sol?'trump':tab)}else if(a==='tab'||a==='sec'){tr=null;if(a==='sec')section=+v;dress(a==='tab'?v:tab);$('#dlg [data-w="'+a+':'+v+'"]').focus({preventScroll:true})}else if(a==='it')item(v,x);else if(a==='buy')buy();
  else if(a==='st'){if(!stShut())panel()}else if(a==='stx')stShut();else if(a==='send')send(+v);else if(a==='pick')pick();else if(a==='tg')tog(+v)});
document.addEventListener('pointerdown',e=>{if(!pn().hidden&&!e.target.closest('#spn')&&!e.target.closest('[data-w=st]'))stShut()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')stShut()});
document.addEventListener('change',e=>{if(e.target.dataset.hs!==undefined){SET.sth=e.target.checked;saveSet()}});
FD.desk();
})();
