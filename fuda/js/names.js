/* ゲーム名の英語版。[名前, 看板の2行（あれば）, 短い名前（あれば）, 短い説明（あれば）]
   FD.setEn(true) で、全部のゲームの名前を英語に入れ替える。false で日本語に戻す */
(function(){
'use strict';
const FD=globalThis.FD,E={
  koikoi:['Koi-Koi',0,0,'Come On!'],hanaawase:['Hana-Awase',0,0,'Matching Flowers'],mushi:['Mushi',0,0,'Insect'],oicho:['Oicho-Kabu',0,0,'Eight-Nine'],hachi:['Hachi-Hachi',0,0,'Eighty-Eight'],roppyaku:['Roppyakken',0,0,'Six Hundred Points'],
  daifugo:['Daifugo',0,0,'President'],shichi:['Sevens'],baba:['Old Maid'],doubt:['Cheat'],shinkei:['Concentration'],speed:['Speed'],seven:['Seven Bridge'],napoleon:['Napoleon'],hearts:['Hearts'],page:['Page One'],fifty:['Fifty-One'],gin:['Gin Rummy'],
  ofc:['Open-Face Chinese Poker Turbo','Open-Face Chinese<br>Poker Turbo','OFC Turbo'],canasta:['Canasta'],barbu:['Barbu'],bridge:['Contract Bridge',0,'Bridge'],tako:['Trash'],n99:['Ninety-Nine'],golf:['Golf'],whist:['Whist'],ohhell:['Oh Hell'],buta:["Pig's Tail"],
  cricket:['Card Cricket'],usu:['Spoons'],dou:['Dou Dizhu',0,0,'Fight the Landlord'],gwhist:['German Whist'],cribbage:['Cribbage'],durak:['Durak'],scopa:['Scopa'],tricks3:['Three Tricks'],
  kaito:['The Phantom Thief & the Three Detectives','The Phantom Thief &amp;<br>Three Detectives','Phantom Thief'],skat:['Skat'],tanuki:['Tanuki',0,0,'Raccoon Dog'],mstack:['Co-op Multi Stacks'],sheriff:['Sheriff'],
  poker:['Poker'],blackjack:['Blackjack'],highlow:['High-Low'],bacc:['Baccarat'],keiba:['Horse Race'],ooru:['In-Between'],dobon:['Dobon'],indian:['Indian Poker'],
  klondike:['Klondike'],freecell:['FreeCell'],spider:['Spider'],pyramid:['Pyramid'],tripeaks:['TriPeaks'],golfs:['Golf Solitaire'],acesup:['Aces Up'],montecarlo:['Monte Carlo'],montana:['Montana'],thieves:['Forty Thieves'],garden:['Flower Garden'],clock:["Grandfather's Clock",0,'Clock'],
  scoundrel:['Scoundrel'],capture:['Card Capture'],multi:['Multi Stacks'],fantastic4:['Fantastic 4']},esc=t=>t.replace(/&(?!amp;)/g,'&amp;');
FD.EN=E;
const J={};
FD.setEn=on=>{[FD.games,FD.sols].forEach(T=>Object.keys(T).forEach(id=>{const g=T[id],e=E[id],j=J[id]||(J[id]={name:g.name,tn:g.tn,sn:g.sn});if(on&&e){g.name=e[0];g.tn=e[1]||esc(e[0]);g.sn=e[2]||undefined;g.gl=e[3]||''}else{g.name=j.name;g.tn=j.tn;g.sn=j.sn;g.gl=''}}))};
/* 設定で英語にしてあれば、はじめから入れ替えておく */
try{if((JSON.parse(localStorage.getItem('fuda-set')||'{}')||{}).en)FD.setEn(true)}catch(e){}
})();
