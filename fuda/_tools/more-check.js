/* 追加ゲームの検算： node more-check.js */
const {FD,run}=require('./play.js'),{range,sum}=FD;
const R={rs:77},r=()=>FD.rnd(R),pick=(n)=>{const a=range(52);for(let i=0;i<n;i++){const j=i+(r()*(52-i)|0);[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,n)};
/* ジンラミー：残り点を、全部の部分集合から組を拾う素朴な方法で確かめる */
const isM=c=>c.length>=3&&(c.every(x=>FD.rank(x)===FD.rank(c[0]))||c.slice().sort((a,b)=>a-b).every((x,i,a)=>FD.suit(x)===FD.suit(a[0])&&(!i||x===a[i-1]+1)));
let ng=0;for(let k=0;k<400;k++){const h=k%2?pick(10):(()=>{const s=r()*4|0,q=r()*8|0,b=range(5,i=>s*13+q+i);return b.concat(pick(20).filter(c=>!b.includes(c)).slice(0,5))})(),n=h.length,ok=[];for(let m=1;m<1<<n;m++){const c=h.filter((_,i)=>m>>i&1);if(isM(c))ok.push(m)}
  const memo=new Map(),f=m=>{if(memo.has(m))return memo.get(m);let b=sum(h.filter((_,i)=>m>>i&1).map(FD.gin.v));ok.forEach(x=>{if((x&m)===x)b=Math.min(b,f(m&~x))});memo.set(m,b);return b};if(f((1<<n)-1)!==FD.gin.best(h).v)ng++}
console.log('ジンラミーの残り点 400手 食いちがい',ng);
/* むし：札の点の合計は230、点の増減は合計0 */
let bad=0,wild=0,yk={};for(let k=0;k<400;k++){const S=FD.create('mushi',2,{len:12},k*31+5),G=FD.games.mushi;for(;;){if(S.phase==='end'){if(sum(S.sum.pt)!==230||sum(S.sum.d)!==0)bad++;if(S.wild>=0)wild++;S.sum.y.flat().forEach(y=>yk[y[0]]=(yk[y[0]]||0)+1);if(S.over)break;G.next(S);continue}const a=G.actors(S);if(a.length)G.act(S,a[0],G.cpu(G.view(S,a[0],true),a[0],r,2));else G.step(S)}}
console.log('むし 4800回 合計のずれ',bad,'鬼札を使った',wild,yk);
/* バカラ：勝率と期待値（1組の札） */
{const G=FD.games.bacc,c=[0,0,0],g=[0,0,0],N=200000;const S=FD.create('bacc',1,{buy:1e9,stake:false},9);for(let k=0;k<N;k++){const i=k%3,b=[0,0,0];b[i]=100;G.act(S,0,{t:'bet',b});while(S.phase==='go')G.step(S);c[S.sum.r]++;g[i]+=S.sum.d[0]/100;G.next(S)}console.log('バカラ プレイヤー/バンカー/タイ',c.map(x=>(x/N*100).toFixed(2)+'%').join(' '),'期待値',g.map(x=>(x/N*300).toFixed(2)+'%').join(' '))}
/* ハイ＆ロー：1000賭けて、いろいろなやめ方 */
{const G=FD.games.highlow;[1,3,6].forEach(w=>{const S=FD.create('highlow',1,{buy:1e9,stake:false},w);let g=0;const N=150000;for(let k=0;k<N;k++){G.act(S,0,{t:'bet',x:1000});while(S.phase!=='end'){if(S.phase==='show'){G.step(S);continue}const o=FD.hlOdd(S);G.act(S,0,S.win>=w?{t:'cash'}:{t:'guess',hi:o.pu>=o.pd})}g+=S.sum.d[0]/1000;G.next(S)}console.log('ハイ＆ロー',w+'回当ててやめる 期待値',(g/N*100).toFixed(2)+'%')})}
/* 強さ */
const L=process.argv[2]?JSON.parse(process.argv[2]):{hearts:[4,40],fifty:[4,400],gin:[2,300]};
Object.keys(L).forEach(id=>{const[n,N]=L[id];[[1,0],[2,1]].forEach(([a,b])=>{let w=0,t=0;for(let k=0;k<N;k++){const s=k%n,lv=range(n,q=>q===s?a:b),S=run(id,n,k*17+3,id==='hearts'?{len:1}:id==='gin'?{goal:0}:{len:3},lv);if(S.rank.filter(x=>x.r===1).length===1){t++;if(S.rank[0].s===s)w++}}console.log(id,`つよさ${a} 対 ${b}`,(w/t*100).toFixed(0)+'%','（互角なら'+(100/n).toFixed(0)+'%）')})});
/* 長さ */
['page','fifty','gin'].forEach(id=>{let e=0,m=0;for(let k=0;k<100;k++){const S=run(id,2,k+900,{len:1,goal:0},1);e+=S.evn;m=Math.max(m,S.evn)}console.log(id,'1回あたりの手数',(e/100).toFixed(0),'最長',m)});
