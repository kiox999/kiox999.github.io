/* ひとり遊び：クロンダイク・フリーセル・スパイダー */
(function(){
'use strict';
const FD=globalThis.FD,{suit,rank,range}=FD,CAP={klondike:60000,freecell:60000,spider:15000},red=c=>suit(c)===1||suit(c)===2,LS='fuda-sol';
const SURE={k:'sure',l:'解ける配りだけ',b:1,d:true};
FD.sols={klondike:{name:'クロンダイク',opts:[{k:'dr',l:'めくる枚数',c:[[1,'1枚'],[3,'3枚']],d:1},SURE]},freecell:{name:'フリーセル',opts:[SURE]},spider:{name:'スパイダー',opts:[{k:'su',l:'マーク',c:[[1,'1種類'],[2,'2種類'],[4,'4種類']],d:1}]}};
function deal(k,o,seed){
  const R={rs:seed},d=FD.shuffle(R,k==='spider'?range(104,i=>{const s=[[0],[0,1],[0,1,2,3]][o.su===1?0:o.su===2?1:2],c=i%52;return s[(c/13|0)%s.length]*13+c%13+100*i}):range(52)),S={k,o,seed,mv:0,t0:0,f:range(4,()=>[]),w:[],st:[],cell:range(4,()=>null),done:[]};
  if(k==='klondike'){S.t=range(7,i=>range(i+1,j=>({c:d.pop(),u:j===i})));S.st=d}
  else if(k==='freecell'){S.t=range(8,()=>[]);d.forEach((c,i)=>S.t[i%8].push({c,u:true}))}
  else{S.t=range(10,i=>range(i<4?6:5,(j)=>({c:d.pop(),u:j===(i<4?5:4)})));S.st=d}
  return S}
const id=c=>c%100; // 札の種類
const top=a=>a[a.length-1];
function run(S,i,j){const a=S.t[i];for(let x=j;x<a.length-1;x++){const p=a[x].c,q=a[x+1].c;if(rank(p)!==rank(q)+1||(S.k==='spider'?suit(p)!==suit(q):red(p)===red(q)))return false}return a[j].u}
function fits(S,c,n,to,src){ // to: ['t',i] ['f',i] ['c',i]
  const[z,i]=to;
  if(z==='f')return n===1&&S.k!=='spider'&&suit(c)===i&&S.f[i].length===rank(c)-1;
  if(z==='c')return S.k==='freecell'&&n===1&&S.cell[i]==null;
  const a=S.t[i];if(src&&src[0]==='t'&&src[1]===i)return false;
  if(S.k==='freecell'){const fr=S.cell.filter(x=>x==null).length,em=S.t.filter((x,j)=>!x.length&&j!==i).length;if(n>(fr+1)*Math.pow(2,em))return false}
  if(!a.length)return S.k!=='klondike'||rank(c)===13;const q=top(a);if(!q.u||rank(q.c)!==rank(c)+1)return false;return S.k==='spider'||red(q.c)!==red(c)}
const getC=(S,src)=>src[0]==='w'?[top(S.w)]:src[0]==='c'?[S.cell[src[1]]]:src[0]==='f'?[top(S.f[src[1]])]:S.t[src[1]].slice(src[2]).map(x=>x.c);
const okSrc=(S,src)=>src[0]==='w'?S.w.length>0:src[0]==='c'?S.cell[src[1]]!=null:src[0]==='f'?S.f[src[1]].length>0:src[2]<S.t[src[1]].length&&run(S,src[1],src[2]);
function move(S,src,to){
  const cs=getC(S,src);if(src[0]==='w')S.w.pop();else if(src[0]==='c')S.cell[src[1]]=null;else if(src[0]==='f')S.f[src[1]].pop();else S.t[src[1]].splice(src[2]);
  if(to[0]==='f')S.f[to[1]].push(cs[0]);else if(to[0]==='c')S.cell[to[1]]=cs[0];else S.t[to[1]].push(...cs.map(c=>({c,u:true})));
  if(src[0]==='t'){const a=S.t[src[1]];if(a.length)top(a).u=true}
  if(S.k==='spider')S.t.forEach((a,i)=>{if(a.length>=13&&rank(top(a).c)===1&&rank(a[a.length-13].c)===13&&run(S,i,a.length-13)){S.done.push(a.splice(-13).map(x=>x.c));if(a.length)top(a).u=true}});
  S.mv++}
const won=S=>S.k==='spider'?S.done.length===8:S.f.every(f=>f.length===13);
function auto(S,src){const cs=getC(S,src),c=cs[0],n=cs.length;if(src[0]!=='f'&&fits(S,c,n,['f',suit(c)],src))return['f',suit(c)];
  const T=range(S.t.length).filter(i=>S.t[i].length&&fits(S,c,n,['t',i],src));if(S.k==='spider')T.sort((a,b)=>(suit(top(S.t[b]).c)===suit(c))-(suit(top(S.t[a]).c)===suit(c)));if(T.length)return['t',T[0]];
  const E=range(S.t.length).find(i=>!S.t[i].length&&fits(S,c,n,['t',i],src));if(E!==undefined&&!(src[0]==='t'&&src[2]===0))return['t',E];
  if(S.k==='freecell'&&n===1&&src[0]!=='c'){const i=S.cell.findIndex(x=>x==null);if(i>=0)return['c',i]}return null}
FD.solLogic={deal,fits,move,auto,won,okSrc,getC};

/* 解けるか調べる係（solver.js を Worker で動かす） */
let W=null,wid=0,wcb=null;
const ask=(m,cb)=>{try{if(!W){const s=document.getElementById('solver-js');W=new Worker(s.src);W.onmessage=e=>{if(e.data.id===wid&&wcb)wcb(e.data)};W.onerror=()=>{W=null}}m.id=++wid;wcb=cb;W.postMessage(m)}catch(e){W=null;cb(null)}};
const slim=S=>({k:S.k,o:S.o,t:S.t,f:S.f,cell:S.cell,w:S.w,st:S.st,done:S.done});
/* 新しい配り。「解ける配りだけ」なら、解けると確かめたものを選ぶ */
FD.solDeal=(k,o)=>new Promise(ok=>{const L=range(o.sure?60:1,()=>deal(k,o,(Math.random()*2**31)|0));if(!o.sure){ok(L[0]);return}const t=setTimeout(()=>ok(L[0]),4000);ask({t:'pick',L:L.map(slim),cap:12000,ms:3000},r=>{clearTimeout(t);ok(L[r&&r.i>=0?r.i:0])})});
class Sol{
  constructor(box,k,o,saved,cb){this.box=box;this.cb=cb;this.h=[];this.S=saved||deal(k,o,(Math.random()*2**31)|0);this.el={};this.box.innerHTML='';this.vis=new Set();this.st='';this.slots();this.draw(true);
    this.dn=e=>this.down(e);box.addEventListener('pointerdown',this.dn);this.rs=()=>{this.slots();this.draw(true)};addEventListener('resize',this.rs);this.tk=setInterval(()=>{if(!document.hidden&&!won(this.S)&&this.S.mv){this.S.t0++;this.cb.info(this)}},1000)}
  stop(){removeEventListener('resize',this.rs);this.box.removeEventListener('pointerdown',this.dn);clearInterval(this.tk);clearTimeout(this.ct);wid++;this.box.innerHTML=''}
  save(){try{const o=JSON.parse(localStorage.getItem(LS)||'{}');if(won(this.S))delete o[this.S.k];else o[this.S.k]=this.S;localStorage.setItem(LS,JSON.stringify(o))}catch(e){}}
  dims(){const n=this.S.t.length,W=Math.min(this.box.clientWidth,n*104),g=W<500?(n===10?2:4):10,cw=Math.min(94,(W-g*(n-1))/n),ch=cw*1.42,x0=(this.box.clientWidth-(cw*n+g*(n-1)))/2;return{n,g,cw,ch,x:i=>x0+i*(cw+g),y0:this.S.k==='spider'?0:ch+(W<500?10:18)}}
  pos(z){const D=this.dims(),[a,i]=z,k=this.S.k;if(a==='f')return[D.x(k==='klondike'?3+i:4+i),0];if(a==='c')return[D.x(i),0];if(a==='st')return k==='spider'?[D.x(D.n-1),this.box.clientHeight-D.ch-2]:[D.x(0),0];if(a==='w')return[D.x(1),0];return[D.x(i),D.y0]}
  slots(){this.box.querySelectorAll('.sl').forEach(x=>x.remove());const D=this.dims(),add=(z,t,cls)=>{const[x,y]=this.pos(z),e=document.createElement(z[0]==='st'?'button':'div');if(z[0]==='st'){e.type='button';e.setAttribute('aria-label','山札をめくる');e.onclick=()=>{if(!this.S.st.length)this.flip()}}e.className='sl '+(cls||'');e.style.cssText=`left:${x}px;top:${y}px;width:${D.cw}px;height:${D.ch}px`;e.textContent=t||'';this.box.prepend(e)};
    this.S.t.forEach((_,i)=>add(['t',i]));if(this.S.k!=='spider')range(4).forEach(i=>add(['f',i],FD.SU[i],i===1||i===2?'r':''));if(this.S.k==='freecell')range(4).forEach(i=>add(['c',i]));if(this.S.k==='klondike')add(['st'],'↻')}
  draw(now){const S=this.S,D=this.dims(),used={};const put=(c,x,y,u,z,src)=>{let e=this.el[c];if(!e){e=this.el[c]=document.createElement('button');e.type='button';e.className='c sc';e.innerHTML='<img draggable="false" alt="" decoding="sync">';this.box.appendChild(e);const[a,b]=this.pos(['st']);e.style.transform=`translate(${a}px,${b}px)`;e.style.transition='none';e.offsetWidth}
      const im=e.firstChild,sr=FD.img(u?'t'+id(c):'tb');if(im.src!==sr){im.src=sr;im.dataset.i=u?'t'+id(c):'tb';im.alt=u?FD.cname(id(c)):'裏の札'}e.style.width=D.cw+'px';e.style.transition=now?'none':'';e.style.transform=`translate(${x}px,${y}px)`;e.style.zIndex=z;e.src_=src;e.tabIndex=src&&u?0:-1;used[c]=1};
    let z=1;const[sx,sy]=this.pos(['st']);
    S.st.forEach((c,i)=>{const nd=S.k==='spider'?Math.floor(i/10)*Math.min(6,D.cw*.12):0;put(c,sx-nd,sy,false,z++,['st'])});
    const wv=S.o.dr===3?3:1;S.w.forEach((c,i)=>{const k=Math.max(0,i-(S.w.length-Math.min(wv,S.w.length))),[x,y]=this.pos(['w']);put(c,x+(i>=S.w.length-wv?k*D.cw*.3:0),y,true,z++,i===S.w.length-1?['w']:null)});
    S.f.forEach((f,i)=>f.forEach((c,j)=>{const[x,y]=this.pos(['f',i]);put(c,x,y,true,z++,j===f.length-1?['f',i]:null)}));S.cell.forEach((c,i)=>{if(c==null)return;const[x,y]=this.pos(['c',i]);put(c,x,y,true,z++,['c',i])});
    S.done.forEach((a,i)=>a.forEach(c=>put(c,D.x(0)+i*D.cw*.32,sy,true,z++,null)));
    const H=this.box.clientHeight-D.y0-(S.k==='spider'?D.ch+10:4);this.ys=S.t.map((a,i)=>{const nu=a.filter(x=>!x.u).length,up=a.length-nu;let d=D.cw*.16,u=D.cw*(D.cw<46?.56:.46);const need=nu*d+(up-1)*u+D.ch;if(need>H&&a.length>1){const q=Math.max(.25,(H-D.ch)/(need-D.ch));d*=q;u*=q}let y=D.y0;return a.map((x,j)=>{const r=y;put(x.c,D.x(i),y,x.u,z++,['t',i,j]);y+=x.u?u:d;return r})});
    Object.keys(this.el).forEach(c=>{if(!used[c]){this.el[c].remove();delete this.el[c]}});this.save();if(!now||!this.st)this.look();this.cb.info(this)}
  /* 局面が変わるたびに、まだ解けるかを裏で調べる。st：''調べ中 win解ける dead詰み ?わからない */
  look(){const S=this.S,f=this.fol;this.fol=0;
    /* 解き方どおりに進んだら、残りの手順をそのまま使う（毎回考えなおすと遠回りになる） */
    if(f&&this.st==='win'&&this.plan){if(f===1)this.plan.shift();if(this.plan.length){this.next=this.plan[0];this.vis.add(this.sig(S));return}}
    this.st='';this.next=null;this.plan=null;this.back=-1;clearTimeout(this.ct);wid++;this.vis.add(this.sig(S));if(won(S))return;
    this.ct=setTimeout(()=>ask({t:'check',S:slim(S),cap:CAP[S.k]},r=>{if(!r)return;this.st=r.r;this.plan=r.path;this.next=r.path&&r.path[0]||null;if(this.wantHint){this.wantHint=0;this.hint()}
      if(r.r==='dead'){this.cb.dead(this);if(this.h.length)ask({t:'back',H:this.h.slice().reverse(),cap:CAP[S.k]},q=>{if(q){this.back=q.k;this.cb.dead(this)}})}}),300)}
  sig(S){return JSON.stringify([S.t.map(a=>a.map(x=>x.c)),S.cell,S.f.map(x=>x.length),S.w.length,S.st.length])}
  /* n手前まで戻す */
  undoTo(n){let s;for(let i=0;i<=n;i++)s=this.h.pop();if(!s)return;const t=this.S.t0,m=this.S.mv;this.S=JSON.parse(s);this.S.t0=t;this.S.mv=m+1;this.draw()}
  push(){this.hm=null;this.box.querySelectorAll('.hintc').forEach(e=>e.classList.remove('hintc'));this.h.push(JSON.stringify(this.S));if(this.h.length>300)this.h.shift()}
  undo(){if(!this.h.length)return;this.fol=0;const t=this.S.t0,m=this.S.mv;this.S=JSON.parse(this.h.pop());this.S.t0=t;this.S.mv=m+1;this.draw()}
  flip(){const S=this.S;if(this.st==='win'&&this.next&&(S.k==='klondike'||this.next.to==='d'))this.fol=S.k==='klondike'?2:1;if(S.k==='spider'){if(!S.st.length)return;if(S.t.some(a=>!a.length)){this.cb.say('空いた列をうめてからめくれます');return}this.push();S.t.forEach(a=>a.push({c:S.st.pop(),u:true}));S.mv++;move(S,['t',0,S.t[0].length],['t',0]);S.mv--}
    else{if(!S.st.length&&!S.w.length)return;this.push();if(!S.st.length){S.st=S.w.reverse();S.w=[]}else for(let i=0;i<S.o.dr&&S.st.length;i++)S.w.push(S.st.pop());S.mv++}
    this.cb.snd('flip');this.draw()}
  go(src,to){const h=this.hm;if(h&&h.p&&h.s.join()===src.join()&&h.to.join()===to.join())this.fol=1;this.push();move(this.S,src,to);this.cb.snd('play');this.draw();if(won(this.S))setTimeout(()=>this.cb.win(this),500)}
  hint(){const S=this.S,L=[];
    if(!this.st){this.wantHint=1;this.cb.say('考えています…');return}
    if(this.st==='dead'){this.cb.dead(this);this.cb.say('もう完成できません');return}
    if(this.next){this.lead(this.next);return}
if(S.w.length)L.push(['w']);S.cell.forEach((c,i)=>c!=null&&L.push(['c',i]));S.t.forEach((a,i)=>{for(let j=0;j<a.length;j++)if(okSrc(S,['t',i,j])){L.push(['t',i,j]);if(j<a.length-1)L.push(['t',i,a.length-1]);break}});
    let b=null,bs=0;L.forEach(s=>{const to=auto(S,s);if(!to)return;const a=s[0]==='t'?S.t[s[1]]:null,j=s[2],c=getC(S,s)[0],d=to[0]==='t'?S.t[to[1]]:null;let v=to[0]==='f'?9:to[0]==='c'?.5:s[0]==='w'?5:s[0]==='c'?6:j>0&&!a[j-1].u?8:j===0&&d&&d.length?6:0;
      if(!v&&S.k==='spider'&&d&&d.length&&suit(top(d).c)===suit(c)&&(!j||suit(a[j-1].c)!==suit(c)))v=4;if(!v&&S.k==='freecell'&&d&&d.length&&j>0&&!run(S,s[1],j-1))v=3;if(v>bs){const Q=JSON.parse(JSON.stringify(S));move(Q,s,to);if(this.vis.has(this.sig(Q)))v=.1}if(v>bs){bs=v;b=[s,to]}});
    this.box.querySelectorAll('.hintc').forEach(e=>e.classList.remove('hintc'));
    if(!b){this.cb.say(S.k!=='freecell'&&(S.st.length||S.w.length&&S.k==='klondike')?'おすすめ：山札をめくる':'いい手が見つからない。戻すか、配りなおす');return}
    this.mark(b[0],b[1])}
  /* 解き方の1手を、いまの盤面の札に置きかえて見せる */
  lead(m){const S=this.S,L=[];if(m.to==='d'){this.cb.say('おすすめ：山札をめくる');return}
    if(m.back)range(4).forEach(i=>S.f[i].length&&L.push(['f',i]));else if(m.i!==undefined)L.push(['t',m.i,m.j]);else{if(S.w.length)L.push(['w']);S.cell.forEach((c,i)=>c!=null&&L.push(['c',i]));S.t.forEach((a,i)=>a.forEach((x,j)=>{if(x.u)L.push(['t',i,j])}))}
    const s=L.find(x=>okSrc(S,x)&&getC(S,x)[0]%100===m.c);if(!s){this.cb.say('おすすめ：山札をめくる');return}
    const c=getC(S,s),T=m.to==='f'?[['f',suit(m.c)]]:m.to==='c'?range(4,i=>['c',i]):m.i2!==undefined?[['t',m.i2]]:range(S.t.length,i=>['t',i]).filter(z=>{const a=S.t[z[1]];return m.to==='e'?!a.length:a.length&&top(a).c%100===m.to});const to=T.find(z=>fits(S,c[0],c.length,z,s));if(to)this.mark(s,to);else this.cb.say('おすすめ：山札をめくる')}
  mark(s,to){const S=this.S,cs=getC(S,s);this.box.querySelectorAll('.hintc').forEach(e=>e.classList.remove('hintc'));this.hm={s,to,p:this.st==='win'&&!!this.next};cs.forEach(c=>this.el[c].classList.add('hintc'));const d=to[0]==='t'&&S.t[to[1]].length?FD.cname(id(top(S.t[to[1]]).c))+'の上へ':to[0]==='t'?'空いた列へ':to[0]==='f'?'右上に積む':'左上に仮置き';this.cb.say(`おすすめ：${FD.cname(id(cs[0]))}を${d}`)}
  canFin(){const S=this.S;if(S.k==='spider'||won(S))return false;return S.t.every(a=>a.every((x,j)=>x.u&&(!j||rank(a[j-1].c)>=rank(x.c))))&&(S.k==='freecell'||(!S.st.length&&S.w.length<=1))}
  finish(){const st=()=>{const S=this.S;const L=[...S.t.map((a,i)=>a.length?['t',i,a.length-1]:null),...(S.w.length?[['w']]:[]),...S.cell.map((c,i)=>c==null?null:['c',i])].filter(Boolean),s=L.find(x=>{const c=getC(S,x)[0];return fits(S,c,1,['f',suit(c)],x)});if(!s)return;this.go(s,['f',suit(getC(S,s)[0])]);setTimeout(st,70)};st()}
  down(e){const el=e.target.closest('.sc');if(!el||e.button||this.dg)return;let src=el.src_;if(!src)return;if(this.hm&&el.classList.contains('hintc'))src=this.hm.s;if(src[0]==='st'){this.flip();return}
    if(!okSrc(this.S,src))return;e.preventDefault();const cs=getC(this.S,src),els=cs.map(c=>this.el[c]),D=this.dims(),base=els.map(x=>new DOMMatrix(getComputedStyle(x).transform)),sx=e.clientX,sy=e.clientY;let mv=false;this.dg=1;
    const mm=v=>{if(v.pointerId!==e.pointerId)return;const dx=v.clientX-sx,dy=v.clientY-sy;if(!mv&&Math.hypot(dx,dy)<7)return;mv=true;els.forEach((x,i)=>{x.style.transition='none';x.style.zIndex=900+i;x.style.transform=`translate(${base[i].e+dx}px,${base[i].f+dy}px)`})};
    const up=v=>{if(v.pointerId!==e.pointerId)return;removeEventListener('pointermove',mm);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);this.dg=0;
      if(!mv||v.type==='pointercancel'){if(v.type==='pointercancel'){this.draw();return}const t=this.hm&&this.hm.s===src?this.hm.to:auto(this.S,src);if(t)this.go(src,t);else{el.animate([{translate:'0'},{translate:'-5px'},{translate:'5px'},{translate:'0'}],180)}return}
      const cx=base[0].e+v.clientX-sx+D.cw/2,cy=base[0].f+v.clientY-sy+D.ch*.3;let b=null,bd=1e9;const tr=(z,x,y,h)=>{const d=Math.abs(cx-x-D.cw/2)+(cy<y-D.ch*.4?999:cy>y+h?(cy-y-h)*.4:0);if(d<D.cw*1.05&&d<bd&&fits(this.S,cs[0],cs.length,z,src)){bd=d;b=z}};
      this.S.t.forEach((a,i)=>tr(['t',i],D.x(i),D.y0,(a.length?this.ys[i][a.length-1]-D.y0:0)+D.ch));if(this.S.k!=='spider'&&cy<D.y0){const s=suit(cs[0]),[x,y]=this.pos(['f',s]);if(cs.length===1&&fits(this.S,cs[0],1,['f',s],src)&&cx>this.pos(['f',0])[0]-10){b=['f',s];bd=0}}
      if(this.S.k==='freecell'&&cy<D.y0&&!b)range(4).forEach(i=>tr(['c',i],...this.pos(['c',i]),D.ch));
      if(b)this.go(src,b);else this.draw()};
    addEventListener('pointermove',mm);addEventListener('pointerup',up);addEventListener('pointercancel',up)}
}
FD.Sol=Sol;FD.solSaved=()=>{try{return JSON.parse(localStorage.getItem(LS)||'{}')}catch(e){return{}}};
})();
