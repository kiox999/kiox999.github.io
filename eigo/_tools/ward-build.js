const { make, CATS } = require('./ward-gen.js');
const E = { at:3, same:3, notat:1 }, M = { at:1.5, same:3, notat:1, notsame:1, next:2, leftof:2 }, H = { at:.6, same:2, notat:1, notsame:1.5, next:2, leftof:2, left:2, end:1.5, gap1:1.5 }, X = { same:1.2, notat:1, notsame:1.5, next:1.5, notnext:1.2, leftof:1.2, left:2, end:1, gap1:1.5, or:1.5, between:2 };
const NA = o => { const x = Object.assign({}, o); delete x.at; return x; };
const STAGES = [
  { N:3, C:2, types:E, keep:4, cap:2 }, { N:3, C:2, types:M, cap:2 }, { N:4, C:2, types:M, cap:2 }, { N:4, C:3, types:M, cap:3 }, { N:4, C:3, types:NA(H), cap:2 },
  { N:5, C:3, types:NA(H), cap:3, shave:[1,1] }, { N:5, C:3, types:X, cap:2, shave:[2,3] }, { N:5, C:4, types:NA(H), cap:3, shave:[3,4] }, { N:5, C:4, types:X, cap:3, shave:[5,6] },
  { N:5, C:4, types:X, cap:3, shave:[7,8] }, { N:5, C:4, types:X, cap:3, shave:[9,12] }, { N:5, C:5, types:NA(H), cap:4, shave:[4,6], tries:120 }, { N:5, C:5, types:X, cap:4, shave:[7,9], tries:160 },
  { N:5, C:5, types:X, cap:4, shave:[10,13], tries:220 }, { N:5, C:5, types:X, cap:4, shave:[14,24], tries:300, final:true }
];
const out = [];
STAGES.forEach((cfg, i) => {
  let best = null;
  for(let s = 1; s <= (cfg.tries || (cfg.shave ? 500 : 80)); s++){
    const p = make(cfg, 1000 * (i + 1) + s); if(!p) continue;
    const kinds = new Set(p.types).size, sc = kinds * 10 - p.clues.length - p.entries * 4;
    if(cfg.shave){ if(p.plain || p.shaves < cfg.shave[0] || p.shaves > cfg.shave[1]) continue; }
    else if(!p.plain) continue;
    if(!best || sc > best.sc){ best = p; best.sc = sc; }
    if(cfg.shave && best && s > (cfg.tries ? 40 : 150) && best.sc >= 40) break;
  }
  console.error(i + 1, best.N + 'x' + best.C, 'clues', best.clues.length, 'plain', best.plain, 'shaves', best.shaves, 'entries', best.entries, best.types.join(','));
  out.push({ n:best.N, c:best.C, clues:best.clues, sol:best.sol });
});
const cats = CATS.map(c => ({ key:c.key, items:c.items.map(it => c.key === 'p' ? { en:it[0], ja:it[1] } : { en:it[1], ja:it[2] }) }));
require('fs').writeFileSync(process.argv[2], '/* 病室パズルの問題。_tools/ward-build.js で作ったもの（答えは1つだけになることを確認済み） */\nwindow.EIGO_WARD = ' + JSON.stringify({ v:3, cats, stages:out }) + ';\n');
