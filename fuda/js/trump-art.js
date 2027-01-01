/* トランプの絵。数字の輪郭は glyphs.js、絵札はこのファイルの図形だけで描く（100×142） */
(function(){
'use strict';
const FD=globalThis.FD=globalThis.FD||{},G=FD.glyphs;
const INK='#1f1d2b',RED='#cc2b2b',PAP='#fffdf8';
/* 着せ替え：地・縁・スート4色・絵札の地 */
const STD={pap:PAP,rim:'#cfc8bb',c:[INK,RED,RED,INK],cb:['#eeeaf4','#fdeeda']},SK={yoko:STD,
 four:{...STD,c:[INK,RED,'#1b5fc4','#14803f']},big:{...STD,big:1},
 koshi:{pap:'#ecdcb6',rim:'#a98d58',c:['#33261c','#a3301f','#a3301f','#33261c'],cb:['#e3d2a8','#f0dcae'],old:1},
 kin:{...STD,pap:'#fffaf0',rim:'#b98a22',cb:['#f3eefa','#fdeeda'],kin:1},
 yoru:{pap:'#1d1b30',rim:'#5d5785',c:['#f1eefc','#ff7a70','#ff7a70','#f1eefc'],cb:['#34305a','#4c2b3e']}};
let T=STD;
const YEL='#f0b92b',SKIN='#f6d9bd';
const f=v=>(+v).toFixed(2).replace(/\.?0+$/,'');
/* スートの形：中心(0,0)、およそ ±10 */
const S=[
 'M0 -10C3 -5 10 -2 10 4C10 8.6 4.6 10 1.6 6.4C1.8 8.4 2.8 9.6 4.4 10.4H-4.4C-2.8 9.6 -1.8 8.4 -1.6 6.4C-4.6 10 -10 8.6 -10 4C-10 -2 -3 -5 0 -10Z',
 'M0 10C-3 5.6 -10 1.6 -10 -4C-10 -8 -7 -9.8 -4.8 -9.8C-2.4 -9.8 -.8 -8.4 0 -6.4C.8 -8.4 2.4 -9.8 4.8 -9.8C7 -9.8 10 -8 10 -4C10 1.6 3 5.6 0 10Z',
 'M0 -10.6Q3.4 -4.4 8 0Q3.4 4.4 0 10.6Q-3.4 4.4 -8 0Q-3.4 -4.4 0 -10.6Z',
 'M0 -10A4.7 4.7 0 0 1 3.5 -2.2A4.7 4.7 0 1 1 1.5 5.4C1.8 8 2.8 9.6 4.4 10.4H-4.4C-2.8 9.6 -1.8 8 -1.5 5.4A4.7 4.7 0 1 1 -3.5 -2.2A4.7 4.7 0 0 1 0 -10Z'];
const col=s=>T.c[s];
const pip=(s,x,y,k,rot,c)=>`<path d="${S[s]}" fill="${c||col(s)}" transform="translate(${f(x)} ${f(y)})${rot?' rotate(180)':''} scale(${f(k)})"/>`;
function word(t,h,c){ // 左上そろえで高さ h
  const q=h/72;let x=0,s='';[...t].forEach(ch=>{const g=G['z'+ch];s+=`<path d="${g.d}" transform="translate(${f(x-g.x0*q)} ${f(h)}) scale(${q.toFixed(3)})" fill="${c}"/>`;x+=(g.x1-g.x0)*q+h*.05});
  return {s,w:x-h*.05};
}
const RK=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
function corner(s,r){if(T.big){const w=word(RK[r],40,col(s)),k=r===10?.66:1;return`<g transform="translate(${f(Math.max(4,21-w.w*k/2))} 8) scale(${k} 1)">${w.s}</g>`+pip(s,20,66,1.35)}
  const w=word(RK[r],28,col(s)),k=r===10?.82:1;
  const one=`<g transform="translate(${f(Math.max(4,16.8-w.w*k/2))} 7) scale(${k} 1)">${w.s}</g>`+pip(s,16.5,50,1);
  return one}
const X=[44,62,80],Y=[27,43,49.6,71,92.4,99,115];
const P={2:[[1,0],[1,6]],3:[[1,0],[1,3],[1,6]],4:[[0,0],[2,0],[0,6],[2,6]],5:[[0,0],[2,0],[1,3],[0,6],[2,6]],6:[[0,0],[2,0],[0,3],[2,3],[0,6],[2,6]],
 7:[[0,0],[2,0],[1,1.25],[0,3],[2,3],[0,6],[2,6]],8:[[0,0],[2,0],[1,1.25],[0,3],[2,3],[1,4.75],[0,6],[2,6]],9:[[0,0],[2,0],[0,2],[2,2],[1,3],[0,4],[2,4],[0,6],[2,6]],10:[[0,0],[2,0],[1,1],[0,2],[2,2],[0,4],[2,4],[1,5],[0,6],[2,6]]};
const yy=v=>v===1.25?49:v===4.75?93:v===1?41.5:v===5?100.5:[27,0,56.3,71,85.7,0,115][v];
/* 絵札：上半身を描いて180度まわす。衣の色はスートで変える */
const DR=[['#4b2a63','#8f63b3',YEL],['#a8232b','#e0604f',YEL],['#c9601a','#f0a43a','#2c6a68'],['#1f5a48','#4f9a78',YEL]];
function court(s,r){
  const [a,b,g]=DR[s],hair=['#2a2230','#7a4526','#b87b2a','#3a2a24'][s];let u='';
  // 衣
  u+=`<path d="M24 71V66C25 55 34 50 43 49H57C66 50 75 55 76 66V71Z" fill="${a}"/><path d="M43 49L50 71L57 49Z" fill="${g}"/><path d="M39 50L47 71H40L31 54ZM61 50L53 71H60L69 54Z" fill="${b}"/>`;
  for(let i=0;i<3;i++)u+=`<circle cx="${29.5+i*1.6}" cy="${61+i*4.4}" r="1.5" fill="${g}"/><circle cx="${70.5-i*1.6}" cy="${61+i*4.4}" r="1.5" fill="${g}"/>`;
  if(r===13){ // K：ひげと冠、剣
    u+=`<path d="M36 34C34 46 40 54 50 54C60 54 66 46 64 34Z" fill="${hair}"/><ellipse cx="50" cy="36.5" rx="9.6" ry="10.6" fill="${SKIN}"/><path d="M40 39Q45 42 50 40.4Q55 42 60 39Q61 53 50 55Q39 53 40 39Z" fill="${hair}"/><path d="M47.4 44.4Q50 46 52.6 44.4" stroke="#fff" stroke-width="1.3" fill="none"/>
    <path d="M37 28L34.6 13L42.6 20L50 10.6L57.4 20L65.4 13L63 28Q50 24 37 28Z" fill="${YEL}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/><circle cx="34.6" cy="13" r="2" fill="${a}"/><circle cx="50" cy="10.6" r="2.2" fill="${a}"/><circle cx="65.4" cy="13" r="2" fill="${a}"/><path d="M38.4 25.4Q50 21.8 61.6 25.4" stroke="${a}" stroke-width="1.7" fill="none"/>
    <path d="M72 71L72 29L74.4 24L76.8 29V71Z" fill="#dfe4ea" stroke="${INK}" stroke-width="1"/><path d="M68 60H80.6" stroke="${g}" stroke-width="3.4" stroke-linecap="round"/>`;
  }else if(r===12){ // Q：長い髪と冠、花
    u+=`<path d="M35 32C32 48 35 56 39 60C43 55 42 50 41 44H59C58 50 57 55 61 60C65 56 68 48 65 32C62 20 38 20 35 32Z" fill="${hair}"/><ellipse cx="50" cy="37.5" rx="9.4" ry="10.8" fill="${SKIN}"/><path d="M40 35Q42 26 50 26.4Q58 26 60 35Q55 30.6 50 30.6Q45 30.6 40 35Z" fill="${hair}"/><path d="M47.8 43.6Q50 45.2 52.2 43.6Q50 42.6 47.8 43.6Z" fill="${RED}" stroke="${RED}" stroke-width=".9"/><circle cx="43.6" cy="41" r="1.5" fill="#f0a79a"/><circle cx="56.4" cy="41" r="1.5" fill="#f0a79a"/>
    <path d="M39 25.4L38 16L44 20.6L50 12L56 20.6L62 16L61 25.4Q50 21.4 39 25.4Z" fill="${YEL}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/><circle cx="50" cy="19.6" r="2" fill="${a}"/><path d="M42 51Q50 58 58 51" stroke="#fff" stroke-width="1.5" fill="none" stroke-dasharray=".1 2.6" stroke-linecap="round"/>
    <path d="M27 70Q26 58 28 48" stroke="#2c6a48" stroke-width="1.6" fill="none"/>`+[0,1,2,3,4].map(i=>`<circle cx="${f(28+4*Math.cos(i*1.257-1.57))}" cy="${f(43+4*Math.sin(i*1.257-1.57))}" r="3" fill="${s===1||s===2?'#fff':b}" stroke="${a}" stroke-width=".8"/>`).join('')+`<circle cx="28" cy="43" r="2.1" fill="${YEL}"/>`;
  }else{ // J：羽根帽子と槍
    u+=`<path d="M38 32C36 44 38 49 42 50H58C62 49 64 44 62 32Z" fill="${hair}"/><ellipse cx="50" cy="38" rx="9.4" ry="10.4" fill="${SKIN}"/><path d="M40.4 36Q43 31 50 32Q57 31 59.6 36L60 29H40Z" fill="${hair}"/><path d="M47.4 44Q50 45.6 52.6 44" stroke="${INK}" stroke-width="1.1" fill="none" stroke-linecap="round"/>
    <path d="M35 29Q34 17 47 17Q62 15 66 28Q50 24.6 35 29Z" fill="${a}" stroke="${INK}" stroke-width="1.1"/><path d="M36.6 28.4Q50 24.4 64.6 27.6" stroke="${g}" stroke-width="2.4" fill="none"/><path d="M58 20Q66 8 79 13Q75 16 76 19Q71 19 70 23Q64 22 58 20Z" fill="${b}" stroke="${INK}" stroke-width=".9"/>
    <path d="M27 71V33" stroke="#8a5a2c" stroke-width="2.4"/><path d="M27 22L31 34H23Z" fill="#dfe4ea" stroke="${INK}" stroke-width="1"/><path d="M23.6 37H30.4" stroke="${g}" stroke-width="2.4" stroke-linecap="round"/>`;
  }
  u+=`<circle cx="45.8" cy="${r===13?35.6:37.2}" r="1.15" fill="${INK}"/><circle cx="54.2" cy="${r===13?35.6:37.2}" r="1.15" fill="${INK}"/>`;
  return `<clipPath id="ct"><rect x="24" y="8" width="58" height="63"/></clipPath><rect x="27" y="10" width="46" height="122" rx="3" fill="${T.cb[s===1||s===2?1:0]}" stroke="${col(s)}" stroke-width=".9"/><g clip-path="url(#ct)">${u}</g><g transform="rotate(180 50 71)"><g clip-path="url(#ct)">${u}</g></g><path d="M27 71H73" stroke="${g}" stroke-width="2"/>`;
}
const berry=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 -14C2 -22 9 -25 15 -24C13 -18 8 -14 0 -14Z" fill="#4f9a55"/><path d="M0 -8V-18" stroke="#3a6a3a" stroke-width="2.4" stroke-linecap="round"/>${[[-9,2],[9,2],[0,-7],[0,11]].map(([a,b],i)=>`<circle cx="${a}" cy="${b}" r="9.4" fill="${i%2?'#7b2d8e':'#8f3ba4'}"/><circle cx="${a-3}" cy="${b-3}" r="2.2" fill="#fff" opacity=".6"/>`).join('')}</g>`;
function joker(n){ // 道化帽をかぶったカシス
  const c=T===SK.yoru?(n?'#f1eefc':'#d59be6'):n?INK:'#7b2d8e';
  const JL=['M10 0V9Q10 14 5 14Q0 14 0 9','M5.5 0Q11 0 11 7Q11 14 5.5 14Q0 14 0 7Q0 0 5.5 0Z','M0 0V14M9.5 0L0 8M3.4 5.4L10 14','M9 0H0V14H9.4M0 6.8H7.6','M0 14V0H5.6Q9.6 0 9.6 4Q9.6 8 5.6 8H0M5 8L10 14'];
  const one=`<g transform="translate(9 9)" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="square">${JL.map((d,i)=>`<path d="${d}" transform="translate(0 ${i*18.6}) scale(.92)"/>`).join('')}</g>`;
  return one+`<g transform="translate(59 80) scale(1.12)">
   <path d="M-23 -4C-30 -22 -26 -36 -14 -38C-9 -34 -8 -26 -8 -20C-6 -34 -2 -44 4 -46C9 -40 10 -30 9 -20C14 -30 20 -34 27 -32C28 -22 26 -12 22 -4Z" fill="${n?'#3c3950':'#e5583a'}"/><path d="M-8 -20C-6 -34 -2 -44 4 -46C9 -40 10 -30 9 -20L6 -4H-6Z" fill="${n?'#77738c':YEL}"/><circle cx="-14" cy="-38" r="3.6" fill="${YEL}" stroke="${INK}" stroke-width="1"/><circle cx="4" cy="-46" r="3.6" fill="${YEL}" stroke="${INK}" stroke-width="1"/><circle cx="27" cy="-32" r="3.6" fill="${YEL}" stroke="${INK}" stroke-width="1"/>
   ${[[-13,8],[13,8],[0,22],[0,4]].map(([a,b],i)=>`<circle cx="${a}" cy="${b}" r="14" fill="${n?(i%2?'#4a465c':'#5d586f'):(i%2?'#7b2d8e':'#8f3ba4')}"/>`).join('')}<circle cx="-18" cy="3" r="3" fill="#fff" opacity=".55"/><circle cx="8" cy="3" r="3" fill="#fff" opacity=".4"/>
   <circle cx="-6.4" cy="9" r="3.2" fill="#fff"/><circle cx="6.4" cy="9" r="3.2" fill="#fff"/><circle cx="-5.6" cy="9.4" r="1.6" fill="${INK}"/><circle cx="7.2" cy="9.4" r="1.6" fill="${INK}"/><path d="M-9 16Q0 27 9 16Q0 20 -9 16Z" fill="#fff"/><circle cx="-12" cy="15" r="2.4" fill="#f29ab0" opacity=".8"/><circle cx="12" cy="15" r="2.4" fill="#f29ab0" opacity=".8"/></g>`;
}
const wrap=(s,i)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 142" width="200" height="284">${T.old?'<defs><radialGradient id="od" cx=".5" cy=".45" r=".78"><stop offset=".55" stop-color="#8a5f22" stop-opacity="0"/><stop offset="1" stop-color="#8a5f22" stop-opacity=".42"/></radialGradient></defs>':''}<rect x=".7" y=".7" width="98.6" height="140.6" rx="7.5" fill="${T.pap}" stroke="${T.rim}" stroke-width="1.4"/>${T.old?'<rect x="1" y="1" width="98" height="140" rx="7" fill="url(#od)"/>':''}${T.kin?'<rect x="1.8" y="1.8" width="96.4" height="138.4" rx="6.4" fill="none" stroke="#c9992e" stroke-width="3"/><rect x="1.2" y="1.2" width="97.6" height="139.6" rx="7" fill="none" stroke="#f2d98a" stroke-width=".9"/>':''}${s.replace(/"ct"/g,`"ct${i}"`).replace(/#ct\)/g,`#ct${i})`)}</svg>`;
/* 古紙は銅版、金ぶちは菱形、夜は星の飾り。上下どちらからでも読めるようにする。 */
function engraved(s,r){
 const night=T===SK.yoru,edge=T.old?'#876134':night?'#dcb777':'#b07b22';
 const pair=x=>x+`<g transform="rotate(180 50 71)">${x}</g>`;
 const tone=col(s),w=word(RK[r],20,tone);
 const index=`<g transform="translate(13 8) scale(${Math.min(1,19/w.w)} 1) translate(${-w.w/2} 0)">${w.s}</g>`+pip(s,13,40,.86);
 const bar=`<g fill="none" stroke="${edge}" stroke-width=".85">
  <path d="M5 54V126L16 137H75M9 58V118L24 133H65"/>
  <path d="M5 94Q12 104 12 117Q25 118 34 137M5 75L13 85 5 95"/>
  <path d="M5 125H17V137M5 109Q18 117 19 125Q26 125 34 137"/>
 </g><path d="M8 79L11 85 8 91 6 85ZM10 130L14 127 18 130 14 134Z" fill="${edge}"/>`;
 const stars=night?Array.from({length:45},(_,j)=>`<circle cx="${(j*47)%90+5}" cy="${(j*31)%128+6}" r="${j%3*.26+.32}" fill="#ffda85" opacity=".6"/>`).join(''):'';
 const field=night?'<radialGradient id="velvet"><stop stop-color="#353365"/><stop offset="1" stop-color="#100f23"/></radialGradient><rect x="1" y="1" width="98" height="140" rx="7" fill="url(#velvet)"/>':'';
 let art;
 if(r>10){
   art=`<path d="M22 26L50 6 78 26V116L50 136 22 116Z" stroke="${edge}" fill="${night?'#23203a':T.old?'#d6ba86':'#f6dfaa'}"/>
    <g transform="translate(0 8.52) scale(1 .88)">${court(s,r)}</g>
    <path d="M26 71L50 60 74 71 50 82Z" fill="${T.pap}" stroke="${edge}" stroke-width="2"/>${pip(s,50,71,.68)}`;
 }else if(r===1){
   const filigree=Array.from({length:24},(_,j)=>`<path d="M0-18Q-8-25 0-32Q8-25 0-18" transform="rotate(${15*j})"/>`).join('');
   art=`<g transform="translate(50 71)" fill="none" stroke="${edge}" stroke-width=".85">${filigree}<circle r="23"/><circle r="21"/></g>${pip(s,50,71,1.72)}`;
 }else art=P[r].map(([x,y])=>pip(s,[34,50,66][x],yy(y),.91,yy(y)>71)).join('');
 return field+stars+pair(bar+index)+art;
}
/* 左上と右下は絵と重ねず、数札は通常の配列で描く。 */
const series={
 onyx:['#0d1014','#efc46d','#ffe29a','#ff655f',['karasu','suija','ryu']],
 frost:['#edf8fe','#4783a6','#0c365c','#bd163c',['nami','kitsune','tora']],
 ember:['#240911','#ffa359','#fff0bf','#ff6655',['rose','hi','kabuto']],
 pulse:['#0b0921','#6d78fc','#62efff','#ff60c6',['neon','ageha','wolf']]
};
function special(i,sk){
 const [base,line,black,red,art]=series[sk],s=i/13|0,r=i%13+1;
 const color=s===1||s===2?red:black;
 const both=part=>part+`<g transform="rotate(180 50 71)">${part}</g>`;
 const rank=word(RK[r],21,color);
 const idx=`<g transform="translate(14 8) scale(${Math.min(1,19/rank.w)} 1) translate(${-rank.w/2} 0)">${rank.s}</g>`+pip(s,14,41,.88,false,color);
 const decoration={
   onyx:'M5 54V124L18 137H71M9 110V133H31M5 84L12 92 5 100M11 116L26 131',
   frost:'M5 58L12 65 5 72V124L18 137H58L65 130 72 137M5 113L29 137M11 119L11 131H23',
   ember:'M6 57Q22 71 7 104Q24 92 11 77M6 89Q-2 135 52 136Q24 128 22 115Q19 129 39 131',
   pulse:'M6 55V74L14 82V106L6 114V136H33L41 128H59M6 80V101M31 136H64L71 129'
 }[sk];
 const frame=`<rect x="1.2" y="1.2" width="97.6" height="139.6" rx="6.8" fill="${base}" stroke="${line}" stroke-width="2.4"/>`+
 both(`<path d="${decoration}" fill="none" stroke="${line}" stroke-width="1" opacity=".72"/>`);
 let body;
 if(i>=52){
   const accent=i===52?red:black;
   body=both(`<text x="34" y="22" font-size="15" font-family="serif" letter-spacing="0" font-weight="bold" text-anchor="middle" fill="${accent}">JOKER</text>`)+
     `<circle cx="50" cy="71" r="33" stroke="${accent}" fill="${base}"/><g transform="translate(50 71) rotate(45)">${S.map((_,j)=>`<g transform="rotate(${j*90})">${pip(j,0,-18,.98,false,accent)}</g>`).join('')}</g>`;
 }else if(r>=11){
   body=both(idx)+`<image href="${FD.portraits[art[r-11]]}" x="25" y="22" width="50" height="98" preserveAspectRatio="xMidYMid slice"/><path d="M25 22H75V120H25Z" stroke="${line}" fill="none" stroke-width="1.5"/>`;
 }else if(r===1){
   const rays=Array.from({length:32},(_,j)=>`<path transform="rotate(${j*11.25})" d="M0-24L1.6-29 0-${j%2?31:36} -1.6-29Z"/>`).join('');
   body=both(idx)+`<g transform="translate(50 71)" fill="${line}">${rays}</g>`+pip(s,50,71,2.02,false,color);
 }else body=both(idx)+P[r].map(([x,y])=>pip(s,[35,50,65][x],yy(y),.86,yy(y)>71,color)).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 142" width="250" height="355">${frame}${body}</svg>`;
}
FD.trumpSvg=(i,sk)=>{if(Object.hasOwn(series,sk))return special(i,sk);T=SK[sk]||STD;try{
  if(i>=52)return wrap(joker(i-52),i);
  const s=i/13|0,r=i%13+1;let b='';
  if(T.old||T.kin||T===SK.yoru)return wrap(engraved(s,r),i);
  if(T.big)b=pip(s,64,94,2.9);
  else if(r===1)b=pip(s,s===0?57:58,80,s===0?3.3:2.8)+(s===0?`<g transform="translate(57 83)">${berry(0,0,.42)}</g>`:'');
  else if(r>10)b=`<g transform="translate(13 0)">${court(s,r)}</g>`;
  else b=P[r].map(([x,y])=>pip(s,X[x],yy(y),.86,yy(y)>71)).join('');
  return wrap(corner(s,r)+b,i)}finally{T=STD}};
FD.berry=berry;
FD.suitPath=S;
})();
