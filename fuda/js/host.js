/* 進行役：CPUの手番、自動で進む場面、時間切れ、画面とオンラインへの配信 */
(function(){
'use strict';
const FD=globalThis.FD;
class Host{
  /* seats:[{k:'me'|'cpu'|'net',name,pid}]  send(席,データ)  save() */
  constructor(c){Object.assign(this,{lv:1,speed:1,turn:0},c);this.G=FD.games[this.g];this.tm={};this.at=null;this.dead=false;
    if(!this.S)this.S=FD.create(this.g,this.seats.length,this.o,(Math.random()*2**31)|0,{hm:this.seats.map(s=>s.k!=='cpu')});/* 前の版で中断した対戦も続けられるように、足りない項目をうめる */
    if(this.S.g==='daifugo'){this.S=Object.assign({dir:1,q:[],skip:0,cut:'',nl:false},this.S);this.S.o=Object.assign(FD.defs('daifugo'),this.S.o)}
    if(this.S.g==='doubt')this.S=Object.assign({out:[],lap:0,first:0},this.S,{o:Object.assign({},this.S.o,{out:this.S.o.out||1,lap:this.S.o.lap||0})});
    this.lim=null;this.bot=this.seats.map(()=>0)}
  start(){this.push();this.pump();if(this.lim)this.push()}
  /* CPU戦で設定やルールを開いているあいだは、時計を止める */
  hold(v){if(this.held===v)return;this.held=v;const l=this.lim;if(!l)return;if(v){l.rem=Math.max(300,l.end-Date.now());clearTimeout(l.t);l.t=0}else{l.end=Date.now()+(l.rem||l.full);l.t=setTimeout(l.f,l.end-Date.now())}}
  stop(){this.dead=true;Object.values(this.tm).forEach(clearTimeout);clearTimeout(this.at);clearTimeout(this.lim&&this.lim.t)}
  human(q){const s=this.seats[q];return s.k==='me'||(s.k==='net'&&!s.off&&!s.left)}
  push(){const L=this.lim?this.lim.t?Math.max(0,this.lim.end-Date.now()):this.lim.rem||0:0;this.seats.forEach((s,q)=>{if(s.k==='cpu'||s.left)return;this.send(q,{V:this.G.view(this.S,q),me:q,names:this.seats.map(x=>x.name),ids:this.seats.map((x,i)=>x.pid||'c'+i),kinds:this.seats.map(x=>x.left?'cpu':x.k==='net'&&x.off?'off':x.k),left:L,full:this.lim?this.lim.full:0,act:this.G.actors(this.S).includes(q),sid:this.sid,stake:this.stake})});this.save&&this.save()}
  submit(q,a){
    const S=this.S;
    if(a&&a.t==='next'){if(S.phase!=='end'||S.over)return'';this.G.next(S)}
    else{if(!this.G.actors(S).includes(q)&&!(this.G.any&&this.G.any(S,q,a)))return'まだ自分の番ではありません';try{this.G.act(S,q,a)}catch(e){return e.message||'その手は出せません'}}
    this.after();return''}
  after(){this.pump(true);this.push()}
  think(q){const S=this.S,G=this.G,V=G.view(S,q,true);
    if(this.seats[q].k!=='cpu'&&G.def){const d=G.def(S,q);if(d)return d}
    return G.cpu(V,q,Math.random,this.lv)}
  pump(){
    if(this.dead)return;const S=this.S,G=this.G;if(S.over){Object.values(this.tm).forEach(clearTimeout);this.tm={};clearTimeout(this.at);this.at=null;this.setLim(null);return}
    /* 残っているのがCPUだけなら、早送りする（ダウトで先にあがったあと） */
    const A=G.actors(S),ms=G.auto(S),ru=this.g==='doubt'&&S.out.length&&this.seats.every((x,q)=>!this.human(q)||S.out.includes(q))?.15:this.g==='fuse'&&S.phase!=='end'&&this.seats.every((x,q)=>!this.human(q)||!S.alive[q])?.45:1;
    Object.keys(this.tm).forEach(q=>{if(!A.includes(+q)){clearTimeout(this.tm[q]);delete this.tm[q]}});
    clearTimeout(this.at);this.at=null;
    /* 演出が出ているあいだは、次へ進むのを待つ */
    const fxw=()=>this.dead?0:(FD.fxLeft&&FD.fxLeft())||0;
    if(ms){const go=()=>{const w=fxw();if(w>40){this.at=setTimeout(go,w+80);return}this.at=null;if(this.dead)return;G.step(S);this.after()};this.at=setTimeout(go,Math.max(250,G.even&&G.even(S)?ms:ms*(['show','trick','miss','lay','open'].includes(S.phase)?Math.max(.75,this.speed):this.speed)*(ru<1?.3:1)*(this.rd||1)))}
    A.forEach(q=>{if(this.human(q)||this.tm[q])return;
      const base=G.delay?G.delay(S,q,Math.random,this.lv):S.phase==='call'&&this.g==='doubt'?900+Math.random()*2600:S.phase==='claim'?600+Math.random()*900:(800+Math.random()*600)*this.speed+(G.wait?G.wait(S):0);
      const mv=()=>{const w=fxw();if(w>40){this.tm[q]=setTimeout(mv,w+80);return}delete this.tm[q];if(this.dead||this.human(q)||!G.actors(S).includes(q))return;const a=this.think(q);if(!a){this.pump();return}try{G.act(S,q,a)}catch(e){console.error('cpu',this.g,S.phase,a,e);return}this.after()};this.tm[q]=setTimeout(mv,base*ru)});
    /* 人の持ち時間：場面ごとの制限と、オンラインの1手の制限 */
    const H=A.filter(q=>this.human(q)),gl=G.limit&&this.turn?Math.min(G.limit(S)||0,this.turn):0,t=H.length&&!(G.free&&G.free(S))?(gl||this.turn):0,key=t?S.phase+':'+(gl?S.evn-(S.ans||[]).filter(x=>x!==null).length:S.evn)+':'+(gl?'':H.join()):'';
    if(!t)this.setLim(null);else if(!this.lim||this.lim.key!==key)this.setLim((()=>{const f=()=>{this.lim=null;if(this.dead)return;
      const B=G.actors(S).filter(q=>this.human(q));B.forEach(q=>{if(S.over||!G.actors(S).includes(q))return;const a=(G.def&&G.def(S,q))||G.cpu(G.view(S,q,true),q,Math.random,1);if(!gl)FD.ev(S,'say',q,'時間切れ');if(a)try{G.act(S,q,a)}catch(e){}});this.after()};return{key,f,full:t,end:Date.now()+t,rem:t,t:this.held?0:setTimeout(f,t)}})());
  }
  setLim(l){if(this.lim)clearTimeout(this.lim.t);this.lim=l}
  setOff(q,v){const s=this.seats[q];if(!s||s.off===v)return;s.off=v;this.pump();this.push()}
  leave(q){const s=this.seats[q];if(!s||s.left)return;s.left=true;if(this.G.leave&&!this.S.over)try{this.G.leave(this.S,q)}catch(e){console.error(e)}this.after()}
}
FD.Host=Host;
})();
