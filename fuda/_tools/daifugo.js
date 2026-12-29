/* 大富豪のローカルルールの確認：場面を組んで、そのとおりに動くか見る ＋ 決まりをばらばらに混ぜた自動対戦 */
const {FD,run}=require('./play.js');const G=FD.games.daifugo;let ng=0;
const C=s=>s.split(' ').filter(Boolean).map(x=>x==='JK'?52:'SHDC'.indexOf(x[0])*13+['A','2','3','4','5','6','7','8','9','10','J','Q','K'].indexOf(x.slice(1)));
const mk=(on,hands,x)=>{const o={len:5,jk:2};G.opts.forEach(q=>{if(q.b)o[q.k]=on.includes(q.k)});const S=FD.create('daifugo',hands.length,o,1,x);S.hand=hands.map(C);S.turn=0;S.phase='play';S.dead=[];return S};
const ok=(n,v)=>{if(!v){ng++;console.log('NG',n)}else console.log('OK',n)};const P=(S,c)=>G.act(S,S.turn,{t:'play',c:C(c)});const no=f=>{try{f();return false}catch(e){return true}};
let S;
S=mk(['five'],['S5 S3','S9 S4','H9 H4','D9 D4']);P(S,'S5');ok('5スキップ',S.turn===2);
S=mk(['five'],['S5 H5 S3','S9 S4','H9 H4']);P(S,'S5 H5');ok('5が2枚・3人なら場が流れて自分',S.phase==='clear'&&S.turn===0);
S=mk(['nine'],['S9 S3','S10 S4','H10 H4','D10 D4']);P(S,'S9');ok('9リバース',S.turn===3);
S=mk(['seven'],['S7 S3 S4','S9 S4','H9 H4']);P(S,'S7');ok('7渡しの場面',S.phase==='seven');G.act(S,0,{t:'toss',c:C('S3')});ok('7渡し',S.hand[1].length===3&&S.turn===1&&S.phase==='play');
S=mk(['seven'],['S7 S3','S9 S4','H9 H4']);P(S,'S7');G.act(S,0,{t:'toss',c:C('S3')});ok('7渡しであがり',S.fin[0]===0&&S.turn===1);
S=mk(['ten'],['S10 H10 S3 S4 S5','SJ S4','HJ H4']);P(S,'S10 H10');G.act(S,0,{t:'toss',c:C('S3 S4')});ok('10捨て',S.hand[0].length===1&&S.turn===1);
S=mk(['queen'],['SQ S3 S4','SK S3','H3 H9','D4 D9']);P(S,'SQ');G.act(S,0,{t:'bomb',r:[3]});ok('12ボンバー',S.hand.map(h=>h.length).join()==='1,1,1,2'&&S.turn===1);
S=mk(['queen'],['SQ S3 S4','S3','H3 H9','D4 D9']);P(S,'SQ');G.act(S,0,{t:'bomb',r:[3]});ok('ボンバーでほかの人があがる',S.fin[0]===1&&S.turn===2);
S=mk(['amb'],['S9 H9 S3','SJ S4','HJ H4']);P(S,'S9 H9');ok('救急車',S.phase==='clear'&&S.turn===0);S=mk([],['S9 H9 S3','SJ S4','HJ H4']);P(S,'S9 H9');ok('救急車オフ',S.phase==='play');
S=mk(['roku'],['S6 H6 S3','SJ S4','HJ H4']);P(S,'S6 H6');ok('ろくろ首',S.phase==='clear');
S=mk(['suna'],['S2 H2 D2 S4','S3 H3 D3 S5','HJ H4']);P(S,'S2 H2 D2');P(S,'S3 H3 D3');ok('砂嵐',S.phase==='clear'&&S.turn===1);
S=mk(['nshiba'],['S5 S3','H6 S4','H9 H7 D3']);P(S,'S5');P(S,'H6');ok('数字しばり',S.nl&&no(()=>P(S,'H9'))&&!no(()=>P(S,'H7')));
S=mk(['kaidan','srev'],['H4 H5 H6 H7 S9','S4 S5','D4 D5']);P(S,'H4 H5 H6 H7');ok('階段革命',S.rev);S=mk(['kaidan','rev'],['H4 H5 H6 H7 S9','S4 S5','D4 D5']);P(S,'H4 H5 H6 H7');ok('階段革命オフ',!S.rev);
S=mk(['repass'],['S5 SA','S9 S4','H9 HK','DK D4']);P(S,'S5');G.act(S,1,{t:'pass'});P(S,'H9');G.act(S,3,{t:'pass'});G.act(S,0,{t:'pass'});ok('パスしても出せる',S.turn===1);
S=mk([],['S5 SA','S9 S4','H9 HK','DK D4']);P(S,'S5');G.act(S,1,{t:'pass'});P(S,'H9');G.act(S,3,{t:'pass'});G.act(S,0,{t:'pass'});ok('パスは流れるまで',S.phase==='clear'&&S.turn===2);
S=mk(['geko'],['S9','S4 S5','H4 H5','D4 D5']);S.prev=['大貧民','大富豪','富豪','貧民'];P(S,'S9');ok('下剋上',S.phase==='end'&&S.title.join()==='大富豪,大貧民,貧民,富豪');
S=mk(['miyako'],['S9','S4 S5','H4 H5','D4 D5']);S.prev=['富豪','大富豪','貧民','大貧民'];P(S,'S9');ok('都落ち',S.low[0]===1&&S.turn===2);
S=mk(['foul','eight'],['S8','S4 S5','H4 H5','D4 D5']);P(S,'S8');ok('反則あがり',S.low[0]===0&&!S.fin.length&&S.phase==='clear');G.step(S);ok('反則のあとは次の人から',S.turn===1);
S=mk(['ex'],['S8','S4','H4','D4']);S.o.ex=false;S.title=['大富豪','富豪','貧民','大貧民'];G.deal(S);ok('交換なし',S.phase==='play'&&S.turn===3);
S=FD.create('daifugo',4,{jk:0},3);ok('ジョーカーなし',!S.hand.flat().some(c=>c>=52)&&S.hand.flat().length===52);
let R={rs:5};for(let k=0;k<1500;k++){const o={len:3,jk:FD.rnd(R)*3|0};const den=FD.rnd(R);G.opts.forEach(q=>{if(q.b)o[q.k]=FD.rnd(R)<den});run('daifugo',3+k%4,k*17+1,o,k%3)}
console.log(ng?ng+'件NG':'場面テスト全部OK','／ 決まりをばらばらにした対戦 1500回 OK');
