/* 花札48枚の絵。伝統の図柄をもとに、すべてこのファイルの図形だけで描く（100×160） */
(function(){
'use strict';
const FD=globalThis.FD=globalThis.FD||{},G=FD.glyphs;
const C={pap:'#f7f0de',ink:'#1d1a20',red:'#cf2e22',dred:'#9c1d1a',yel:'#f0b92b',org:'#e57525',grn:'#2c5a3c',dgrn:'#1c3a2a',lgrn:'#6d9a4a',blu:'#2f4a94',lblu:'#8fb4d9',pur:'#6a3f8f',lpur:'#a884c6',pnk:'#f2a3b0',lpnk:'#fbd6da',wht:'#fffdf6',brn:'#7a4526',lbrn:'#b87b45'};
const f=v=>(+v).toFixed(1).replace(/\.0$/,'');
const p=(d,fill,x='')=>`<path d="${d}" fill="${fill}" ${x}/>`;
const l=(d,s,w,x='')=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const c=(x,y,r,fill,k='')=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${k}/>`;
const e=(x,y,a,b,fill,rot=0,k='')=>`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}" fill="${fill}"${rot?` transform="rotate(${f(rot)} ${f(x)} ${f(y)})"`:''} ${k}/>`;
const g=(t,s)=>`<g transform="${t}">${s}</g>`;
const R=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const pol=(x,y,r,a)=>[x+r*Math.cos(a*Math.PI/180),y+r*Math.sin(a*Math.PI/180)];

/* ---- 草木 ---- */
function pine(x,y,r,rot=0){ // 扇形の松葉
  return g(`translate(${x} ${y}) rotate(${rot})`,p(`M${-r} 0A${r} ${r} 0 0 1 ${r} 0Q0 ${r*.34} ${-r} 0Z`,C.dgrn)
   +R(11,i=>{const [a,b]=pol(0,0,r*.92,-172+i*16.4);return l(`M0 ${f(r*.06)}L${f(a)} ${f(b)}`,C.lgrn,f(r*.055))})
   +p(`M${-r*.2} ${r*.13}Q0 ${-r*.18} ${r*.2} ${r*.13}Z`,C.red));
}
function plum(x,y,r,col=C.red){
  return R(5,i=>{const [a,b]=pol(x,y,r*.56,-90+i*72);return c(a,b,r*.46,col,`stroke="${col===C.wht?C.dred:C.pap}" stroke-width="${f(r*.07)}"`)})
   +c(x,y,r*.26,col)+R(8,i=>{const [a,b]=pol(x,y,r*.52,i*45);return l(`M${f(x)} ${f(y)}L${f(a)} ${f(b)}`,C.yel,f(r*.06))+c(a,b,r*.075,C.yel)})+c(x,y,r*.13,C.yel);
}
function bud(x,y,r,col=C.red){return c(x,y,r,col)+p(`M${f(x-r*.8)} ${f(y+r*.35)}Q${f(x)} ${f(y+r*1.5)} ${f(x+r*.8)} ${f(y+r*.35)}Q${f(x)} ${f(y+r*.7)} ${f(x-r*.8)} ${f(y+r*.35)}Z`,C.dgrn)}
function sakura(x,y,r,col=C.pnk,rot=0){
  return g(`translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${f(r/10)})`,R(5,i=>`<path transform="rotate(${i*72})" d="M0 -1C-5.4 -3.6 -4.6 -9 -1.9 -10L0 -8.2L1.9 -10C4.6 -9 5.4 -3.6 0 -1Z" fill="${col}" stroke="${C.dred}" stroke-width=".55"/>`)
   +R(5,i=>{const [a,b]=pol(0,0,4,-90+i*72);return l(`M0 0L${f(a)} ${f(b)}`,C.red,.6)+c(a,b,.75,C.yel)})+c(0,0,1.3,C.red));
}
function fuji(x,y,len,w=8,bend=0){ // 藤の房
  let s='';const n=Math.round(len/4.6);
  s+=l(`M${x} ${y}Q${x+bend*.4} ${y+len*.5} ${x+bend} ${y+len}`,C.grn,1.1);
  for(let i=0;i<n;i++){const t=i/(n-1),q=x+bend*t*t,yy=y+t*len,ww=w*(1-t*.82)*(i===0?.7:1),col=t<.34?C.pur:t<.7?'#8a5fb0':C.lpur;
    s+=e(q-ww*.55,yy,ww*.5+.8,2.5,col,18)+e(q+ww*.55,yy+1.6,ww*.5+.8,2.5,col,-18)+(i%2?c(q,yy+1,1,C.wht):'');}
  return s;
}
function leafP(x,y,L,rot,col=C.grn,w=.3){return g(`translate(${f(x)} ${f(y)}) rotate(${f(rot)})`,p(`M0 0Q${f(L*.45)} ${f(-L*w)} ${L} 0Q${f(L*.45)} ${f(L*w)} 0 0Z`,col)+l(`M${f(L*.1)} 0L${f(L*.85)} 0`,C.pap,.5,'opacity=".55"'))}
function fern(x,y,rot,n=4,L=9,col=C.grn){return g(`translate(${x} ${y}) rotate(${rot})`,l(`M0 0L${n*5+4} 0`,col,1)+R(n,i=>leafP(4+i*5,0,L*(1-i*.09),-62,col)+leafP(4+i*5,0,L*(1-i*.09),62,col))+leafP(n*5+2,0,L*.8,0,col))}
function iris(x,y,s=1,col=C.pur){
  return g(`translate(${x} ${y}) scale(${s})`,
   p('M0 2C-5 -4 -7 -13 -2 -18C1 -13 2 -6 0 2Z',col)+p('M0 2C5 -4 8 -12 4 -18C0 -14 -2 -6 0 2Z','#8a5fb0')
   +p('M0 0C-7 -5 -16 -3 -17 5C-17 12 -11 14 -8 10C-5 6 -3 3 0 0Z',col)+p('M0 0C7 -5 16 -3 17 5C17 12 11 14 8 10C5 6 3 3 0 0Z',col)
   +p('M0 -1C-6 4 -7 14 0 18C7 14 6 4 0 -1Z','#7d50a4')+p('M0 1C-2 5 -2 9 0 12C2 9 2 5 0 1Z',C.yel)
   +l('M-3 1Q-9 0 -13 6',C.yel,1.5)+l('M3 1Q9 0 13 6',C.yel,1.5));
}
function sword(x,y,h,b=0,w=4.4,col=C.grn){return p(`M${f(x-w/2)} ${y}Q${f(x-w/2+b*.2)} ${f(y-h*.6)} ${f(x+b)} ${f(y-h)}Q${f(x+w/2+b*.2)} ${f(y-h*.55)} ${f(x+w/2)} ${y}Z`,col)}
function peony(x,y,r,col=C.red,dk=C.dred){
  const ring=(n,d,q,fill,o)=>R(n,i=>{const a=o+i*360/n,[u,v]=pol(x,y,r*d,a);return g(`translate(${f(u)} ${f(v)}) rotate(${f(a+90)}) scale(${f(r*q/10*10)/10})`,`<path d="M0 9C-9 7 -11 -3 -8 -8C-6 -6 -5 -9 -3 -10C-1 -8 1 -8 3 -10C5 -9 6 -6 8 -8C11 -3 9 7 0 9Z" fill="${fill}" stroke="${C.pap}" stroke-width=".9"/>`)});
  return ring(8,.62,.42,dk,0)+ring(7,.4,.4,col,20)+ring(5,.16,.32,'#e4574a',0)+c(x,y,r*.13,C.yel)+R(6,i=>{const [u,v]=pol(x,y,r*.2,i*60);return c(u,v,r*.045,C.yel)});
}
function peoLeaf(x,y,s,rot,col=C.dgrn){return g(`translate(${x} ${y}) rotate(${rot}) scale(${s})`,p('M0 0C6 -9 13 -9 16 -16C19 -9 26 -10 31 -14C29 -7 34 -2 40 0C34 2 29 7 31 14C26 10 19 9 16 16C13 9 6 9 0 0Z',col)+l('M2 0L34 0M10 0L16 -9M10 0L16 9M20 0L28 -7M20 0L28 7',C.lgrn,1))}
function hagi(d,pts,fl=true){ // 萩：茎と三つ葉と花
  let s=l(d,C.dgrn,1.3);
  pts.forEach(([x,y,r],i)=>{s+=g(`translate(${x} ${y}) rotate(${r})`,e(5,0,4.6,2.7,C.grn)+e(1,-4.4,4.4,2.6,C.dgrn,-65)+e(1,4.4,4.4,2.6,C.dgrn,65))});
  if(fl)pts.forEach(([x,y,r],i)=>{if(i%2===0){const [u,v]=pol(x,y,9,r+150);s+=e(u,v,2.6,1.9,C.red,r)+e(u+2.4,v+2.2,2.2,1.6,'#e4574a',r+40)+c(u+.6,v+.6,.8,C.yel)}});
  return s;
}
function hill(){return p('M-6 164V112Q20 74 58 78Q92 82 106 104V164Z',C.ink)+R(15,i=>{const x=2+i*7,y0=160,h=52+((i*37)%19),b=((i%3)-1)*9+5;return l(`M${x} ${y0}Q${x+b*.2} ${y0-h*.6} ${x+b} ${y0-h*(i<3||i>12?.72:1)}`,i%2?'#75727c':C.pap,i%2?.8:.95)})}
function susuki(x,y,h,b){const X=x+b,Y=y-h;return l(`M${x} ${y}Q${f(x+b*.15)} ${f(y-h*.7)} ${X} ${Y}`,C.lbrn,1)+R(8,i=>l(`M${f(X-b*.04*i)} ${f(Y+i*2.4)}q${f(b>0?5:-5)} ${f(1+i*.3)} ${f(b>0?8:-8)} ${f(6+i*.6)}`,'#c98a1e',1.3))}
function kiku(x,y,r,col=C.yel,dk=C.org){
  const ring=(n,a,b,d,fill,o)=>R(n,i=>{const t=o+i*360/n,[u,v]=pol(x,y,r*d,t);return e(u,v,r*a,r*b,fill,t,`stroke="${C.pap}" stroke-width=".55"`)});
  return ring(16,.36,.135,.66,col,0)+ring(12,.27,.12,.4,dk,12)+ring(8,.17,.1,.2,col,0)+c(x,y,r*.1,C.dred);
}
function kikuLeaf(x,y,s,rot,col=C.dgrn){return g(`translate(${x} ${y}) rotate(${rot}) scale(${s})`,p('M0 0C3 -5 5 -9 11 -10C11 -7 13 -7 18 -9C18 -5 20 -4 26 -3Q30 0 26 3C20 4 18 5 18 9C13 7 11 7 11 10C5 9 3 5 0 0Z',col)+l('M2 0L24 0M8 0L12 -6M8 0L12 6',C.lgrn,.8))}
function momiji(x,y,r,rot=0,col=C.red,dk=C.dred){
  const L=[[0,1],[45,.86],[-45,.86],[88,.72],[-88,.72],[128,.42],[-128,.42]];let s='';
  return g(`translate(${x} ${y}) rotate(${rot}) scale(${f(r/20)})`,l('M0 3Q1 12 -2 20',dk,1.6)+L.map(([a,q])=>`<path transform="rotate(${a})" d="M0 5L-4.6 -5L-6.4 -${f(9*q)}L-3.6 -${f(10*q)}L-3.4 -${f(14.5*q)}L-1.9 -${f(14*q)}L0 -${f(20*q)}L1.9 -${f(14*q)}L3.4 -${f(14.5*q)}L3.6 -${f(10*q)}L6.4 -${f(9*q)}L4.6 -5Z" fill="${col}"/>`).join('')+L.map(([a,q])=>`<path transform="rotate(${a})" d="M0 3L0 -${f(15*q)}" stroke="${dk}" stroke-width="1" fill="none"/>`).join(''));
}
function willow(x,h,b,col=C.dgrn,y=-4){let s=l(`M${x} ${y}Q${x+b*.2} ${y+h*.5} ${x+b} ${y+h}`,col,1.2);const n=Math.round(h/8);
  for(let i=1;i<=n;i++){const t=i/n,q=x+2*(1-t)*t*b*.2+t*t*b,yy=y+t*h;s+=leafP(q,yy-4,9,112,col,.22)+leafP(q,yy-7,9,68,i%2?C.grn:C.lgrn,.22)}return s}
function kiriLeaf(x,y,s,rot=0,col=C.ink){return g(`translate(${x} ${y}) rotate(${rot}) scale(${s})`,p('M0 -16C6 -22 12 -20 14 -14C22 -18 30 -12 28 -4C36 -2 38 8 30 12C26 20 12 24 0 34C-12 24 -26 20 -30 12C-38 8 -36 -2 -28 -4C-30 -12 -22 -18 -14 -14C-12 -20 -6 -22 0 -16Z',col,`stroke="${C.pap}" stroke-width="1.4"`)+l('M0 -13L0 29M0 -6L18 -11M0 -6L-18 -11M0 3L27 3M0 3L-27 3M0 13L17 15M0 13L-17 15',C.yel,1))}
function kiriFl(x,y,h,col=C.pur){const n=Math.round(h/8);return l(`M${x} ${y}V${y-h}`,C.grn,1.4)+R(n,i=>{const yy=y-4-i*8,w=6.4*(1-i/(n+1.5))+1.6;return e(x-w,yy,w*.62+1,2.9,col,-28)+e(x+w,yy,w*.62+1,2.9,col,28)+c(x-w-1.5,yy+1,1,C.yel)+c(x+w+1.5,yy+1,1,C.yel)})+e(x,y-h,2.4,3.6,col)+c(x,y-h+1,1,C.yel)}

/* ---- 生き物と物 ---- */
const crane=g('translate(3 0)',
  p('M20 104C12 92 16 76 32 71C44 67 54 72 58 80C62 88 58 98 48 103C40 107 28 108 20 104Z',C.wht,`stroke="${C.ink}" stroke-width="1"`)
  +p('M22 104C8 108 0 100 -4 92C4 92 6 88 4 82C12 86 16 84 18 78C22 86 30 92 36 102C32 106 27 106 22 104Z',C.ink)
  +l('M54 82C66 78 70 66 66 54C64 47 66 42 71 41',C.wht,7.4)+l('M57 80C68 75 71 64 67 53C65 47 67 43 70 42',C.ink,3)
  +c(73,40,5.4,C.wht,`stroke="${C.ink}" stroke-width=".9"`)+p('M69 36.4Q73 31.6 77.6 36.8Q73 38.6 69 36.4Z',C.red)+p('M77.5 38.6L92 42.6L77.8 42.4Z',C.lbrn)+c(74.6,39.6,1,C.ink)
  +l('M36 78Q46 78 50 88M31 84Q40 84 44 95M27 91Q34 91 37 100',C.lblu,1.2)+l('M36 105L38 128M44 104L50 128M38 128L46 130M50 128L58 130',C.ink,1.8));
const warbler=(x,y,s=1)=>g(`translate(${x} ${y}) scale(${s})`,p('M-19 13C-15 1 -4 -8 8 -8C15 -8 19 -3 18 2C16 11 4 15 -7 13L-25 23L-27 18Z','#7f9438')+p('M4 13C12 11 17 6 18 1C12 4 0 6 -7 13Z','#f1e6b4')+p('M-19 13C-13 2 -2 0 6 3C-1 10 -10 14 -21 16Z','#4d6128')+p('M17.6 -4L26 -1.8L17.8 .6Z',C.org)+c(12.5,-3.4,1.5,C.ink)+c(12.9,-3.8,.5,C.wht)+l('M-1 13L0 20M5 12L7 19',C.brn,1.4));
const curtain=(()=>{const top='M-4 82Q24 94 50 84Q76 94 104 82';
  let s=p(`${top}V146Q88 152 76 144Q62 154 50 144Q36 154 24 144Q12 152 -4 146Z`,C.wht);
  [['#cf2e22',-4],['#5a3582',20],['#cf2e22',46],['#5a3582',72]].forEach(([q,x])=>{s+=p(`M${x} 80H${x+14}V160H${x}Z`,q)});
  return `<clipPath id="cu"><path d="${top}V144Q88 153 76 144Q62 155 50 144Q36 155 24 144Q12 153 -4 144Z"/></clipPath><g clip-path="url(#cu)">${s}${p('M-4 118H104V130H-4Z',C.yel)}${R(7,i=>g(`translate(${7+i*15} 124)`,R(4,j=>e(0,-2.6,1.6,2.6,C.dred,j*90+45,'')).replace(/rotate\((\d+) 0 -2\.6\)/g,'rotate($1 0 0)')))}</g>`+l(top,C.ink,3)+l('M4 84L2 92M50 85L50 94M96 84L98 92',C.ink,1.6)})();
const cuckoo=g('translate(52 92)',p('M-6 2C-20 -14 -34 -16 -42 -12C-34 -8 -32 -4 -28 0C-34 0 -38 3 -40 7C-28 6 -18 10 -8 10Z',C.ink)+p('M4 -2C2 -18 10 -30 22 -34C20 -26 23 -22 22 -15C26 -18 30 -18 33 -16C26 -8 20 0 12 4Z',C.ink)
  +p('M-22 16C-14 2 2 -4 14 0C20 2 21 7 16 10C6 17 -8 17 -16 17L-32 28L-34 22Z','#5e6672')+p('M-10 16C0 17 10 14 17 9C10 9 -2 9 -10 16Z',C.wht)+l('M-4 15L-2 11M2 15L4 10.6M8 13.4L9.6 9.8',C.ink,1.1)+p('M18 3L27 4.6L18 7.4Z',C.org)+c(14,3.4,1.4,C.yel)+c(14,3.4,.7,C.ink));
const bridge=(()=>{const pl=(x,y,w,sk)=>p(`M${x} ${y}L${x+w} ${y+sk}V${y+sk+9}L${x} ${y+9}Z`,C.lbrn)+R(5,i=>l(`M${f(x+w*(i+.5)/5)} ${f(y+sk*(i+.5)/5+1)}v7`,C.brn,.9))+l(`M${x} ${y+9.4}L${x+w} ${y+sk+9.4}`,C.brn,2);
  return R(5,i=>l(`M${-4+i*8} ${142+i*4}q8 -4 16 0t16 0t16 0`,C.blu,1.3))+l('M14 124V142M46 132V150M66 112V130M94 118V138',C.brn,3.4)+pl(52,104,52,9)+pl(-6,118,62,11)})();
const butterfly=(x,y,s,rot,a,b)=>g(`translate(${x} ${y}) rotate(${rot}) scale(${s})`,p('M0 0C-4 -16 -20 -24 -26 -16C-30 -8 -18 0 0 2Z',a)+p('M0 0C4 -16 20 -24 26 -16C30 -8 18 0 0 2Z',a)+p('M0 1C-14 2 -20 10 -14 17C-8 21 -2 12 0 4Z',b)+p('M0 1C14 2 20 10 14 17C8 21 2 12 0 4Z',b)+c(-17,-12,3.4,C.pap)+c(17,-12,3.4,C.pap)+c(-17,-12,1.6,C.red)+c(17,-12,1.6,C.red)+c(-11,11,2,C.pap)+c(11,11,2,C.pap)+e(0,2,1.9,8.5,C.ink)+l('M0 -6Q-3 -14 -8 -16M0 -6Q3 -14 8 -16',C.ink,1.1));
const boar=g('translate(50 112)',p('M-40 14C-46 -8 -28 -24 -4 -22C8 -21 14 -16 20 -10C28 -10 36 -4 41 6L45 8L43 15L32 17C26 22 16 21 10 20L10 31H2L0 21H-18L-20 31H-29L-30 20C-36 20 -39 18 -40 14Z','#6b3a28')
  +R(9,i=>l(`M${-34+i*6} ${f(-10-7*Math.sin((i+1)/9*2.6))}l-5 -6`,C.ink,1.6))+R(7,i=>l(`M${-30+i*7} ${-4+(i%2)*6}q5 -1 8 3`,'#a5673f',1.3))
  +p('M18 -10L14 -21L26 -10Z',C.ink)+c(29,0,1.9,C.wht)+c(29.4,.2,1,C.ink)+p('M35 14Q41 11 40 3Q36 6 33 13Z',C.wht)+l('M43 9.5L43 13',C.ink,1.6)+l('M-41 6Q-48 4 -46 -3',C.ink,1.8));
const goose=(x,y,s,m=1)=>g(`translate(${x} ${y}) scale(${s*m} ${s})`,p('M-22 0C-10 -6 4 -6 12 -2C17 -6 21 -9 26 -8L32 -5L26 -3C22 -1 18 5 8 6C-2 8 -14 6 -22 0Z',C.ink)+p('M-4 -3C-10 -14 -20 -19 -30 -19C-24 -15 -22 -11 -20 -7C-15 -4 -9 -2 -4 -3Z',C.ink)+p('M4 -3C6 -14 0 -24 -7 -29C-6 -22 -9 -16 -8 -10Z','#3b3744')+p('M31.6 -5L26 -3.4L26 -7Z',C.org)+l('M-2 4Q4 4 9 1',C.wht,1.4));
const cup=g('translate(50 112)',p('M-31 -13C-31 -4 -20 9 -8 12L-9 21H9L8 12C20 9 31 -4 31 -13Z',C.red)+p('M-9 21L-12 27H12L9 21Z',C.dred)+e(0,-13,31,10,C.dred)+e(0,-13,28.4,8.3,C.yel)+e(0,-11.6,24,6,'#fbe3a0')+l('M-26 -5Q-16 6 -6 9',C.pnk,1.5))+(()=>{const k=G['y寿'];return `<g transform="translate(39 121) scale(.2)"><path d="${k.d}" fill="${C.yel}"/></g>`})();
const deer=g('translate(46 104)',p('M-28 38L-25 10C-32 0 -28 -11 -14 -13C-2 -14 8 -12 15 -8L19 -27C18 -32 20 -37 25 -38L34 -37L42 -30L40 -26L31 -26L29 -8C30 2 26 8 22 12L23 38H17L14 14L-12 14L-17 20L-20 38Z','#a65a2a')
  +p('M-28 -3Q-35 -6 -33 3Q-30 6 -27 3Z',C.wht,`stroke="${C.brn}" stroke-width=".9"`)+p('M23 -37L13 -41L20 -33Z','#7f4220')+c(31,-32,1.4,C.ink)+c(40.6,-28.6,1.4,C.ink)+l('M26 -38Q22 -47 27 -56M24.4 -45L17 -49M29 -38Q30 -46 37 -50M26 -51L31 -55',C.brn,2)
  +[[-18,-6],[-9,-8],[0,-7],[9,-4],[-14,2],[-4,1],[6,3],[15,3]].map(([x,y])=>c(x,y,1.7,C.wht)).join(''));
const swallow=(x,y,s,rot)=>g(`translate(${x} ${y}) rotate(${rot}) scale(${s})`,p('M-4 0C-14 -16 -32 -24 -44 -22C-34 -12 -24 0 -8 8Z',C.ink)+p('M4 -2C8 -18 20 -30 34 -34C32 -20 24 -4 10 6Z','#2f3b66')+p('M-10 6C-4 -6 10 -10 19 -5C24 -1 20 7 10 10C4 12 -4 13 -10 12L-38 30L-26 14L-42 16Z',C.ink)+p('M-6 11C4 12 16 9 20 2C12 3 0 4 -6 11Z',C.wht)+p('M11 -6Q19 -8 21.5 -1Q17 3 12 2Z',C.red)+p('M21 -3L29 -2L21 1Z',C.yel)+c(15.4,-4.4,1.2,C.wht));
const phoenix=g('translate(50 60)',
  R(5,i=>{const a=[-46,-26,-6,14,34][i],q=[C.red,C.grn,C.yel,C.blu,C.org][i];return g(`translate(-8 6) rotate(${a})`,p('M0 0C-14 -4 -30 -8 -46 -2C-34 2 -26 6 -14 8Z',q)+e(-40,-2,5,3.4,C.pap)+e(-40,-2,3,2,C.red))})
  +p('M2 4C-4 -18 -20 -36 -38 -40C-34 -32 -36 -28 -42 -24C-32 -22 -32 -18 -36 -13C-26 -12 -22 -6 -8 8Z',C.red)+l('M-4 0C-12 -16 -22 -26 -32 -32M-7 3C-16 -8 -24 -15 -32 -20',C.yel,1.5)
  +p('M6 0C6 -18 14 -34 28 -42C28 -34 32 -30 38 -29C31 -23 31 -18 34 -13C24 -10 20 -2 12 6Z',C.org)+l('M10 -4C14 -18 20 -26 28 -33',C.yel,1.5)
  +p('M-12 8C-8 -4 6 -6 14 -8C20 -10 20 -18 26 -21C32 -23 38 -19 37 -14C36 -8 30 -6 27 0C22 12 4 18 -12 8Z',C.yel)+p('M36 -18L45 -14L36 -12.4Z',C.lbrn)+c(31,-16.4,1.5,C.ink)+l('M27 -21Q24 -30 17 -31M29 -22Q29 -30 24 -35M31.4 -22Q34 -28 31 -34',C.red,1.7)+R(5,i=>l(`M${-4+i*5} ${6-i*2.4}q3 -4 6 -3`,C.org,1.2)));
const rainMan=(()=>{ // 小野道風と蛙
  return p('M-4 126Q20 116 44 126T104 122V164H-4Z',C.lblu)+R(4,i=>l(`M${4+i*6} ${134+i*7}q10 -5 20 0t20 0t20 0`,C.blu,1.2))+p('M-4 132Q14 118 30 134Q34 148 20 164H-4Z',C.ink)
  +g('translate(62 94)',p('M-13 34C-16 10 -12 -8 0 -9C13 -8 17 8 18 34Z',C.red)+p('M-13 34C-14 24 -13 16 -11 8L18 22V34Z',C.dred)+R(4,i=>c(-6+i*6.4,15+(i%2)*9,2,C.yel))+p('M10 -2C20 2 24 8 26 16L18 18Q14 8 7 5Z',C.red)+p('M-8 33L-9 39H-1L0 33ZM6 33L6 39H14L13 33Z',C.ink)
   +l('M-12 16L-10 -46',C.brn,2.2)+c(0,-16,8,'#f6d9bd')+p('M-8.4 -17Q-8 -26 0 -26Q8 -26 8.4 -17Q0 -21 -8.4 -17Z',C.ink)+p('M-3 -25L-1 -34H4L4 -25Z',C.ink)+c(-3.4,-15,.9,C.ink)+c(2.6,-15,.9,C.ink)+l('M-1.6 -11.6Q0 -10.8 1.6 -11.6',C.dred,1)
   +p('M-44 -36Q-34 -60 -10 -62Q16 -62 27 -36Q18 -41 9 -36Q0 -42 -9 -36Q-18 -42 -27 -36Q-35 -41 -44 -36Z',C.yel)+l('M-10 -62Q-30 -52 -27 -37M-10 -62Q-12 -50 -9 -37M-10 -62Q10 -54 9 -37',C.brn,1.1)+l('M-10 -62V-67',C.brn,2.4))
  +g('translate(17 126)',p('M-9 6C-10 -2 -3 -8 4 -8C10 -8 12 -2 9 3L13 8H6L3 5L-1 9H-10Z',C.lgrn)+c(5,-7.6,2.4,C.lgrn)+c(5.6,-8,1.1,C.ink))})();
const thunder=(()=>{ // 雷さまの太鼓と稲妻
  return p('M-4 -4H104V164H-4Z',C.red)+p('M-4 60Q20 44 44 58Q66 40 104 56V-4H-4Z',C.ink)+willow(16,64,-8,C.lgrn)+willow(34,50,4,C.lgrn)+willow(86,58,8,C.lgrn)
  +p('M58 56L30 98H48L34 138L74 88H54L72 56Z',C.yel,`stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round"`)
  +g('translate(76 126) rotate(-14)',e(0,0,19,21,C.brn)+e(0,0,15.4,17.4,C.wht)+g('scale(.8)',p('M0 -3C-6 -12 -15 -6 -12 2C-10 -3 -4 -4 0 -3Z',C.ink)+`<g transform="rotate(120)">${p('M0 -3C-6 -12 -15 -6 -12 2C-10 -3 -4 -4 0 -3Z',C.ink)}</g><g transform="rotate(240)">${p('M0 -3C-6 -12 -15 -6 -12 2C-10 -3 -4 -4 0 -3Z',C.ink)}</g>`))
  +p('M-4 164V140Q8 132 16 142Q28 134 34 148Q40 156 36 164Z',C.ink)})();
function tan(col,txt,x=50,y=24,rot=8){ // 短冊
  let s=p('M-11 0H11V104H-11Z',col,`stroke="${C.ribbonInk||C.ink}" stroke-width="1"`)+l('M-8.4 3V101M8.4 3V101',C.pap,.7,'opacity=".6"')+l('M0 0Q-5 -8 0 -13Q5 -8 0 0',C.yel,1.3);
  if(txt){const n=txt.length,h=Math.min(18,92/n);[...txt].forEach((ch,i)=>{const k=G['y'+ch],q=(h+1.4)/88,cx=(k.x0+k.x1)/2,cy=(k.y0+k.y1)/2;s+=`<g transform="translate(${f(-cx*q)} ${f(6+(92-h*n)/2+h*(i+.5)-cy*q)}) scale(${q.toFixed(3)})"><path d="${k.d}" fill="${C.ribbonInk||C.ink}"/></g>`})}
  return g(`translate(${x} ${y}) rotate(${rot})`,s);
}

/* ---- 48枚 ---- */
const sun=(x,y,r,col=C.red)=>c(x,y,r,col);
const br=(d,w)=>l(d,C.brn,w);
const gold=y=>p(`M-4 ${y}Q18 ${y-9} 36 ${y}T74 ${y}T106 ${y-4}V164H-4Z`,C.yel);
const cards=[
 // 松
 ()=>sun(70,32,24)+crane+pine(14,152,24)+pine(56,158,24)+pine(92,148,20),
 ()=>br('M-2 40Q30 34 44 54Q60 78 104 74',3)+pine(16,44,20,-8)+pine(82,70,20,8)+tan(C.red,'あかよろし')+pine(20,136,24)+pine(78,146,26),
 ()=>br('M-4 150Q26 120 40 92Q54 62 104 44',3.4)+pine(26,44,22,-10)+pine(74,34,21,6)+pine(54,84,24)+pine(20,112,22,-6)+pine(82,122,25,6)+pine(40,152,24),
 ()=>br('M104 156Q72 128 62 100Q48 62 -4 52',3.4)+pine(22,50,24,-6)+pine(72,56,24,6)+pine(38,98,24)+pine(84,104,20,4)+pine(20,148,25,-4)+pine(70,150,24),
 // 梅
 ()=>sun(24,26,0)+br('M104 158Q70 132 58 104Q48 78 -4 66',5)+br('M58 104Q72 82 92 76M34 74Q30 52 40 34',3)+warbler(50,60,1.15)+plum(20,102,14)+plum(86,68,14)+plum(38,30,12)+plum(80,118,15)+plum(32,140,15)+bud(12,66,4)+bud(62,136,4)+bud(66,24,4),
 ()=>br('M-4 152Q30 128 40 96Q50 60 104 40',4.4)+tan(C.red,'あかよろし')+plum(18,34,14)+plum(84,38,14)+plum(20,92,14)+plum(82,96,15)+plum(18,146,13)+plum(70,146,13)+bud(88,68,4)+bud(14,62,4),
 ()=>br('M-4 154Q34 130 46 92Q54 58 104 36',5)+br('M46 92Q28 80 20 58M52 74Q74 82 90 78',3)+plum(20,48,15)+plum(66,30,14)+plum(48,84,16)+plum(84,80,15)+plum(22,118,15)+plum(66,130,16)+bud(40,54,4)+bud(90,48,4)+bud(44,150,4),
 ()=>br('M104 154Q66 134 54 96Q44 60 -4 44',5)+br('M54 96Q74 84 84 60M38 66Q48 48 46 26',3)+plum(46,28,15)+plum(16,50,13)+plum(84,56,16)+plum(56,96,16)+plum(22,100,14)+plum(82,128,15)+plum(36,138,15)+bud(70,26,4)+bud(12,76,4)+bud(60,68,3.6),
 // 桜
 ()=>br('M-4 16Q40 30 104 14',3)+[[16,22,13],[46,18,13],[76,24,14],[30,46,13],[60,48,14],[90,52,12],[12,66,11],[44,72,11],[76,74,11]].map(([x,y,r],i)=>sakura(x,y,r,i%3?C.pnk:C.lpnk,i*23)).join('')+curtain,
 ()=>br('M-4 40Q40 54 104 30',3)+tan(C.red,'みよしの')+[[18,30,14],[82,34,14],[18,74,14],[84,82,15],[16,124,14],[78,132,14],[44,146,12]].map(([x,y,r],i)=>sakura(x,y,r,i%2?C.pnk:C.lpnk,i*31)).join(''),
 ()=>br('M-4 140Q36 124 48 88Q58 48 104 30',4)+[[22,30,15],[56,24,14],[84,46,15],[36,62,15],[68,80,16],[20,96,15],[50,114,15],[84,122,15],[24,142,14],[62,148,12]].map(([x,y,r],i)=>sakura(x,y,r,i%2?C.pnk:C.lpnk,i*29)).join(''),
 ()=>br('M104 138Q62 120 50 84Q42 46 -4 36',4)+[[78,26,15],[42,30,15],[16,54,14],[58,62,16],[88,74,14],[30,94,15],[66,104,15],[14,130,14],[46,138,15],[84,140,14]].map(([x,y,r],i)=>sakura(x,y,r,i%2?C.lpnk:C.pnk,i*37)).join(''),
 // 藤
 ()=>p('M76 18a19 19 0 1 0 14 30a22 22 0 1 1 -14 -30Z',C.red)+br('M-4 6Q40 16 104 4',3)+fern(26,10,150,3,9)+fern(60,8,30,2,8)+cuckoo+fuji(16,16,56,8,-3)+fuji(38,16,36,7,2)+fuji(14,118,34,7)+fuji(38,130,24,6)+fuji(66,122,32,7)+fuji(88,112,42,8,2),
 ()=>br('M-4 8Q40 18 104 6',3)+fern(30,12,155,3,9)+fern(68,10,24,3,9)+fuji(16,16,104,10,-3)+fuji(84,14,112,10,3)+tan(C.red,'')+fuji(34,16,34,8)+fuji(66,16,30,8),
 ()=>br('M-4 8Q40 20 104 6',3)+fern(24,14,160,3,9)+fern(56,14,60,3,8)+fern(80,8,20,3,9)+fuji(14,18,88,10,-2)+fuji(38,18,124,11,2)+fuji(63,18,82,10)+fuji(86,14,116,10,2),
 ()=>br('M104 8Q60 20 -4 6',3)+fern(74,12,20,3,9)+fern(42,14,120,3,8)+fern(18,8,165,3,9)+fuji(14,14,120,10,-2)+fuji(37,18,84,10)+fuji(62,18,126,11,-2)+fuji(87,14,90,10,2),
 // 菖蒲
 ()=>sword(16,120,84,-8)+sword(28,120,96,3)+sword(76,112,92,6)+sword(88,112,74,8)+sword(60,112,80,-6,4,C.lgrn)+sword(44,120,70,4,4,C.lgrn)+l('M34 120L32 52M70 112L72 40',C.lgrn,2.4)+iris(32,44,1.15)+iris(72,30,1.15)+iris(54,82,.9,'#8a5fb0')+bridge,
 ()=>sword(12,164,120,-6)+sword(28,164,96,-6,5,C.lgrn)+sword(76,164,104,8,5,C.lgrn)+sword(90,164,124,4)+l('M20 164L20 60M82 164L80 74',C.lgrn,2.4)+tan(C.red,'')+iris(20,46,1.05)+iris(80,58,1.1)+iris(24,108,.9)+sword(60,164,48,8)+sword(44,164,44,-8),
 ()=>sword(10,164,112,-4)+sword(26,164,136,-6)+sword(42,164,104,2,5,C.lgrn)+sword(62,164,130,6)+sword(78,164,96,6,5,C.lgrn)+sword(92,164,122,4)+l('M34 164L34 50M72 164L70 88',C.lgrn,2.4)+iris(34,38,1.25)+iris(70,76,1.25)+iris(26,112,1),
 ()=>sword(10,164,124,-4)+sword(24,164,100,-6,5,C.lgrn)+sword(40,164,132,-4)+sword(58,164,98,4,5,C.lgrn)+sword(74,164,136,6)+sword(92,164,108,4)+l('M66 164L66 46M28 164L30 86',C.lgrn,2.4)+iris(66,34,1.25)+iris(30,76,1.2)+iris(74,112,1.05),
 // 牡丹
 ()=>butterfly(30,30,.92,-24,C.yel,C.org)+butterfly(74,50,.78,22,C.lpur,C.pur)+peoLeaf(46,118,1,-160)+peoLeaf(60,116,1,-24)+peoLeaf(44,146,.9,170)+peoLeaf(62,146,.9,16)+peony(50,116,33)+peony(88,154,14),
 ()=>peoLeaf(30,44,.9,-150)+peoLeaf(70,44,.9,-30)+peoLeaf(28,150,.8,170)+peoLeaf(72,86,.8,20)+peony(22,112,25)+peony(84,130,20)+peony(82,34,17)+tan(C.blu,''),
 ()=>peoLeaf(40,46,1,-150)+peoLeaf(60,40,1,-30)+peoLeaf(34,96,1,-170)+peoLeaf(66,98,1,10)+peoLeaf(40,140,.9,160)+peoLeaf(60,142,.9,20)+peony(50,52,30)+peony(28,124,23)+peony(80,126,19),
 ()=>peoLeaf(56,34,.9,-20)+peoLeaf(34,44,1,-165)+peoLeaf(64,84,1,-10)+peoLeaf(32,104,1,-190)+peoLeaf(58,148,.9,10)+peoLeaf(28,150,.8,170)+peony(28,38,21)+peony(80,46,17)+peony(54,102,32),
 // 萩
 ()=>hagi('M96 -4Q40 14 10 70',[[78,6,150],[60,16,150],[44,30,130],[30,44,125],[20,58,115],[12,72,110]])+hagi('M104 20Q74 30 58 66',[[92,26,150],[78,36,130],[68,50,120],[60,66,110]])+boar+p('M-4 146Q30 138 60 146T104 144V164H-4Z',C.dgrn)+hagi('M4 164Q10 146 2 132',[[8,150,-100],[4,138,-110]],false),
 ()=>hagi('M-4 4Q46 30 30 156',[[10,14,40],[24,32,60],[33,52,80],[36,74,90],[36,96,95],[34,118,100],[31,142,100]])+hagi('M104 10Q66 44 76 158',[[92,20,130],[80,38,110],[74,58,100],[72,80,90],[72,102,88],[74,124,85],[76,146,85]])+tan(C.red,''),
 ()=>hagi('M-4 0Q52 30 36 158',[[12,8,40],[28,24,60],[38,44,80],[42,66,90],[42,90,95],[40,114,98],[37,140,100]])+hagi('M104 24Q62 60 72 160',[[90,34,130],[78,52,110],[70,74,100],[68,98,90],[69,122,86],[71,146,85]])+hagi('M-4 70Q18 96 12 160',[[4,82,60],[12,102,80],[14,124,95],[12,146,100]]),
 ()=>hagi('M104 0Q48 30 64 158',[[88,8,140],[72,24,120],[62,44,100],[58,66,90],[58,90,85],[60,114,82],[63,140,80]])+hagi('M-4 24Q38 60 28 160',[[10,34,50],[22,52,70],[30,74,80],[32,98,90],[31,122,94],[29,146,95]])+hagi('M104 70Q82 96 88 160',[[96,82,120],[88,102,100],[86,124,85],[88,146,80]]),
 // 芒
 ()=>p('M-4 -4H104V164H-4Z',C.red)+c(60,46,30,C.wht)+hill(),
 ()=>goose(64,28,.82,-1)+goose(32,48,.82,-1)+goose(74,64,.7,-1)+hill(),
 ()=>hill()+susuki(20,120,70,10)+susuki(48,100,64,16)+susuki(70,100,48,14),
 ()=>hill()+susuki(82,110,72,-12)+susuki(56,100,62,-18)+susuki(32,104,44,-14),
 // 菊
 ()=>kikuLeaf(44,50,1,-170)+kikuLeaf(54,60,1,10)+kiku(26,34,20)+kiku(72,36,23,C.red,C.dred)+kiku(50,66,14)+cup+kikuLeaf(10,146,.9,-20)+kikuLeaf(90,146,.9,-160),
 ()=>kikuLeaf(20,70,1,-30)+kikuLeaf(82,96,1,200)+kikuLeaf(24,118,1,20)+kikuLeaf(74,56,.9,-20)+kiku(22,38,20)+kiku(82,122,21)+kiku(20,140,16,C.red,C.dred)+kiku(82,34,16,C.red,C.dred)+tan(C.blu,''),
 ()=>l('M50 164Q46 110 30 60M50 130Q66 100 72 80',C.grn,2)+kikuLeaf(40,92,1.1,-165)+kikuLeaf(46,120,1.1,-10)+kikuLeaf(46,140,1.1,170)+kikuLeaf(56,146,1.1,10)+kiku(32,44,26)+kiku(74,82,23,C.red,C.dred)+kiku(22,116,15),
 ()=>l('M50 164Q54 110 70 60M50 130Q34 100 28 90',C.grn,2)+kikuLeaf(60,92,1.1,-15)+kikuLeaf(52,122,1.1,-170)+kikuLeaf(54,142,1.1,10)+kikuLeaf(44,148,1.1,170)+kiku(68,44,26,C.red,C.dred)+kiku(28,88,24)+kiku(82,122,14,C.red,C.dred),
 // 紅葉
 ()=>[[16,22,17,-20,C.red],[48,16,15,30,C.org],[14,60,14,10,C.org],[88,24,15,15,C.red],[86,136,16,20,C.red],[14,140,16,-30,C.red]].map(([x,y,r,q,k])=>momiji(x,y,r,q,k,k===C.org?'#a8480f':C.dred)).join('')+deer+p('M-4 146Q28 138 58 145T104 144V164H-4Z',C.dgrn)+momiji(48,152,11,50,C.org,'#a8480f'),
 ()=>[[20,30,20,-15,C.red],[82,34,19,20,C.org],[18,78,18,25,C.org],[84,84,20,-20,C.red],[20,128,20,-10,C.red],[80,136,19,30,C.org]].map(([x,y,r,q,k])=>momiji(x,y,r,q,k,k===C.org?'#a8480f':C.dred)).join('')+tan(C.blu,''),
 ()=>br('M-4 150Q40 120 104 20',3)+[[28,30,22,-15,C.red],[74,38,22,25,C.org],[48,74,23,5,C.red],[18,92,18,-30,C.org],[82,96,21,20,C.red],[36,132,22,15,C.org],[78,140,18,-20,C.red]].map(([x,y,r,q,k])=>momiji(x,y,r,q,k,k===C.org?'#a8480f':C.dred)).join(''),
 ()=>br('M104 150Q60 120 -4 20',3)+[[72,28,22,15,C.org],[26,42,22,-25,C.red],[56,78,23,10,C.org],[88,74,16,30,C.red],[20,98,20,-20,C.red],[66,128,23,-10,C.red],[24,144,18,25,C.org]].map(([x,y,r,q,k])=>momiji(x,y,r,q,k,k===C.org?'#a8480f':C.dred)).join(''),
 // 柳
 ()=>willow(8,96,-6)+willow(26,60,-4)+willow(92,100,8)+rainMan,
 ()=>willow(12,128,-6)+willow(32,150,-6)+swallow(58,74,1,-14)+willow(80,140,8)+willow(92,104,8)+willow(54,38,0),
 ()=>willow(12,134,-6)+willow(30,112,-4)+willow(74,118,4)+willow(90,142,6)+tan(C.red,''),
 ()=>thunder,
 // 桐
 ()=>phoenix+kiriLeaf(22,124,.86)+kiriLeaf(80,126,.86)+kiriLeaf(51,136,.92,0,C.dgrn),
 ()=>kiriFl(50,112,82)+kiriFl(24,112,58)+kiriFl(76,112,58)+kiriLeaf(24,124,.9)+kiriLeaf(78,124,.9)+kiriLeaf(51,128,1),
 ()=>kiriFl(50,112,64)+kiriFl(24,112,84)+kiriFl(76,112,84)+kiriLeaf(26,122,.95)+kiriLeaf(76,122,.95)+kiriLeaf(51,132,.96),
 ()=>gold(112)+kiriFl(50,110,88)+kiriFl(24,110,64)+kiriFl(76,110,64)+kiriLeaf(24,120,.88)+kiriLeaf(78,120,.88)+kiriLeaf(51,124,.96)
];
const uid=(s,i)=>s.replace(/id="cu"/g,`id="cu${i}"`).replace(/url\(#cu\)/g,`url(#cu${i})`);
/* 着せ替え：地の色と縁。夜は、暗い地で沈む色だけ明るくする */
const BASE={...C},HS={yoko:{},koshi:{pap:'#e6d3a6',wht:'#f5e9c8',rim:'#5f2a1c',old:1},kin:{pap:'#e9c65c',yel:'#c9561f',rim:'#6a1712',kin:1},
 yoru:{pap:'#262b57',sky:{12:'#4a559c',29:'#7684c8',41:'#4a559c'},rim:'#e7bd70',ink:'#0e0f1f',grn:'#5fa572',dgrn:'#3f8259',lgrn:'#a9d67c',brn:'#b27a4c',lbrn:'#d8a468',blu:'#4f74d6',pur:'#9a6cc9',lpur:'#cdb0e6',dred:'#e0564a'}};
/* 和紙の繊維、金の雲、星空は絵の下に敷く */
/* 背景の模様は札の絵より淡くして、短冊や月の形を残す。 */
Object.assign(HS,{
 onyx:{ribbonInk:'#1d0a13',pap:'#141217',rim:'#edc16c',grn:'#529675',dgrn:'#397858',brn:'#c29559',ink:'#77644b',blu:'#6587ee',pur:'#ad86d7',lpur:'#e6b9ff'},
 frost:{pap:'#e9faff',rim:'#39719f',grn:'#227582',dgrn:'#124666',lgrn:'#67afbd',blu:'#114dba',brn:'#364c73'},
 ember:{ribbonInk:'#1d0a13',pap:'#410f1e',rim:'#ffb252',grn:'#7d9944',dgrn:'#527643',brn:'#db8e47',red:'#ff5430',pur:'#b178da',blu:'#568fff',ink:'#d39557'},
 pulse:{ribbonInk:'#1d0a13',pap:'#100c2c',rim:'#59eaff',grn:'#19bfaa',dgrn:'#19827d',brn:'#eb96c5',lgrn:'#87ffce',blu:'#687cff',pur:'#ce5cff',lpur:'#f390ff',red:'#ff376b',ink:'#8184d9'}
});
function pattern(h){
 const tile=h===HS.onyx?'<path d="M0 0L15 26 30 0ZM0 0L30 26M30 0L0 26M15 0V26"/>':
   h===HS.frost?'<path d="M0 26a15 15 0 0 1 30 0M4 26a11 11 0 0 1 22 0M8 26a7 7 0 0 1 14 0M0 13a13 13 0 0 0 13-13M17 0a13 13 0 0 0 13 13"/>':
   h===HS.ember?'<path d="M0 26Q8 16 15 0Q25 18 30 26M5 26Q12 22 15 13L23 26"/>':
   '<path d="M4 0V13L17 26M17 0V8L26 17V26"/><circle cx="4" cy="13" r="2"/>';
 return `<pattern id="tile" patternUnits="userSpaceOnUse" width="30" height="26"><g stroke="${h.rim}" fill="none" stroke-width=".9">${tile}</g></pattern><rect width="100" height="160" fill="url(#tile)" opacity=".24"/>`;
}
function ground(h,i){
 if([HS.onyx,HS.frost,HS.ember,HS.pulse].includes(h))return pattern(h);
 if(h===HS.yoko)return '';
 const night=h===HS.yoru;
 const colors=night?['#111333','#313769','#99617a']:h.kin?['#ad691e','#ffe082','#d99b36']:['#d1b487','#f9e7bf','#cda673'];
 const wash=`<linearGradient id="wash" x2="${night?0:.46}" y2="1">${colors.map((v,j)=>`<stop offset="${j/2}" stop-color="${v}"/>`).join('')}</linearGradient><rect width="100" height="160" fill="url(#wash)"/>`;
 if(h.old)return wash+`<g stroke="#764821" opacity=".24" stroke-width=".45">${R(160,j=>`<path d="M${(j*43+i)%101} ${j*97%160}l${2+j%6} ${j%5-2}"/>`)}</g>`;
 const mist=`<g fill="none" stroke="${night?'#edb576':'#fff3ac'}" stroke-width="4" stroke-linecap="round" opacity="${night?.27:.57}"><path d="M0 32H28M0 38H48M10 44H36M69 82H100M52 88H100M65 94H89M0 122H42M8 128H28"/></g>`;
 if(h.kin)return wash+mist+`<g fill="none" stroke="#92511c" stroke-width=".6" opacity=".36">${R(8,j=>`<path d="M0 ${18*j+8}Q20 ${18*j-3} 50 ${18*j+8}T100 ${18*j+8}"/>`)}</g>`;
 return wash+mist+R(64,j=>c((j*43+i)%101,j*97%148,.35+j%3*.26,'#ffebb1'))+
 [[18,17],[78,63],[44,100],[90,27]].map(([x,y])=>g(`translate(${x} ${y})`,p('M0-6Q1-1 4 0Q1 1 0 6Q-1 1-4 0Q-1-1 0-6','#ffe495'))).join('');
}
FD.hanaSvg=(i,sk)=>{const h=HS[sk]||HS.yoko;Object.assign(C,h);try{return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 160" width="200" height="320"><clipPath id="k${i}"><rect width="100" height="160" rx="2"/></clipPath>${h.old?'<defs><radialGradient id="od" cx=".5" cy=".5" r=".8"><stop offset=".5" stop-color="#7a4c1a" stop-opacity="0"/><stop offset="1" stop-color="#7a4c1a" stop-opacity=".45"/></radialGradient></defs>':''}<g clip-path="url(#k${i})"><rect width="100" height="160" fill="${h.sky&&h.sky[i]||C.pap}"/>${ground(h,i)}${h.kin?`<g fill="#fff3bf" opacity=".5">${R(26,j=>`<path d="M${j*37%100} ${j*61%160}l${3+j%4} ${1+j%3}l${-1-j%3} ${3+j%3}l${-3-j%2} ${-2}Z"/>`)}</g>`:''}${uid(cards[i](),i)}${h.old?'<rect width="100" height="160" fill="url(#od)"/>':''}</g><rect x="1.5" y="1.5" width="97" height="157" rx="1.5" fill="none" stroke="${h.rim||'#7e1f1c'}" stroke-width="3"/></svg>`}finally{for(const k in h)if(k in BASE)C[k]=BASE[k];else delete C[k]}};
})();
