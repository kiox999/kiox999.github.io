/* 着せ替えの品ぞろえと、裏の柄。std は cards/ の画像。裏の柄はトランプと花札で共通（大きさだけ変える） */
(function(){
'use strict';
const FD=globalThis.FD,R=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),n1=v=>(+v).toFixed(1).replace(/\.0$/,'');
const pol=(x,y,r,a)=>[x+r*Math.cos(a*Math.PI/180),y+r*Math.sin(a*Math.PI/180)];
/* 柄：b=地 l=線 e=ふちの線 d(高さ)=中身 */
const brass="#edca82";
const BK={
 cas:{b:'#4a1d57',e:'#c79bd6',d:H=>`<g stroke="#6f3a80" stroke-width="1.3" fill="none">${R(22,i=>`<path d="M${-60+i*12} 5L${-60+i*12+H} ${H+5}M${160-i*12} 5L${160-i*12-H} ${H+5}"/>`)}</g><circle cx="50" cy="${H/2}" r="21" fill="#4a1d57" stroke="#c79bd6" stroke-width="1.2"/>${FD.berry(50,H/2+1,.72)}`},
 seig:{b:'#1c3f73',e:'#cfe0f2',d:H=>`<g fill="#1c3f73" stroke="#dbe8f5" stroke-width="1.1">${R(Math.ceil(H/9)+3,j=>R(6,i=>{const x=i*24+(j%2)*12-12,y=j*9;return[12,8.4,4.8].map(r=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}))}</g>`},
 asa:{b:'#a8342a',e:'#ffe3c4',d:H=>{const a=20,h=a*Math.sqrt(3)/2;let s='';for(let j=-1;j*h<H+h;j++)for(let i=-1;i<7;i++){const x=i*a+(j&1?a/2:0),y=j*h,A=[x,y],B=[x+a,y],C=[x+a/2,y+h],D=[x-a/2,y+h];[[A,B,C],[A,C,D]].forEach(t=>{const g=[(t[0][0]+t[1][0]+t[2][0])/3,(t[0][1]+t[1][1]+t[2][1])/3];s+=`M${t.map(p=>n1(p[0])+' '+n1(p[1])).join('L')}Z`+t.map(p=>`M${n1(p[0])} ${n1(p[1])}L${n1(g[0])} ${n1(g[1])}`).join('')})}return`<path d="${s}" fill="none" stroke="#ffd9b0" stroke-width=".95" stroke-linejoin="round"/>`}},
 ichi:{b:'#1f2a26',e:'#9fd0b3',d:H=>`<g fill="#2f8a63">${R(Math.ceil(H/14)+1,j=>R(4,i=>`<rect x="${i*28+(j%2)*14+1}" y="${j*14}" width="14" height="14"/>`))}</g>`},
 yaba:{b:'#5b2f78',e:'#efe2f7',d:H=>`<g fill="#efe2f7">${R(5,i=>R(Math.ceil(H/34)+2,j=>{const x=i*20,y=j*34-34+(i%2)*17;return`<path d="M${x} ${y}L${x+9.4} ${y+9}V${y+26}L${x} ${y+17}Z"/><path d="M${x+20} ${y}L${x+10.6} ${y+9}V${y+26}L${x+20} ${y+17}Z"/>`}))}</g>`},
 kara:{b:'#1c5a3b',e:'#eaf4e2',d:H=>`<g fill="none" stroke="#eaf4e2" stroke-width="2.1" stroke-linecap="round">${R(6,j=>R(4,i=>{const x=i*36+(j%2)*18-4,y=j*31+6;return`<g transform="translate(${x} ${y})${(i+j)%2?' scale(-1 1)':''}"><path d="M-15 12C-8 14 2 13 6 6C9 0 5 -7 -1 -7C-7 -7 -9 0 -5 3C-2 5 1 3 0 0"/><path d="M6 6C10 12 17 12 20 8"/><path d="M-11 13C-12 18 -9 21 -6 20"/></g>`}))}</g>`},
 ecg:{b:'#07140f',e:'#2f7a55',d:H=>`<g stroke="#12402c" stroke-width=".7">${R(21,i=>`<path d="M${i*5} 0V${H}"/>`)}${R(Math.ceil(H/5),i=>`<path d="M0 ${i*5+1}H100"/>`)}</g><g fill="none" stroke="#46f0a0" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${[.2,.5,.8].map(k=>`<path d="M0 0H8Q11 -5 14 0H18L20 3L23.5 -20L27 7L29 0H36Q41 -8 46 0H56Q59 -5 62 0H66L68 3L71.5 -20L75 7L77 0H84Q89 -8 94 0H100" transform="translate(${n1(k*30-6)} ${n1(H*k+5)})"/><path d="M-20 ${n1(H*k+5)}H${n1(k*30-5)}"/>`).join('')}</g>`},
 kasi:{b:'#2b1433',e:'#f6b26b',d:H=>{const y=H/2;return`<g fill="#3a1d45">${R(9,j=>R(6,i=>`<circle cx="${i*20+(j%2)*10}" cy="${j*20}" r="3.2"/>`))}</g><defs><linearGradient id="ko" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb347"/><stop offset=".45" stop-color="#f27a3c"/><stop offset="1" stop-color="#8a1f55"/></linearGradient></defs><circle cx="50" cy="${y}" r="39" fill="#2b1433" stroke="#f6b26b" stroke-width="1.4"/><path d="M33 ${y-20}H67L62.5 ${y+27}H37.5Z" fill="url(#ko)"/><path d="M31 ${y-27}H69L63 ${y+30}H37Z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><rect x="38" y="${y-14}" width="11" height="11" rx="2" fill="#fff" opacity=".45" transform="rotate(-12 43 ${y-9})"/><rect x="50" y="${y-3}" width="11" height="11" rx="2" fill="#fff" opacity=".32" transform="rotate(15 55 ${y+2})"/><path d="M58 ${y-8}L70 ${y-38}" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="33" cy="${y-28}" r="9.5" fill="#ffd27a" stroke="#f08a2c" stroke-width="2.4"/><path d="M33 ${y-35}V${y-21}M26 ${y-28}H40M28 ${y-33}L38 ${y-23}M38 ${y-33}L28 ${y-23}" stroke="#f08a2c" stroke-width="1"/>`}},
 yoi:{b:'#201533',e:brass},neko:{b:'#17132e',e:brass},kin:{b:'#c18a31',e:'#5e291d'}
};
/* 札の大きさに合わせて中央の絵と上下の飾りを別々に配置する */
const grad=(id,...colors)=>`<linearGradient id="${id}" x2="0" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const star=(x,y,k)=>`<path transform="translate(${x} ${y}) scale(${k})" fill="#fff1b3" d="M0-5Q.5-.5 4 0Q.5.5 0 5Q-.5.5-4 0Q-.5-.5 0-5"/>`;
const sky=R(36,i=>`<circle cx="${i*43%100}" cy="${i*29%94-64}" r="${.35+i%3*.2}" fill="#fff3d0"/>`)+star(28,-33,1)+star(75,-42,.7)+star(82,-17,.9);
const roofs=(y,c)=>`<g fill="${c}">${R(7,i=>`<path transform="translate(${i*17-7} ${y+i*7%11})" d="M0 0L10-7 20 0H18V60H2V0Z"/>`)} </g>`;
const petals=(n,shape)=>R(n,i=>`<path d="${shape}" transform="rotate(${360*i/n})"/>`);
const scroll=`<path d="M-32 0H-13L-9 4H-4L0 8L4 4H9L13 0H32M-37 5V14L-29 6H-17M37 5V14L29 6H17" stroke="${brass}" fill="none"/>${star(0,1,.9)}`;
const plate=(H,art)=>`<g transform="translate(50 13)">${scroll}</g><g transform="translate(50 ${H-13}) rotate(180)">${scroll}</g><g transform="translate(50 ${H/2})">${art}</g>`;
const lantern=(x,y,r,c)=>`<g transform="translate(${x} ${y}) scale(${r})">
 <path d="M0-90V-13" stroke="#211629" stroke-width="1.6"/><circle r="29" fill="url(#glow)"/>
 <path d="M-6-17H6V17H-6Z" fill="#17111d"/><ellipse rx="12" ry="14" fill="${c}"/>
 <path d="M-9-9Q0-7 9-9M-11-5Q0-3 11-5M-12 0Q0 2 12 0M-11 5Q0 7 11 5M-9 9Q0 11 9 9" stroke="#9f3229" opacity=".62" fill="none"/>
 <path d="M0 17V25M-1 21V25M1 21V25" stroke="#efaf55"/></g>`;
const deluxe={
 neko:grad('sky','#101533','#39408b','#ce7777')+sky+
 `<circle cx="50" cy="-6" r="32" fill="#ffe599"/><circle cx="50" cy="-6" r="35" fill="none" stroke="#ffe599" stroke-width=".6"/>
 ${roofs(16,'#623e65')}${roofs(24,'#322441')}
 <path fill="#100e22" d="M0 43L100 32V90H0Z"/>
 <path stroke="#efb467" stroke-width="1.2" d="M0 43L100 32"/>
 <path d="M38 39Q33 32 42 13L43 6Q35 1 38-14L46-8Q52-10 56-8L64-15Q66-5 64 1Q63 5 57 7Q56 14 63 24Q68 35 62 37Z" fill="#100e22"/>
 <path d="M59 33C81 38 76 55 56 51S25 45 29 54" stroke="#100e22" stroke-width="5" fill="none" stroke-linecap="round"/>
 <path d="M43 9Q50 12 58 9" fill="none" stroke="#f34531" stroke-width="3"/><circle cx="50" cy="13" r="2.5" fill="#ffcf56"/>
 <path d="M41-3L48-1Q46 4 41-3M60-3L53-1Q55 4 60-3" fill="#f9e598"/>`+
 R(12,i=>`<g transform="translate(${i%2?84-i%5*4:16+i%5*4} ${i*23%118-58}) scale(${.48+i%3*.21})" fill="${i%3?'#ff9da2':'#fff0d6'}">${petals(5,'M0 0Q-5-5-1-7L0-6 1-7Q5-5 0 0')}</g>`),
 yoi:grad('sky','#101128','#462052','#d34b2d')+sky+roofs(24,'#552137')+roofs(36,'#1b1129')+
 `<radialGradient id="glow"><stop stop-color="#ffd376" stop-opacity=".95"/><stop offset="1" stop-color="#fb4520" stop-opacity="0"/></radialGradient>
 <path d="M0-49Q39-22 100-51M0-39Q59-13 100-36" fill="none" stroke="#151023" stroke-width="2"/>
 ${lantern(20,-27,.68,'#ff6437')}${lantern(79,-24,.8,'#ffdd8b')}${lantern(25,11,.68,'#ffe6b4')}${lantern(77,17,.63,'#ff4b2c')}${lantern(50,-1,1.55,'#ff4b23')}
 <g transform="translate(50 0)" fill="#ffeaac">${petals(5,'M0 0Q-7-7-1-10L0-8 1-10Q7-7 0 0')}</g>`+
 R(13,i=>`<rect x="${i*7+5}" y="${42+i*7%9}" width="3" height="5" fill="#ffc269"/>`),
 kin:grad('sky','#9e581a','#ffdd82','#d99b3c','#ffe597','#975214')+
 `<g transform="translate(50 0)" stroke="#9c5e20" stroke-width=".7" fill="none">${petals(32,'M0 0L-5-85 5-85Z')}
 <circle r="35" fill="#3c1521" stroke="#fff0ac" stroke-width="2"/><circle r="31" stroke="#e9b65e"/>
 <g fill="#ce8229">${petals(16,'M0 0Q-9-29 0-29Q9-29 0 0')}</g><g fill="#ffe493" transform="rotate(11.25)">${petals(16,'M0 0Q-8-26 0-26Q8-26 0 0')}</g>
 <circle r="6" fill="#ffe9a9"/><circle r="4" fill="#a64723"/></g>`+
 R(60,i=>`<rect x="${i*37%101}" y="${i*53%142-71}" width="${1+i%4}" height="2" opacity=".45" fill="#fff7c4"/>`),
};
FD.backSvg=(h,k)=>{const H=h?160:142,b=BK[k]||BK.cas,w=h?0:6;
  return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 ${H}" width="200" height="${H*2}"><clipPath id="bk"><rect x="${w}" y="${w}" width="${100-w*2}" height="${H-w*2}" rx="${h?2:4}"/></clipPath>${h?'':`<rect x=".7" y=".7" width="98.6" height="${H-1.4}" rx="7.5" fill="#fffdf8" stroke="#cfc8bb" stroke-width="1.4"/>`}<g clip-path="url(#bk)"><rect width="100" height="${H}" fill="${b.b}"/>${deluxe[k]?`<g transform="translate(0 ${H/2})"><rect y="-80" width="100" height="160" fill="url(#sky)"/>${deluxe[k]}</g>`:['cas','kasi','ecg'].includes(k)?plate(H,'')+b.d(H):b.d(H)}${h?`<rect x="1.5" y="1.5" width="97" height="${H-3}" rx="2" fill="none" stroke="${b.b}" stroke-width="7"/>`:''}</g><rect x="${h?5:9}" y="${h?5:9}" width="${h?90:82}" height="${H-(h?10:18)}" rx="${h?3:2}" fill="none" stroke="${b.e}" stroke-width="1.1"/></svg>`};
/* 品ぞろえ：[番号, 名前, カシス]。番号は記録に残るので変えない */
FD.SKINS={
 b:[['std','いつもの柄',0],['cas','カシス',0],['seig','青海波',100],['asa','麻の葉',100],['ichi','市松',100],['yaba','矢絣',100],['kara','唐草',150],['ecg','心電図',150],['kasi','カシオレ',200],['yoi','宵の提灯',200],['neko','黒猫と月',250],['kin','金箔',300]],
 t:[['std','伝統の札',0],['yoko','横丁の札',0],['four','4色',0],['big','大きな文字',0],['koshi','古びた紙',150],['kin','金ぶち',200],['yoru','夜',300]],
 h:[['std','伝統の札',0],['yoko','横丁の札',0],['koshi','古びた紙',150],['yoru','夜',300],['kin','金地',300]],
 d:[['std','いつもの卓',0],['sumi','墨',0],['beni','緋毛氈',100],['kon','紺',100],['tata','畳',150],['ki','木の台',150],['yoi','宵の横丁',250]]};
/* 新作。購入キーは既存の柄と共用しない。 */
const prints=[
 ['ryu','黒金龍',0],['tora','雪の白虎',150],['hi','焔の鳳凰',200],
 ['suija','翡翠の蛇',150],['kabuto','戦鬼',200],['kitsune','桜狐',100],
 ['karasu','日輪の烏',100],['nami','月下の波',100],['wolf','電脳狼',0],
 ['ageha','紫電蝶',150],['neon','極彩都市',150],['rose','薔薇髑髏',200]
];
FD.prints=new Set(prints.map(x=>x[0]));
const faces=[['onyx','黒曜',0],['frost','氷華',100],['ember','紅蓮',150],['pulse','電光',0]];
const desks=[['dragon','龍の間',0],['surge','月波',100],['sun','赤い日輪',150],
 ['reign','焔舞',150],['city','電脳街',0],['violet','幻蝶',100]];
// 以前からの柄は並び順を保ち、新作を先頭にまとめる。
FD.SKINS.b.unshift(...prints);
FD.SKINS.t.unshift(...faces);
FD.SKINS.h.unshift(...faces);
FD.SKINS.d.unshift(...desks);
})();
