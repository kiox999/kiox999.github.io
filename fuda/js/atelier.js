/* 箔押しのシリーズ。記録済みの購入・選択を引き継ぐため、品番は維持する。 */
(function(){
'use strict';
const F=globalThis.FD;
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const path=d=>`<path d="${d}"/>`;
const group=(t,s)=>`<g transform="${t}">${s}</g>`;
const circle=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`;
const solid=s=>`<g fill="url(#foil)" stroke="none">${s}</g>`;
const star=(x,y,r)=>group(`translate(${x} ${y}) scale(${r})`,solid(path('M0-1Q.06-.07.78 0Q.06.07 0 1Q-.06.07-.78 0Q-.06-.07 0-1')));
const copies=(n,s)=>repeat(n,i=>group('rotate('+360*i/n+')',s));
const leaf=path('M0 0Q-8-6-2-16Q5-10 0 0ZM0 0L-2-12');
const fern=path('M-10 28Q7 5 5-21')+
 [[-6,21,-49],[-4,17,71],[0,10,-46],[2,4,64],[4,-4,-43],[5,-11,61],[5,-17,19]].map(([x,y,a],i)=>
 group(`translate(${x} ${y}) rotate(${a}) scale(${1-i*.05})`,i%3===1?solid(leaf):leaf)).join('');
const bloom=copies(5,path('M0 0C-5-3-9-12-1-10Q0-7 1-10C9-12 5-3 0 0Z'))+solid(circle(0,0,2));
const fan=path('M-28-5A38 38 0 0 1 28-5L9 13A12 12 0 0 0-9 13ZM-7 27L9 13M7 27L-9 13')+
 repeat(11,i=>group('rotate('+(-47+i*9.4)+' 0 21)',path('M0 21V-17')))+solid(circle(0,21,2));
const arch=repeat(4,i=>path(`M${-24+4*i} 23V-4a${24-4*i} ${24-4*i} 0 0 1 ${48-8*i} 0V23`));
const motifs={
 ryu:group('rotate(14)',fern)+solid(circle(-11,-4,2.1)+circle(-15,0,1.3)+circle(10,11,1.8)),
 wolf:solid(path('M-3-21A21 21 0 1 0 21 4A19 19 0 0 1-3-21'))+star(12,-10,6)+star(19,-18,3)+star(-1,0,2.6)+star(-15,-23,2.8),
 kitsune:group('translate(0 -3) scale(.88)',fan),
 nami:circle(0,0,26)+solid(circle(7,-11,6))+
   path('M-26 2Q-15-8-5 1T24 1M-23 11Q-7-3 5 6T24 8M-21 15Q-9 9 1 14T20 16M-15 21Q-6 17 4 21T14 22'),
 rose:group('translate(0 -6)',copies(7,path('M0 0C-23-12-3-28 5-16C13-4 3 0 0 0Z'))+solid(circle(0,0,3)))+
   path('M0 9Q-3 22 6 31M1 22Q-13 22-18 12Q-4 11 1 22Z')+group('translate(1 23) rotate(55)',solid(leaf)),
 tora:copies(6,path('M0 0V-24M-6-20L0-15 6-20M-5-13L0-9 5-13M-4-7L0-12 4-7'))+circle(0,0,5)+copies(6,solid(circle(0,-27,1.3))),
 suija:group('rotate(-24)',path('M0 26Q-5 11 0-1C-19 6-27-3-28-13Q-15-25-2-22L0-15 3-23Q20-24 28-11Q23 6 0-1')+
   repeat(12,i=>path(`M0-1Q${(i-5.5)*4} -7 ${(i-5.5)*4} ${-20+Math.abs(i-5.5)*1.45}`))),
 karasu:arch+solid(circle(0,-1,6))+path('M-27 23H27M-12 12Q-5 3 1 12T12 12M-12 17Q-5 8 1 17T12 17'),
 ageha:repeat(2,i=>group('scale('+(i?-1:1)+' 1)',path('M0 18Q4-1 0-10Q9-25 24-24Q29-5 10 0Q25 6 14 19Q5 24 0 0L22-21M0 0Q8 10 14 19M0-10Q0-20 7-26'))),
 kabuto:copies(4,path('M0 0L-5-6 0-30 5-6ZM0-30V-1'))+circle(0,0,18)+circle(0,0,20)+copies(4,group('rotate(45)',star(0,28,3))),
 neon:path('M-26 17L-6-10 8 7 15-3 26 17ZM-20 17L-6 0 1 9M-11-3L-6-1 -2-5')+solid(circle(10,-13,7))+path('M-18 22H18M-10 26H10'),
 hi:group('translate(-3 6) rotate(22) scale(1.55)',bloom)+group('translate(10 -15) scale(.69)',bloom)+solid(circle(-13,-12,1.6)+circle(14,18,2))
};
const backs=[
 ['ryu','オリーブ',0,'#183d35','gold'],['wolf','月の雫',0,'#1a2944','gold'],['kitsune','薄紅の扇',100,'#f3ded3','copper'],
 ['nami','水鏡',100,'#466784','silver'],['rose','山茶花',200,'#63293c','gold'],['tora','淡雪',150,'#e1e9e8','steel'],
 ['suija','銀杏',150,'#566956','gold'],['karasu','回廊',100,'#eadfc9','copper'],['ageha','蝶の羽',150,'#665973','silver'],
 ['kabuto','北極星',200,'#282831','gold'],['neon','山の端',150,'#bfcfc9','steel'],['hi','花便り',200,'#995755','gold']
];
const foils={
 gold:['#c9954d','#fff0bb','#d0a45c','#ffecac'],silver:['#c6cfdf','#fff','#abb9d3','#fff'],
 copper:['#84391f','#c27e4a','#914421','#b56c35'],steel:['#284054','#688195','#2d4557','#526776']
};
const gradient=k=>`<linearGradient id="foil" gradientUnits="userSpaceOnUse" x1="-22" y1="-18" x2="34" y2="21" spreadMethod="reflect">${foils[k].map((v,i)=>`<stop offset="${i/3}" stop-color="${v}"/>`).join('')}</linearGradient>`;
const colors=Object.fromEntries(backs.map(([key,,,paper,metal])=>[key,{paper,metal}]));
const originalBack=F.backSvg;
F.backSvg=(h,k)=>{
 if(!Object.hasOwn(colors,k))return originalBack(h,k);
 const H=h?160:142,{paper,metal}=colors[k];
 const end=path('M-19 0H-5M5 0H19')+solid(path('M0-2L2 0 0 2-2 0Z'));
 const frame=`<rect x="7" y="7" width="86" height="${H-14}" rx="2" stroke-width=".75"/>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 ${H}" width="300" height="${H*3}">
 <defs>${gradient(metal)}<linearGradient id="fold" x2=".8" y2="1"><stop stop-color="white" stop-opacity=".085"/><stop offset=".46" stop-color="white" stop-opacity="0"/><stop offset="1" stop-opacity=".13"/></linearGradient></defs>
 <rect width="100" height="${H}" rx="${h?2:7}" fill="${paper}"/><rect width="100" height="${H}" rx="${h?2:7}" fill="url(#fold)"/>
 <g fill="none" stroke="url(#foil)" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.18">
 ${frame}${group('translate(50 16)',end)}${group('translate(50 '+(H-16)+')',end)}
 ${group('translate(50 '+H/2+') scale(.87)',motifs[k])}</g></svg>`;
};
const faces=[['onyx','深緑',0],['pulse','象牙',0],['frost','青磁',100],['ember','葡萄酒',150]];
const desks=[['dragon','深緑の革',0],['city','藍の綾織',0],['surge','青磁の布',100],['sun','胡桃の革',150],['reign','葡萄の布',150],['violet','藤鼠の綾織',100]];
F.SKINS.b.unshift(...backs.map(a=>a.slice(0,3)));
F.SKINS.h.unshift(['kacho','花鳥版画',0],...faces);
F.SKINS.t.unshift(...faces);
F.SKINS.d.unshift(...desks);
const papers={
 onyx:['#143931','#fff8df','#ff9c95','gold'],pulse:['#fff8e9','#272725','#a23736','copper'],
 frost:['#e2efeb','#163e43','#a13246','steel'],ember:['#502538','#fff9e7','#ffb69e','gold']
};
const crown=path('M-20-11L-10-2 0-17 10-2 20-11 15 10H-15ZM-15 15H15M0-7L-4 0 0 6 4 0Z')+
 solid(circle(-20,-14,2)+circle(20,-14,2)+circle(0,-20,2));
const portraits=[group('rotate(20) scale(.82)',fern),group('scale(1.45)',bloom),crown];
const ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const originalFace=F.trumpSvg;
F.trumpSvg=(i,k)=>{
 if(!Object.hasOwn(papers,k))return originalFace(i,k);
 const [paper,ink,red,metal]=papers[k],s=i/13|0,r=i%13;
 const color=s===1||s===2||i===52?red:ink;
 const pip=(x,y,a,flip=false)=>group(`translate(${x} ${y}) scale(${a}) rotate(${flip?180:0})`,`<path d="${F.suitPath[s]}" fill="${color}"/>`);
 const label=(v,x,y,size)=>`<text x="${x}" y="${y}" font-family="Georgia,serif" font-size="${size}" text-anchor="middle" font-weight="bold" fill="${color}">${v}</text>`;
 const pair=x=>x+group('rotate(180 50 71)',x);
 const jewel=x=>`<g fill="none" stroke="url(#foil)" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round">${x}</g>`;
 const corner=i>=52?label('JOKER',34,20,15):label(ranks[r],14,25,r===9?21:25)+pip(14,38,.84);
 let center;
 if(i>=52)center=jewel(group('translate(50 71)',motifs.kabuto))+star(50,71,9);
 else if(r===0)center=jewel(group('translate(50 71)',circle(0,0,24)+circle(0,0,26)+star(0,-32,4)+star(0,32,4)))+pip(50,71,1.85);
 else if(r>=10){
   const top=jewel(group('translate(50 41) scale(.88)',portraits[r-10]));
   center=pair(top)+pip(50,71,.92)+jewel(path('M26 71H37M63 71H74'));
 }else center=F.atelierPips(r+1,pip);
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 142" width="250" height="355">
 <defs>${gradient(metal)}</defs><rect width="100" height="142" rx="7" fill="${paper}"/>
 <rect x="2.4" y="2.4" width="95.2" height="137.2" rx="5" fill="none" stroke="url(#foil)" stroke-width="1"/>
 ${pair(corner)}${center}</svg>`;
};
})();
