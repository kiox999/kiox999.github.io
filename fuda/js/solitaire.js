/* ひとり遊び：クロンダイク・フリーセル・スパイダー */
(function(){
'use strict';
const FD=globalThis.FD,{suit,rank,range}=FD,CAP={klondike:60000,freecell:60000,spider:15000,pyramid:150000,tripeaks:150000,golfs:150000},red=c=>suit(c)===1||suit(c)===2,LS='fuda-sol';
const TL=d=>({k:'tl',l:'制限時間',c:[[0,'なし'],[5,'5分'],[10,'10分'],[15,'15分'],[20,'20分']],d});
const SURE={k:'sure',l:'解ける配りだけ',b:1,d:true};
FD.sols={klondike:{name:'クロンダイク',opts:[{k:'dr',l:'めくる枚数',c:[[1,'1枚'],[3,'3枚']],d:1},TL(10),SURE]},freecell:{name:'フリーセル',opts:[TL(15),SURE]},spider:{name:'スパイダー',opts:[{k:'su',l:'マーク',c:[[1,'1種類'],[2,'2種類'],[4,'4種類']],d:1},TL(20)]},
  pyramid:{name:'ピラミッド',opts:[{k:'ps',l:'山札',c:[[2,'2周'],[3,'3周']],d:3},{k:'en',l:'エンドレス（クリアしたら次の面へ）',b:1,d:false},TL(5),SURE]},tripeaks:{name:'トライピークス',opts:[{k:'en',l:'エンドレス（クリアしたら次の面へ）',b:1,d:false},TL(5),SURE]},golfs:{name:'ひとりゴルフ',opts:[TL(5),{k:'wr',l:'KとAもつなげる',b:1,d:false},SURE]}};
function deal(k,o,seed){if(FD.solX&&FD.solX[k])return FD.solX[k](o,seed);
  const R={rs:seed},d=FD.shuffle(R,k==='spider'?range(104,i=>{const s=[[0],[0,1],[0,1,2,3]][o.su===1?0:o.su===2?1:2],c=i%52;return s[(c/13|0)%s.length]*13+c%13+100*i}):range(52)),S={k,o,seed,mv:0,t0:0,f:range(4,()=>[]),w:[],st:[],cell:range(4,()=>null),done:[]};
  if(k==='pyramid'||k==='tripeaks'||k==='golfs'){S.pyr=d.splice(0,k==='golfs'?35:28);S.st=d;S.lap=0;S.t=[];if(k!=='pyramid')S.w=[S.st.pop()];return S}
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
FD.solLogic={deal,fits,move,auto,won,okSrc,getC};FD.solU={SURE,TL,get face(){return face},get still(){return still}};

/* 解けるか調べる係（solver.js を Worker で動かす） */
let W=null,wid=0,wcb=null;
const ask=(m,cb)=>{try{if(!W){const s=document.getElementById('solver-js');W=new Worker(s.src);W.onmessage=e=>{if(e.data.id===wid&&wcb)wcb(e.data)};W.onerror=()=>{W=null}}m.id=++wid;wcb=cb;W.postMessage(m)}catch(e){W=null;cb(null)}};
const slim=S=>S.pyr?S:({k:S.k,o:S.o,t:S.t,f:S.f,cell:S.cell,w:S.w,st:S.st,done:S.done});
/* 新しい配り。「解ける配りだけ」なら、解けると確かめたものを選ぶ */
FD.solDeal=(k,o)=>new Promise(ok=>{const L=range(o.sure?60:1,()=>deal(k,o,(Math.random()*2**31)|0));if(!o.sure){ok(L[0]);return}const t=setTimeout(()=>{L[0].un=1;ok(L[0])},4000);ask({t:'pick',L:L.map(slim),cap:12000,ms:3000},r=>{clearTimeout(t);if(!(r&&r.i>=0))L[0].un=1;ok(L[r&&r.i>=0?r.i:0])})});
/* 裏から表へ、札を返す */
const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const face=(e,k,alt,now)=>{const im=e.firstChild,o=im.dataset.i;if(o===k){if(im.src!==FD.img(k)&&!e.fl)im.src=FD.img(k);return}im.dataset.i=k;im.alt=alt;if(now||!o||still()||o[1]!=='b'&&k[1]!=='b'){im.src=FD.img(k);return}
  e.fl=1;im.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:110,easing:'ease-in'}).onfinish=()=>{e.fl=0;im.src=FD.img(im.dataset.i);im.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:130,easing:'ease-out'})}};
class Sol{
  /* 新しい配り：山札から1枚ずつ飛ばす。触ったら、その場で配り終える */
  dealAnim(){if(still()||this.S.les||this.S.mv)return;const D=this.dims(),L=this.dealOrder(),[sx,sy]=this.S.k==='freecell'?[this.box.clientWidth/2-D.cw/2,this.box.clientHeight-D.ch]:this.pos(['st']),gap=Math.min(38,1150/L.length),A=[],T=[],late=['klondike','spider','tripeaks','golfs'].includes(this.S.k);
    L.forEach((c,i)=>{const e=this.el[c],im=e.firstChild,k=im.dataset.i;
      A.push(e.animate([{transform:`translate(${sx}px,${sy}px)`},{transform:e.style.transform}],{duration:300,delay:120+i*gap,fill:'backwards',easing:'cubic-bezier(.2,.7,.3,1)'}));
      if(k[1]!=='b'){im.src=FD.img('tb');e.fl=1;const show=()=>{e.fl=0;im.src=FD.img(im.dataset.i)};T.push([show,setTimeout(()=>{im.animate([{transform:'scaleX(1)'},{transform:'scaleX(0)'}],{duration:90}).onfinish=()=>{show();im.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:110})}},late?380+L.length*gap:240+i*gap)])}
      if(i%3===0)T.push([()=>{},setTimeout(()=>this.cb.snd('deal'),140+i*gap)])});
    this.skip=()=>{this.skip=null;A.forEach(a=>a.finish());T.forEach(([f,t])=>{clearTimeout(t);f()})};this.skt=setTimeout(()=>{this.skip=null},620+L.length*gap)}
  dealOrder(){const o=[];for(let j=0;j<14;j++)this.S.t.forEach(a=>{if(a[j])o.push(a[j].c)});return o}
  /* 完成：積んだ札が、上から順に跳ねながら落ちていく。触ると終わる */
  party(done){if(still()||this.S.les){done();return}const D=this.dims(),W=this.box.clientWidth,H=this.box.clientHeight,q=Math.min(2,devicePixelRatio||1),cv=document.createElement('canvas');cv.width=W*q;cv.height=H*q;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:2000;touch-action:none';this.box.appendChild(cv);const g=cv.getContext('2d');g.scale(q,q);
    const src=this.partySrc(),cw=D.cw,ch=D.ch,n=src.length,im=src.map(([c])=>{const i=new Image();i.src=FD.img('t'+c%100);return i}),B=[];let k=0,t0=0,end=false,lt=0;const r=Math.random,step=Math.min(75,3600/n),sc=Math.max(.7,W/700);
    /* 見せ方は4通り。毎回ちがうものを出す：0 跳ねて落ちる 1 花火のように散る 2 うずを巻いて広がる 3 ひらひら舞い上がる */
    const ty=FD.partyN=FD.partyT!=null?FD.partyT:((FD.partyN==null?r()*4|0:FD.partyN+1+(r()*3|0))%4),cx=W/2-cw/2,cy=H/2-ch/2;
    const fin=()=>{if(end)return;end=true;cv.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'}).onfinish=()=>cv.remove();done()};cv.addEventListener('pointerdown',e=>{e.stopPropagation();fin()});
    const put=b=>{if(!(b.i.complete&&b.i.naturalWidth))return;if(b.ro){g.save();g.translate(b.x+cw/2,b.y+ch/2);g.rotate(b.ro);g.drawImage(b.i,-cw/2,-ch/2,cw,ch);g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=.6;g.strokeRect(-cw/2,-ch/2,cw,ch);g.restore()}else{g.drawImage(b.i,b.x,b.y,cw,ch);g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=.6;g.strokeRect(b.x,b.y,cw,ch)}};
    const f=t=>{if(end)return;if(!cv.isConnected){end=true;return}if(!t0)t0=lt=t;const dt=Math.min(32,t-lt)/16.7;lt=t;
      while(k<n&&t-t0>k*step){const[c,x,y]=src[k],a=r()*6.2832,b={i:im[k],x,y,ro:0};
        if(ty===0){b.vx=(r()<.5?-1:1)*(1.6+r()*4.2)*sc;b.vy=y>H*.35?-Math.sqrt(.84*(y-H*.04)*(.45+r()*.55)):-r()*5-1}
        else if(ty===1){const sp=(4+r()*8)*sc;b.vx=Math.cos(a)*sp;b.vy=Math.sin(a)*sp-7;b.vr=(r()-.5)*.5}
        else if(ty===2){b.an=Math.atan2(y-cy,x-cx);b.rd=Math.hypot(x-cx,y-cy);b.w=(.05+r()*.03)*(k%2?1:-1)}
        else{b.vx=(r()-.5)*2.4*sc;b.vy=-(2.2+r()*3.6);b.ph=a;b.vr=(r()-.5)*.1}
        B.push(b);const e=this.el[c];if(e)e.style.visibility='hidden';if(k%4===0)this.cb.snd('deal');k++}
      if(ty)g.clearRect(0,0,W,H);let live=0;B.forEach(b=>{
        if(ty===0){if(b.x<-cw||b.x>W)return;live++;for(let s=0;s<2;s++){b.x+=b.vx*dt/2;b.vy+=.42*dt/2;b.y+=b.vy*dt/2;if(b.y>H-ch){b.y=H-ch;b.vy*=-.78;if(Math.abs(b.vy)<2)b.vy=-4}put(b)}return}
        if(ty===1){if(b.y>H+ch||b.x<-cw*2||b.x>W+cw)return;b.x+=b.vx*dt;b.vy+=.34*dt;b.y+=b.vy*dt;b.ro+=b.vr*dt}
        else if(ty===2){if(b.rd>Math.hypot(W,H)*.62+ch)return;b.an+=b.w*dt;b.rd+=(1.6+b.rd*.014)*dt;b.x=cx+Math.cos(b.an)*b.rd;b.y=cy+Math.sin(b.an)*b.rd;b.ro=b.an+1.5708}
        else{if(b.y<-ch*1.4)return;b.ph+=.07*dt;b.x+=(b.vx+Math.sin(b.ph)*2.2)*dt;b.vy-=.03*dt;b.y+=b.vy*dt;b.ro=Math.sin(b.ph)*.5}
        live++;put(b)});
      if(k>=n&&!live||t-t0>(ty?9000:7500)){fin();return}requestAnimationFrame(f)};requestAnimationFrame(f)}
  partySrc(){const o=[];if(this.S.k==='spider'){for(let j=12;j>=0;j--)this.S.done.forEach(a=>{const c=a[j],m=this.el[c]?new DOMMatrix(this.el[c].style.transform):{e:0,f:0};o.push([c,m.e,m.f])});return o}
    for(let j=12;j>=0;j--)for(let i=0;i<4;i++)if(this.S.f[i][j]!=null){const[x,y]=this.pos(['f',i]);o.push([this.S.f[i][j],x,y])}return o}
  constructor(box,k,o,saved,cb){this.box=box;this.cb=cb;this.h=[];this.S=saved||deal(k,o,(Math.random()*2**31)|0);this.el={};this.box.innerHTML='';this.vis=new Set();this.st='';this.slots();this.draw(true);
    this.dn=e=>this.down(e);box.addEventListener('pointerdown',this.dn);this.rs=()=>{this.slots();this.draw(true)};addEventListener('resize',this.rs);/* 詰みの案内などで盤の大きさが変わったときも、並べなおす */let sz='';this.ro=new ResizeObserver(()=>{const k=box.clientWidth+'x'+box.clientHeight;if(sz&&k!==sz)this.rs();sz=k});this.ro.observe(box);this.tk=setInterval(()=>{const S=this.S;if(document.hidden||this.over||this.S.les||!S.mv||(this.won?this.won():won(S))||this.cb.hold&&this.cb.hold())return;S.t0++;this.cb.info(this);if(S.o.tl&&S.t0>=S.o.tl*60){this.over=1;this.cb.late(this)}},1000)}
  stop(){this.gone=1;removeEventListener('resize',this.rs);this.ro.disconnect();this.box.removeEventListener('pointerdown',this.dn);clearInterval(this.tk);clearTimeout(this.ct);if(this.skip)this.skip();clearTimeout(this.skt);wid++;this.box.innerHTML=''}
  save(){if(this.S.les)return;try{const o=JSON.parse(localStorage.getItem(LS)||'{}');if(this.won?this.won():won(this.S))delete o[this.S.k];else o[this.S.k]=this.S;localStorage.setItem(LS,JSON.stringify(o))}catch(e){}}
  dims(){const n=this.S.t.length,B=FD.env.big||1,W=Math.min(this.box.clientWidth,n*122*B),g=W<500?(n===10?2:4):10*B,cw=Math.min(94*B,this.box.clientHeight/(n===10?4.6:5.2),(W-g*(n-1))/n),ch=cw*1.42,x0=(this.box.clientWidth-(cw*n+g*(n-1)))/2;return{n,g,cw,ch,x:i=>x0+i*(cw+g),y0:this.S.k==='spider'?0:ch+(W<500?10:18)}}
  pos(z){const D=this.dims(),[a,i]=z,k=this.S.k;if(a==='f')return[D.x(k==='klondike'?3+i:4+i),0];if(a==='c')return[D.x(i),0];if(a==='st')return k==='spider'?[D.x(D.n-1),this.box.clientHeight-D.ch-2]:[D.x(0),0];if(a==='w')return[D.x(1),0];return[D.x(i),D.y0]}
  slots(){this.box.querySelectorAll('.sl').forEach(x=>x.remove());const D=this.dims(),add=(z,t,cls)=>{const[x,y]=this.pos(z),e=document.createElement(z[0]==='st'?'button':'div');if(z[0]==='st'){e.type='button';e.setAttribute('aria-label','山札をめくる');e.onclick=()=>{if(!this.S.st.length)this.flip()}}e.className='sl '+(cls||'');e.style.cssText=`left:${x}px;top:${y}px;width:${D.cw}px;height:${D.ch}px`;e.textContent=t||'';this.box.prepend(e)};
    this.S.t.forEach((_,i)=>add(['t',i]));if(this.S.k!=='spider')range(4).forEach(i=>add(['f',i],FD.SU[i],i===1||i===2?'r':''));if(this.S.k==='freecell')range(4).forEach(i=>add(['c',i]));if(this.S.k==='klondike')add(['st'],'↻')}
  draw(now){const S=this.S,D=this.dims(),used={};const put=(c,x,y,u,z,src,dl)=>{let e=this.el[c];if(!e){e=this.el[c]=document.createElement('button');e.type='button';e.className='c sc';e.innerHTML='<img draggable="false" alt="" decoding="sync">';this.box.appendChild(e);const[a,b]=this.pos(['st']);e.style.transform=`translate(${a}px,${b}px)`;e.style.transition='none';e.offsetWidth}
      face(e,u?'t'+id(c):'tb',u?FD.cname(id(c)):'裏の札',now);e.style.width=D.cw+'px';e.style.transition=now?'none':'';e.style.transitionDelay=dl?dl+'ms':'';e.style.transform=`translate(${x}px,${y}px)`;e.style.zIndex=z;e.src_=src;e.tabIndex=src&&u?0:-1;used[c]=1};
    let z=1;const[sx,sy]=this.pos(['st']);
    S.st.forEach((c,i)=>{const nd=S.k==='spider'?Math.floor(i/10)*Math.min(6,D.cw*.12):0;put(c,sx-nd,sy,false,z++,['st'])});
    const wv=S.o.dr===3?3:1;S.w.forEach((c,i)=>{const k=Math.max(0,i-(S.w.length-Math.min(wv,S.w.length))),[x,y]=this.pos(['w']);put(c,x+(i>=S.w.length-wv?k*D.cw*.3:0),y,true,z++,i===S.w.length-1?['w']:null)});
    S.f.forEach((f,i)=>f.forEach((c,j)=>{const[x,y]=this.pos(['f',i]);put(c,x,y,true,z++,j===f.length-1?['f',i]:null)}));S.cell.forEach((c,i)=>{if(c==null)return;const[x,y]=this.pos(['c',i]);put(c,x,y,true,z++,['c',i])});
    this.ds=this.ds||new Set(now?S.done.flat():[]);S.done.forEach((a,i)=>a.forEach((c,j)=>{const nw=!now&&!this.ds.has(c);this.ds.add(c);put(c,D.x(0)+i*D.cw*.32,sy,true,z++,null,nw?120+j*45:0)}));
    const H=this.box.clientHeight-D.y0-(S.k==='spider'?D.ch+10:4);this.ys=S.t.map((a,i)=>{const nu=a.filter(x=>!x.u).length,up=a.length-nu;let d=D.cw*.16,u=D.cw*(D.cw<46?.56:.46);const need=nu*d+(up-1)*u+D.ch;if(need>H&&a.length>1){const q=Math.max(.25,(H-D.ch)/(need-D.ch));d*=q;u*=q}let y=D.y0;return a.map((x,j)=>{const r=y;put(x.c,D.x(i),y,x.u,z++,['t',i,j]);y+=x.u?u:d;return r})});
    Object.keys(this.el).forEach(c=>{if(!used[c]){this.el[c].remove();delete this.el[c]}});this.save();if(!now||!this.st)this.look();this.cb.info(this)}
  /* 局面が変わるたびに、まだ解けるかを裏で調べる。st：''調べ中 win解ける dead詰み ?わからない */
  look(){if(this.S.les){this.st='?';return}const S=this.S,f=this.fol;this.fol=0;
    /* 解き方どおりに進んだら、残りの手順をそのまま使う（毎回考えなおすと遠回りになる） */
    if(f&&this.onp()){if(f===1)this.plan.shift();if(this.plan.length){this.next=this.plan[0];this.vis.add(this.sig(S));return}}
    this.st='';this.next=null;this.plan=null;this.back=-1;clearTimeout(this.ct);wid++;{const g=this.sig(S);this.loop=this.vis.has(g)?(this.loop||0)+1:0;this.vis.add(g)}if(won(S))return;
    this.ct=setTimeout(()=>ask({t:'check',S:slim(S),cap:CAP[S.k]},r=>{if(!r)return;this.st=r.r;this.fw=r.fw;this.plan=r.path;this.next=r.path&&r.path[0]||null;if(this.wantHint){this.wantHint=0;this.hint()}
      if(r.r==='dead'&&this.told()){this.cb.dead(this);if(this.h.length)ask({t:'back',H:this.h.slice().reverse(),cap:CAP[S.k]},q=>{if(q){this.back=q.k;this.cb.dead(this)}})}}),300)}
  /* 詰みを言うのは、前に進む手がなくなったときか、同じ形を行ったり来たりしはじめたときだけ。先を読んで言うと、答えがわかってしまう */
  told(){return this.fw===0||(this.loop||0)>=3}
  sig(S){return JSON.stringify([S.t.map(a=>a.map(x=>x.c)),S.cell,S.f.map(x=>x.length),S.w.length,S.st.length])}
  /* n手前まで戻す */
  undoTo(n){let s;for(let i=0;i<=n;i++)s=this.h.pop();if(!s)return;const t=this.S.t0,m=this.S.mv,sn=this.S.seen;this.S=JSON.parse(s);this.S.t0=t;this.S.mv=m+1;if(sn)this.S.seen=sn;this.draw()}
  push(){this.hm=null;this.hb=null;this.box.querySelectorAll('.hintc').forEach(e=>e.classList.remove('hintc'));this.h.push(JSON.stringify(this.S));if(this.h.length>300)this.h.shift()}
  undo(){if(!this.h.length)return;this.fol=0;this.hm=null;this.hb=null;this.box.querySelectorAll('.hintc').forEach(e=>e.classList.remove('hintc'));const t=this.S.t0,m=this.S.mv,sn=this.S.seen;this.S=JSON.parse(this.h.pop());this.S.t0=t;this.S.mv=m+1;if(sn)this.S.seen=sn;this.draw()}
  flip(){const S=this.S;if(this.onp()&&this.next&&(S.k==='klondike'||this.next.to==='d'))this.fol=S.k==='klondike'?2:1;if(S.k==='spider'){if(!S.st.length)return;if(S.t.some(a=>!a.length)){this.cb.say('空いた列をうめてからめくれます');return}this.push();S.t.forEach(a=>a.push({c:S.st.pop(),u:true}));S.mv++;move(S,['t',0,S.t[0].length],['t',0]);S.mv--}
    else{if(!S.st.length&&!S.w.length)return;this.push();if(!S.st.length){S.st=S.w.reverse();S.w=[]}else{for(let i=0;i<S.o.dr&&S.st.length;i++)S.w.push(S.st.pop());if(!S.st.length)S.seen=1}S.mv++}
    this.cb.snd('flip');this.draw()}
  go(src,to){const h=this.hm;if(h&&h.p&&h.s.join()===src.join()&&h.to.join()===to.join())this.fol=1;this.push();move(this.S,src,to);this.cb.snd('play');this.draw();if(won(this.S))setTimeout(()=>this.cb.win(this),500)}
  hint(){const S=this.S,L=[];
    if(!this.st){this.wantHint=1;this.cb.say('考えています…');return}
    if(this.st==='dead'&&!this.told()){this.cb.say('ここからは完成できません。戻すか、配りなおす');return}
    if(this.st==='dead'){this.cb.dead(this);this.cb.say('ここからは完成できません');return}
    if(this.next){this.lead(this.next);return}
if(S.w.length)L.push(['w']);S.cell.forEach((c,i)=>c!=null&&L.push(['c',i]));S.t.forEach((a,i)=>{for(let j=0;j<a.length;j++)if(okSrc(S,['t',i,j])){L.push(['t',i,j]);if(j<a.length-1)L.push(['t',i,a.length-1]);break}});
    let b=null,bs=0;L.forEach(s=>{const to=auto(S,s);if(!to)return;const a=s[0]==='t'?S.t[s[1]]:null,j=s[2],c=getC(S,s)[0],d=to[0]==='t'?S.t[to[1]]:null;let v=to[0]==='f'?9:to[0]==='c'?.5:s[0]==='w'?5:s[0]==='c'?6:j>0&&!a[j-1].u?8:j===0&&d&&d.length?6:0;
      if(!v&&S.k==='spider'&&d&&d.length&&suit(top(d).c)===suit(c)&&(!j||suit(a[j-1].c)!==suit(c)))v=4;if(!v&&S.k==='freecell'&&d&&d.length&&j>0&&!run(S,s[1],j-1))v=3;if(v>bs){const Q=JSON.parse(JSON.stringify(S));move(Q,s,to);if(this.vis.has(this.sig(Q)))v=.1}if(v>bs){bs=v;b=[s,to]}});
    this.box.querySelectorAll('.hintc').forEach(e=>e.classList.remove('hintc'));
    if(!b){const em=S.k==='spider'&&S.st.length?S.t.findIndex(a=>!a.length):-1;
      /* スパイダーは、空いた列をうめないとめくれない */
      if(em>=0){const c=[];S.t.forEach((a,i)=>{for(let j=0;j<a.length;j++)if(okSrc(S,['t',i,j])){if(j||a.length>1)c.push([a.length-j-(j?0:20),['t',i,j||a.length-1]]);break}});if(c.length){c.sort((x,y)=>y[0]-x[0]);this.mark(c[0][1],['t',em]);return}}
      if(S.k!=='freecell'&&(S.st.length||S.w.length&&S.k==='klondike'))this.sayF();else this.cb.say('いい手がありません。戻すか、配りなおす');return}
    this.mark(b[0],b[1])}
  /* 解き方の1手を、いまの盤面の札に置きかえて見せる */
  lead(m){const S=this.S,L=[];if(m.to==='d'){this.sayF();return}
    if(m.back)range(4).forEach(i=>S.f[i].length&&L.push(['f',i]));else if(m.i!==undefined)L.push(['t',m.i,m.j]);else{if(S.w.length)L.push(['w']);S.cell.forEach((c,i)=>c!=null&&L.push(['c',i]));S.t.forEach((a,i)=>a.forEach((x,j)=>{if(x.u)L.push(['t',i,j])}))}
    const s=L.find(x=>okSrc(S,x)&&getC(S,x)[0]%100===m.c);if(!s){this.sayF();return}
    const c=getC(S,s),T=m.to==='f'?[['f',suit(m.c)]]:m.to==='c'?range(4,i=>['c',i]):m.i2!==undefined?[['t',m.i2]]:range(S.t.length,i=>['t',i]).filter(z=>{const a=S.t[z[1]];return m.to==='e'?!a.length:a.length&&top(a).c%100===m.to});const to=T.find(z=>fits(S,c[0],c.length,z,s));if(to)this.mark(s,to);else this.sayF()}
  mark(s,to){const S=this.S,cs=getC(S,s);this.box.querySelectorAll('.hintc').forEach(e=>e.classList.remove('hintc'));this.hm={s,to,p:this.onp()&&!!this.next};cs.forEach(c=>this.el[c].classList.add('hintc'));const d=to[0]==='t'&&S.t[to[1]].length?FD.cname(id(top(S.t[to[1]]).c))+'の上へ':to[0]==='t'?'空いた列へ':to[0]==='f'?'右上に積む':'左上に仮置き';this.cb.say(`おすすめ：${FD.cname(id(cs[0]))}を${d}`)}
  onp(){return !!this.plan&&(this.st==='win'||this.st==='?')}
  /* 山札を光らせる */
  stk(){this.hm=null;const S=this.S,c=S.st[S.st.length-1],e=c!=null?this.el[c]:this.box.querySelector('button.sl');if(e)e.classList.add('hintc')}
  sayF(){this.box.querySelectorAll('.hintc').forEach(e=>e.classList.remove('hintc'));this.stk();this.cb.say(!this.S.st.length?'おすすめ：山札をもう一度めくる':'おすすめ：山札をめくる')}
  canFin(){const S=this.S;if(S.k==='spider'||won(S))return false;return S.t.every(a=>a.every((x,j)=>x.u&&(!j||rank(a[j-1].c)>=rank(x.c))))&&(S.k==='freecell'||(!S.st.length&&S.w.length<=1))}
  finish(){const st=()=>{const S=this.S;const L=[...S.t.map((a,i)=>a.length?['t',i,a.length-1]:null),...(S.w.length?[['w']]:[]),...S.cell.map((c,i)=>c==null?null:['c',i])].filter(Boolean),s=L.find(x=>{const c=getC(S,x)[0];return fits(S,c,1,['f',suit(c)],x)});if(!s)return;this.go(s,['f',suit(getC(S,s)[0])]);setTimeout(st,70)};st()}
  down(e){if(this.skip){this.skip();return}const el=e.target.closest('.sc');if(!el||e.button||this.dg)return;let src=el.src_;if(!src)return;if(this.hm&&el.classList.contains('hintc'))src=this.hm.s;if(src[0]==='st'){this.flip();return}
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

/* ---- 積んである28枚を取っていく2つ：ピラミッド（足して13）・トライピークス（1つ違い） ---- */
class Sol2 extends Sol{
  get py(){return this.S.k==='pyramid'}
  get gf(){return this.S.k==='golfs'}
  near(x){const d=Math.abs(this.val(x)-this.val('w'));return d===1||d===12&&(!this.gf||!!this.S.o.wr)}
  kid(i){return globalThis.PYR_KID[this.S.k][i]}
  free(i){return this.S.pyr[i]!=null&&this.kid(i).every(j=>this.S.pyr[j]==null)}
  dims(){const n=this.py||this.gf?7:10,W=this.box.clientWidth,H=this.box.clientHeight,r=this.py?7:this.gf?5:4,ov=this.py?.42:this.gf?.36:.5,big=FD.env.big||1;let cw=Math.min(112*big,W/(n+(n-1)*.08),H/(1.42*(1+(r-1)*ov+1.16)));const g=cw*.08,ch=cw*1.42,x0=(W-(cw*n+g*(n-1)))/2;return{n,g,cw,ch,ov,r,x0,y0:Math.max(0,(H-ch*(1+(r-1)*ov+1.16))/4)}}
  at(i){if(this.gf){const D=this.dims();return[D.x0+(i/5|0)*(D.cw+D.g),D.y0+i%5*D.ch*D.ov]}const D=this.dims(),u=this.u||(this.u={});const col=x=>{const k=this.kid(x);if(!k.length)return x-(this.py?21:18);return(col(k[0])+col(k[1]))/2},row=this.py?(()=>{let r=0;while((r+1)*(r+2)/2<=i)r++;return r})():i<3?0:i<9?1:i<18?2:3;return[D.x0+col(i)*(D.cw+D.g),D.y0+row*D.ch*D.ov]}
  pos(z){const D=this.dims(),y=D.y0+D.ch*(1+(D.r-1)*D.ov)+D.ch*.14,m=this.box.clientWidth/2;return z[0]==='st'?[m-D.cw*1.12,y]:[m+D.cw*.12,y]}
  slots(){this.box.querySelectorAll('.sl').forEach(x=>x.remove());const D=this.dims();[['st'],['w']].forEach(z=>{const[x,y]=this.pos(z),e=document.createElement(z[0]==='st'?'button':'div');e.className='sl';if(z[0]==='st'){e.type='button';e.setAttribute('aria-label','山札をめくる');e.onclick=()=>{if(!this.S.st.length)this.flip()};e.textContent=this.py?'↻':''}e.style.cssText=`left:${x}px;top:${y}px;width:${D.cw}px;height:${D.ch}px`;this.box.prepend(e)})}
  draw(now){const S=this.S,D=this.dims(),used={},sel=this.sel;let z=1;
    const put=(c,x,y,u,src,dim)=>{let e=this.el[c];if(!e){e=this.el[c]=document.createElement('button');e.type='button';e.className='c sc';e.innerHTML='<img draggable="false" alt="" decoding="sync">';this.box.appendChild(e);const[a,b]=this.pos(['st']);e.style.transform=`translate(${a}px,${b}px)`;e.style.transition='none';e.offsetWidth}
      const k=u?'t'+c:'tb';face(e,k,u?FD.cname(c):'裏の札',now);e.style.width=D.cw+'px';e.style.transition=now?'none':'';e.style.transform=`translate(${x}px,${y}px)`;e.style.zIndex=z++;e.src_=src;e.tabIndex=src?0:-1;e.classList.toggle('dimc',!!dim);e.classList.toggle('pick',src!=null&&src===sel);used[c]=1};
    S.pyr.forEach((c,i)=>{if(c==null)return;const f=this.free(i),[x,y]=this.at(i);put(c,x,y,this.py||this.gf||f,f?i:null,this.py&&!f)});
    const[sx,sy]=this.pos(['st']),[wx,wy]=this.pos(['w']);S.st.forEach((c,i)=>put(c,sx-Math.floor(i/6)*1.5,sy,false,'st'));S.w.forEach((c,i)=>put(c,wx,wy,true,i===S.w.length-1?'w':null));
    Object.keys(this.el).forEach(c=>{if(!used[c]){const e=this.el[c];delete this.el[c];if(now)e.remove();else{e.style.pointerEvents='none';e.style.zIndex=99+(+c);const m=new DOMMatrix(e.style.transform),nx=this.gn=(this.gn||0)+1;e.animate([{transform:e.style.transform},{transform:`translate(${m.e}px,${m.f-D.ch*.22}px) scale(1.08)`,offset:.35},{transform:`translate(${nx%2?this.box.clientWidth+20:-D.cw-20}px,${m.f-D.ch*.6}px) rotate(${nx%2?28:-28}deg)`}],{duration:620,easing:'cubic-bezier(.4,0,.7,1)',fill:'forwards'}).onfinish=()=>e.remove()}}});
    const sl=this.box.querySelector('button.sl');if(sl)sl.textContent=this.py&&S.lap+1<S.o.ps?'↻':'';this.save();if(!now||!this.st)this.look();this.cb.info(this)}
  dealOrder(){return this.S.pyr.filter(c=>c!=null)}
  partySrc(){const[x,y]=this.pos(['w']);return FD.shuffle({rs:this.S.mv+1},range(52)).slice(0,40).map(c=>[c,x,y])}
  won(){return this.S.pyr.every(c=>c==null)}
  save(){if(this.S.les)return;super.save();if(this.won())try{const o=JSON.parse(localStorage.getItem(LS)||'{}');delete o[this.S.k];localStorage.setItem(LS,JSON.stringify(o))}catch(e){}}
  sig(S){return''+S.mv}
  look(){if(this.S.les){this.st='?';return}const S=this.S;clearTimeout(this.ct);if(this.fol&&this.st==='win'&&this.plan){this.fol=0;this.plan.shift();if(this.plan.length){this.next=this.plan[0];return}}this.fol=0;this.st='';this.next=null;this.plan=null;this.back=-1;wid++;if(this.won())return;
    this.ct=setTimeout(()=>ask({t:'check',S:slim(S),cap:CAP[S.k]},r=>{if(!r)return;this.st=r.r;this.plan=r.path;this.next=r.path&&r.path[0]||null;if(this.wantHint){this.wantHint=0;this.hint()}
      if(r.r==='dead'&&this.told()){this.cb.dead(this);if(this.h.length)ask({t:'back',H:this.h.slice().reverse(),cap:CAP[S.k]},q=>{if(q){this.back=q.k;this.cb.dead(this)}})}}),250)}
  val(x){return rank(x==='w'?top(this.S.w):this.S.pyr[x])}
  /* 取る。r は場所の一覧 */
  rm(r){const S=this.S,n=this.next;this.fol=n&&n.r&&n.r.length===r.length&&n.r.every(x=>r.includes(x))?1:0;this.push();this.sel=null;
    if(this.py)r.forEach(x=>{if(x==='w')S.w.pop();else S.pyr[x]=null});else{S.w.push(S.pyr[r[0]]);S.pyr[r[0]]=null}S.mv++;this.cb.snd('play');this.draw();if(this.won()){if(S.o.en&&!S.les)this.nextBoard();else setTimeout(()=>this.cb.win(this),500)}}
  /* エンドレス：場を取りきったら、新しく配って続ける。前の面には戻れない */
  nextBoard(){const S=this.S;S.clr=(S.clr||0)+1;this.nb=1;this.h=[];clearTimeout(this.ct);if(this.cb.clr)this.cb.clr(this);this.cb.say(S.clr+'面クリア！');
    Promise.all([FD.solDeal(S.k,S.o),new Promise(r=>setTimeout(r,700))]).then(([n])=>{if(this.S!==S||this.gone)return;S.pyr=n.pyr;S.st=n.st;S.w=n.w;S.lap=0;S.seed=n.seed;this.nb=0;this.cb.snd('deal');this.draw()})}
  get deadT(){return this.S.o.en?'詰み':''}get deadM(){return(this.S.clr||0)+'面クリアでした'}
  flip(){if(this.nb)return;const S=this.S;if(!S.st.length&&!(this.py&&S.lap+1<S.o.ps&&S.w.length)){this.cb.say('山札はもうめくれません');return}this.fol=this.next&&this.next.f?1:0;this.push();this.sel=null;if(S.st.length)S.w.push(S.st.pop());else{S.st=S.w.reverse();S.w=[];S.lap++}S.mv++;this.cb.snd('flip');this.draw()}
  undo(){if(this.nb)return;this.sel=null;super.undo()}undoTo(n){this.sel=null;super.undoTo(n)}
  /* 詰みを知らせるのは、めくる山札も取れる札もなくなって、本当に手が止まったときだけ。先を読んで言うと、答えがわかってしまう */
  told(){const S=this.S;if(S.st.length||this.py&&S.lap+1<S.o.ps&&S.w.length)return false;const F=range(S.pyr.length).filter(i=>this.free(i)),A=S.w.length?F.concat('w'):F;
    if(this.py)return!A.some(a=>this.val(a)===13)&&!F.some(a=>A.some(b=>a!==b&&this.val(a)+this.val(b)===13));return!(S.w.length&&F.some(a=>this.near(a)))}
  canFin(){return false}
  hint(){this.box.querySelectorAll('.hintc').forEach(e=>e.classList.remove('hintc'));if(!this.st){this.wantHint=1;this.cb.say('考えています…');return}if(this.st==='dead'&&this.told()){this.cb.dead(this);this.cb.say('ここからは完成できません');return}if(this.st==='dead'){this.cb.say('ここからは完成できません。戻すか、配りなおす');return}
    let n=this.next;if(!n){const F=range(this.S.pyr.length).filter(i=>this.free(i)),A=this.S.w.length?F.concat('w'):F;if(this.py){for(const a of A)if(this.val(a)===13)n=n||{r:[a]};for(const a of F)for(const b of A)if(!n&&a!==b&&this.val(a)+this.val(b)===13)n={r:[a,b]}}else for(const a of F)if(!n&&this.near(a))n={r:[a]};n=n||{f:1}}
    if(n.f){this.sayF();return}const c=n.r.map(x=>x==='w'?top(this.S.w):this.S.pyr[x]);c.forEach(x=>this.el[x].classList.add('hintc'));this.cb.say('おすすめ：'+c.map(FD.cname).join('と')+'を取る')}
  down(e){if(this.skip){this.skip();return}if(this.nb)return;const el=e.target.closest('.sc');if(!el||e.button)return;const x=el.src_;if(x==null)return;e.preventDefault();this.box.querySelectorAll('.hintc').forEach(q=>q.classList.remove('hintc'));if(x==='st'){this.flip();return}
    const no=()=>el.animate([{translate:'0'},{translate:'-5px'},{translate:'5px'},{translate:'0'}],180);
    if(!this.py){if(x!=='w'&&this.near(x))this.rm([x]);else if(x!=='w')no();return}
    if(this.val(x)===13){this.rm([x]);return}if(this.sel===x){this.sel=null;this.draw();return}if(this.sel!=null){if(this.val(x)+this.val(this.sel)===13){this.rm([this.sel,x]);return}}this.sel=x;this.draw()}
}
FD.solClass={pyramid:Sol2,tripeaks:Sol2,golfs:Sol2};
FD.Sol=Sol;FD.solSaved=()=>{try{return JSON.parse(localStorage.getItem(LS)||'{}')}catch(e){return{}}};
})();
