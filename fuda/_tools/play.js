/* ルールとCPUの自動対戦テスト： node play.js [ゲーム] [回数] */
const fs=require('fs'),path=require('path'),J=path.join(__dirname,'../js/');
['core','g-hana','g-trump','g-trick','g-cash','g-more','g-ofc','g-canasta','g-barbu','g-bridge','g-new','g-plus','g-deep','g-add','g-tri','g-team','g-fuse'].forEach(f=>{if(fs.existsSync(J+f+'.js'))require(J+f+'.js')});
const FD=globalThis.FD;
/* 使っている札がつねに同じ組であることを確かめる */
function cards(S){const o=[];const w=v=>{if(Array.isArray(v))v.forEach(w);else if(typeof v==='number')o.push(v)};(FD.games[S.g].all?FD.games[S.g].all(S):[]).forEach(w);return o.sort((a,b)=>a-b).join()}
function run(id,n,seed,o,lv,maxR){
  const G=FD.games[id],S=FD.create(id,n,o,seed,{hm:Array(n).fill(false)});const c0=cards(S);let i=0;
  const R={rs:seed*7+1},r=()=>FD.rnd(R);let ro=0;
  for(;i<60000&&!S.over;i++){
    if(S.phase==='end'){if(maxR&&++ro>=maxR)break;G.next(S);continue}
    const a=G.actors(S),ms=G.auto(S);
    if(!a.length&&!ms)throw new Error('止まった '+id+' '+S.phase);
    if(ms&&(!a.length||r()<.3)){G.step(S)}
    else{const p=a[r()*a.length|0],V=G.view(S,p,true),m=G.cpu(V,p,r,Array.isArray(lv)?lv[p]:lv);if(!m){if(ms){G.step(S);continue}throw new Error('手なし '+id+' '+S.phase)}
      try{G.act(S,p,m)}catch(e){console.log(id,'seed',seed,'phase',S.phase,'move',JSON.stringify(m),JSON.stringify(V).slice(0,1500));throw e}}
    if(c0&&cards(S)!==c0&&!G.reshuffles)throw new Error('札の数が合わない '+id+' '+S.phase+' seed '+seed);
  }
  if(!S.over&&!maxR)throw new Error('終わらない '+id);
  return S;
}
module.exports={FD,run};
if(require.main===module){
  const only=process.argv[2]&&process.argv[2]!=='all'?[process.argv[2]]:FD.order,N=+process.argv[3]||40;
  only.forEach(id=>{const G=FD.games[id];if(G.solo)return;
    for(let n=G.min;n<=G.max;n++){if(G.ns&&!G.ns.includes(n))continue;const t=Date.now(),w=Array(n).fill(0);let e=0;
      for(let k=0;k<N;k++){const o={};(G.opts||[]).forEach(q=>{if(q.k==='stake'||q.k==='buy')return;const c=q.b?[true,false]:q.c.map(x=>x[0]);o[q.k]=c[(k*7+q.k.length*3+k/3|0)%c.length]});if(o.len>3)o.len=3;if(o.goal>50)o.goal=50;
        const S=run(id,n,k*991+n,o,id==='koikoi'?k%8===0?2:k%2:k%3,G.cash?25:0);e+=S.evn;if(S.rank)w[S.rank[0].s]++}
      console.log(id,n+'人',N+'回 OK','先頭席べつ勝ち',w.join('/'),(Date.now()-t)+'ms')}});
}
