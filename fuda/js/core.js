/* 切り札横丁：共通の土台。どのゲームも FD.reg({...}) で登録する。
   init(S) 配る / actors(S) いま動ける席 / act(S,席,手) 手を反映（だめなら throw）
   auto(S)→ms・step(S) 自動で進む場面 / next(S) 次の局 / view(S,席) その席から見える分だけ / cpu(V,席,rnd,強さ) 見える分だけで決める */
(function(){
'use strict';
const FD=globalThis.FD=globalThis.FD||{};
FD.games={};FD.order=[];
FD.reg=g=>{FD.games[g.id]=g;FD.order.push(g.id)};
FD.face=c=>c%100;
FD.suit=c=>{c%=100;return c>=52?4:c/13|0};
FD.rank=c=>{c%=100;return c>=52?0:c%13+1};
FD.month=c=>c/4|0;
FD.SU=['♠','♥','♦','♣'];FD.SN=['スペード','ハート','ダイヤ','クラブ'];
FD.RN=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
FD.cname=c=>FD.suit(c)===4?'ジョーカー':FD.SU[FD.suit(c)]+FD.RN[FD.rank(c)];
FD.rnd=S=>{let t=S.rs=(S.rs+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,1|t);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
FD.shuffle=(S,a)=>{for(let i=a.length-1;i>0;i--){const j=FD.rnd(S)*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
FD.range=(n,f)=>Array.from({length:n},(_,i)=>f?f(i):i);
FD.clone=o=>JSON.parse(JSON.stringify(o));
FD.ev=(S,t,s,x,k)=>{/* 追加の項目で、通し番号 i や種類 t を上書きさせない */S.ev.push(Object.assign({},k,{i:++S.evn,t,s:s==null?-1:s,x:x||''}));if(S.ev.length>16)S.ev.splice(0,S.ev.length-16)};
FD.bad=m=>{throw new Error(m||'その手は出せません')};
FD.take=(a,c)=>{const i=a.indexOf(c);if(i<0)FD.bad();a.splice(i,1);return c};
FD.sum=a=>a.reduce((x,y)=>x+y,0);
FD.combos=(a,k)=>{if(k===0)return[[]];if(a.length<k)return[];const [h,...t]=a;return FD.combos(t,k-1).map(x=>[h,...x]).concat(FD.combos(t,k))};
FD.create=(id,n,o,seed,x)=>{const G=FD.games[id],S=Object.assign({g:id,n,o:Object.assign({},FD.defs(id),o),rs:seed|0,ev:[],evn:0,round:0,tot:Array(n).fill(0),over:false,rank:null},x);G.init(S);return S};
FD.defs=id=>{const o={};(FD.games[id].opts||[]).forEach(q=>o[q.k]=q.d);return o};
/* 点の高い順（low=true で低い順）に順位をつける */
FD.finish=(S,score,low,label)=>{const a=FD.range(S.n).map(s=>({s,v:score[s],l:label?label(s):score[s]+'点'}));a.sort((x,y)=>low?x.v-y.v:y.v-x.v);a.forEach((x,i)=>x.r=i&&a[i-1].v===x.v?a[i-1].r:i+1);S.rank=a;S.over=true;FD.ev(S,'over',a[0].s)};
})();
