globalThis.addEventListener=()=>{};const J=__dirname+'/../js/';for(const f of ['core','solitaire','solver'])require(J+f+'.js');const L=FD.solLogic;
/* 「詰み」と出た盤面を、省略なし（安全な自動上げなし・全部の戻しあり）で調べなおす */
for(const [k,o] of [['klondike',{dr:1}],['klondike',{dr:3}],['freecell',{}]]){let d=0,ok=0,un=0,bad=0;for(let s=0;d<150&&s<900;s++){const S=L.deal(k,o,s*31+2),R={rs:s};
 for(let g=0;g<(60+s%200);g++){const M=[];if(S.w.length)M.push(['w']);S.cell.forEach((x,i)=>x!=null&&M.push(['c',i]));S.t.forEach((a,i)=>a.forEach((x,j)=>L.okSrc(S,['t',i,j])&&M.push(['t',i,j])));const O=M.map(x=>[x,L.auto(S,x)]).filter(x=>x[1]);const f=O.find(x=>x[1][0]==='f');if(O.length&&FD.rnd(R)<.75)L.move(S,...(f&&FD.rnd(R)<.8?f:O[FD.rnd(R)*O.length|0]));else if(k==='klondike'){if(!S.st.length){S.st=S.w.reverse();S.w=[]}else for(let q=0;q<o.dr&&S.st.length;q++)S.w.push(S.st.pop())}}
 globalThis.SOLVE_FULL=false;if(SOLVE.solve(S,40000).r!=='dead')continue;d++;globalThis.SOLVE_FULL=true;const a=SOLVE.solve(S,120000).r;a==='win'?bad++:a==='dead'?ok++:un++}
 console.log(k,JSON.stringify(o),'詰み判定',d,'→ 全探索でも詰み',ok,'判断つかず',un,'まちがい',bad)}
