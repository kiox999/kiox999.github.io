/* オンライン対戦。Firebase Realtime Database（かなつなぎの対戦と同じ場所）に部屋を置く。
   部屋を作った人の端末が親になって進め、ほかの人には「その人から見える分」だけを暗号にして送る。
   部屋は kana/rooms/fd-<番号>：m=部屋のようす p=参加者 v=各自の画面 a=出した手 s=スタンプ */
(function(){
'use strict';
const FD=globalThis.FD;
const CFG={apiKey:'AIzaSyDeVLhja2EEMxAht2RRmO1fKjBjIzrQ6H8',authDomain:'crane-s-voice.firebaseapp.com',databaseURL:'https://crane-s-voice-default-rtdb.asia-southeast1.firebasedatabase.app',projectId:'crane-s-voice',appId:'1:245518258797:web:c5c8ab6546b3052f5a2564'};
const SDK='https://www.gstatic.com/firebasejs/10.12.0/',ROOT='kana/rooms/',PRE='fd-';
let db=null,loading=null,TS=null;
const js=u=>new Promise((ok,ng)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{s.remove();ng(new Error('net'))};document.head.appendChild(s)});
const load=()=>loading||(loading=js(SDK+'firebase-app-compat.js').then(()=>js(SDK+'firebase-database-compat.js')).then(()=>{const a=window.firebase.apps.find(x=>x.name==='fuda')||window.firebase.initializeApp(CFG,'fuda');db=a.database();TS=window.firebase.database.ServerValue.TIMESTAMP}).catch(e=>{loading=null;throw e}));
const wait=(p,ms=12000)=>Promise.race([p,new Promise((_,ng)=>setTimeout(()=>ng(new Error('time')),ms))]);
/* ---- 暗号：端末ごとの鍵で相手とだけ読める形にする ---- */
const C=globalThis.crypto&&crypto.subtle,b64=b=>{let s='';new Uint8Array(b).forEach(x=>s+=String.fromCharCode(x));return btoa(s)},un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),EC={name:'ECDH',namedCurve:'P-256'};
const newKeys=async()=>{const k=await C.generateKey(EC,true,['deriveKey']);return{pub:b64(await C.exportKey('raw',k.publicKey)),jwk:await C.exportKey('jwk',k.privateKey),priv:k.privateKey}};
const oldKeys=async s=>({pub:s.pub,jwk:s.jwk,priv:await C.importKey('jwk',s.jwk,EC,true,['deriveKey'])});
const shared=async(priv,pub)=>C.deriveKey({name:'ECDH',public:await C.importKey('raw',un(pub),EC,true,[])},priv,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
const enc=async(k,o)=>{const iv=crypto.getRandomValues(new Uint8Array(12));return b64(iv)+'.'+b64(await C.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify(o))))};
const dec=async(k,s)=>{const[a,b]=String(s).split('.');return JSON.parse(new TextDecoder().decode(await C.decrypt({name:'AES-GCM',iv:un(a)},k,un(b))))};
const nm=s=>String(s==null?'':s).replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,10)||'ななし';
const newPid=()=>'u'+Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>x.toString(36).padStart(2,'0')).join('');

class Room{
  constructor(cb){this.cb=cb;this.off=[];this.players={};this.keys={};this.closed=false;this.q=Promise.resolve()}
  get ref(){return db.ref(ROOT+PRE+this.code)}
  on(r,ev,f){const g=s=>{if(!this.closed)f(s)};r.on(ev,g,()=>this.cb.err&&this.cb.err());this.off.push(()=>r.off(ev,g))}
  presence(r,down){const up=()=>r.onDisconnect().set(down).then(()=>r.set(true)).catch(()=>{});this.on(db.ref('.info/connected'),'value',s=>{const v=!!s.val();this.linked=v;this.cb.link&&this.cb.link(v);if(v)up()})}
  /* ---- 部屋を作る ---- */
  async create(m,me){
    await wait(load());this.host=true;this.pid=me.pid||newPid();this.k=await newKeys();this.m=m=Object.assign({},m,{host:this.pid,st:'lobby'});
    for(let i=0;;i++){this.code=String(1000+Math.floor(Math.random()*9000));const s=await wait(this.ref.child('m/t').once('value'));if(!s.exists()||Date.now()-s.val()>12*3600e3)break;if(i>12)throw new Error('full')}
    await wait(this.ref.set({m:Object.assign({pub:this.k.pub,t:TS,on:true},m),p:{[this.pid]:{n:nm(me.name),t:TS,ok:true,on:true}}}));
    this.listen();this.sweep()}
  async reopen(d){await wait(load());this.host=true;this.pid=d.pid;this.code=d.code;this.k=await oldKeys(d.k);const s=await wait(this.ref.child('m').once('value'));if(!s.exists()||s.val().host!==this.pid)throw new Error('gone');this.m=s.val();this.listen()}
  listen(){const r=this.ref;this.presence(r.child('m/on'),false);
    this.on(r.child('p'),'value',s=>{const v=s.val()||{};this.players=v;Object.keys(v).forEach(id=>{const p=v[id];if(id!==this.pid&&p&&p.pub&&(!this.keys[id]||this.keys[id].pub!==p.pub)){const o={pub:p.pub};o.k=shared(this.k.priv,p.pub).catch(()=>null);this.keys[id]=o;this.acts(id)}});this.cb.players(this.list())});this.stamps()}
  /* スタンプ：番号だけを送る。文字は受けた側の一覧から出す */
  stamps(){const seen={};let first=1;this.on(this.ref.child('s'),'value',s=>{const v=s.val()||{};Object.keys(v).forEach(id=>{const x=v[id]||{};if(seen[id]===x.n)return;seen[id]=x.n;if(!first&&!this.mine(id))this.cb.stamp&&this.cb.stamp(id,x.i)});first=0})}
  mine(id){return id===this.pid||(this.host&&/^c\d$/.test(id))}
  stamp(i,id){return this.ref.child('s/'+(id||this.pid)).set({i,n:Date.now().toString(36)+(Math.random()*1296|0).toString(36)}).catch(()=>{})}
  acts(id){if(this['a_'+id])return;this['a_'+id]=1;const r=this.ref.child('a/'+id);this.on(r,'child_added',s=>{const x=s.val();s.ref.remove().catch(()=>{});this.q=this.q.then(async()=>{const k=this.keys[id]&&await this.keys[id].k;if(!k)return;try{const o=await dec(k,x);if(!this.closed)this.cb.act(id,o)}catch(e){}})})}
  list(){return Object.keys(this.players).map(id=>({id,p:this.players[id]||{}})).filter(x=>x.p.t&&!x.p.left).sort((a,b)=>(b.id===this.m.host)-(a.id===this.m.host)||a.p.t-b.p.t).map(x=>({id:x.id,name:nm(x.p.n),ok:x.p.ok!==false,on:x.p.on!==false,host:x.id===this.m.host}))}
  async view(id,o){const e=this.keys[id];if(!e)return;const n=e.n=(e.n||0)+1,k=await e.k;if(!k)return;const s=await enc(k,o);if(e.n!==n||this.closed)return;this.ref.child('v/'+id).set(s).catch(()=>{})}
  meta(o){Object.assign(this.m,o);return this.ref.child('m').update(o).catch(()=>{})}
  kick(id){return this.ref.child('p/'+id+'/left').set(true).catch(()=>{})}
  /* ---- 部屋に入る ---- */
  async join(code,me,old){
    await wait(load());this.host=false;this.code=code;const s=await wait(this.ref.child('m').once('value'));const m=s.val();if(!m||m.st==='end'||!m.pub||Date.now()-m.t>24*3600e3)throw new Error('gone');this.m=m;
    if(old){this.pid=old.pid;this.k=await oldKeys(old.k);const p=await wait(this.ref.child('p/'+this.pid).once('value'));if(!p.exists()||p.val().left)throw new Error('gone')}
    else{const n=(await wait(this.ref.child('p').once('value'))).val()||{};if(Object.values(n).filter(x=>x&&x.t&&!x.left).length>=Math.max(...Object.values(FD.games).map(g=>g.max)))throw new Error('full');this.pid=newPid();this.k=await newKeys();await wait(this.ref.child('p/'+this.pid).set({n:nm(me.name),t:TS,pub:this.k.pub,ok:me.ok!==false,on:true}))}
    const k=await shared(this.k.priv,m.pub);this.key=k;let seq=0;
    this.presence(this.ref.child('p/'+this.pid+'/on'),false);
    this.on(this.ref.child('m'),'value',s=>{const v=s.val();if(!v||v.st==='end'){this.cb.gone();return}this.m=v;this.cb.meta(v)});
    this.on(this.ref.child('p'),'value',s=>{this.players=s.val()||{};if((this.players[this.pid]||{}).left){this.cb.gone(1);return}this.cb.players(this.list())});
    this.on(this.ref.child('v/'+this.pid),'value',s=>{const x=s.val();if(!x)return;const i=++seq;dec(k,x).then(o=>{if(i===seq&&!this.closed)this.cb.view(o)}).catch(()=>{})});this.stamps()}
  ok(v){return this.ref.child('p/'+this.pid+'/ok').set(v).catch(()=>{})}
  async act(o){const s=await enc(this.key,o);return this.ref.child('a/'+this.pid).push(s).catch(()=>{})}
  save(){return{code:this.code,pid:this.pid,k:{pub:this.k.pub,jwk:this.k.jwk},host:this.host}}
  async leave(){if(this.closed)return;try{if(this.host){this.ref.child('m/on').onDisconnect().cancel();await this.ref.child('m/st').set('end');const r=this.ref;setTimeout(()=>r.remove().catch(()=>{}),2500)}else{this.ref.child('p/'+this.pid+'/on').onDisconnect().cancel();await this.ref.child('p/'+this.pid+'/left').set(true)}}catch(e){}this.close()}
  close(){this.closed=true;this.off.forEach(f=>{try{f()}catch(e){}});this.off=[]}
  /* このゲームが作って放置された古い部屋を片づける */
  async sweep(){try{const o=await(await fetch(CFG.databaseURL+'/'+ROOT.slice(0,-1)+'.json?shallow=true')).json();const ks=Object.keys(o||{}).filter(k=>/^fd-\d{4}$/.test(k)&&k!==PRE+this.code).sort(()=>Math.random()-.5).slice(0,6);for(const k of ks){const r=db.ref(ROOT+k),s=await r.child('m/t').once('value');if(!s.exists()||Date.now()-s.val()>24*3600e3)r.remove().catch(()=>{})}}catch(e){}}
}
FD.Room=Room;FD.netOk=()=>!!C;FD.netName=nm;FD.netLoad=load;
})();
