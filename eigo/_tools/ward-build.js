const { make, CATS } = require('./ward-gen.js');
const E = { at:3, same:3, notat:1 }, M = { at:1.5, same:3, notat:1, notsame:1, next:2, leftof:2 }, H = { at:.6, same:2, notat:1, notsame:1.5, next:2, leftof:2, left:2, end:1.5, gap1:1.5 }, X = { same:1.2, notat:1, notsame:1.5, next:1.5, notnext:1.2, leftof:1.2, left:2, end:1, gap1:1.5, or:1.5, between:2 };
const STAGES = [
  { N:3, C:2, types:E, keep:4, cap:2 }, { N:3, C:2, types:M, cap:2 }, { N:4, C:2, types:M, cap:2 }, { N:4, C:3, types:M, keep:8 }, { N:4, C:3, types:H, cap:2 },
  { N:5, C:3, types:M, keep:11, cap:4 }, { N:5, C:3, types:H, cap:3 }, { N:5, C:3, types:X, cap:2 }, { N:5, C:4, types:H, cap:3 }, { N:5, C:4, types:X, cap:3, shave:true, final:true }
];
const out = [];
STAGES.forEach((cfg, i) => {
  let best = null;
  for(let s = 1; s <= (cfg.final ? 400 : 60); s++){
    const p = make(cfg, 1000 * (i + 1) + s); if(!p) continue;
    const kinds = new Set(p.types).size;
    if(cfg.final){ if(p.plain || p.shaves < 4 || p.shaves > 9) continue; const sc = kinds * 10 - p.clues.length; if(!best || sc > best.sc){ best = p; best.sc = sc; } }
    else { if(!p.plain) continue; const sc = kinds * 10 - (cfg.keep ? Math.abs(p.clues.length - cfg.keep - 1) : p.clues.length); if(!best || sc > best.sc){ best = p; best.sc = sc; } }
  }
  console.error(i + 1, best.N + 'x' + best.C, 'clues', best.clues.length, 'plain', best.plain, 'shaves', best.shaves, best.types.join(','));
  out.push({ n:best.N, c:best.C, clues:best.clues, sol:best.sol });
});
const cats = CATS.map(c => ({ key:c.key, items:c.items.map(it => c.key === 'p' ? { en:it[0], ja:it[1] } : { en:it[1], ja:it[2] }) }));
require('fs').writeFileSync(process.argv[2], '/* 病室パズルの問題。_tools/ward-build.js で作ったもの（答えは1つだけになることを確認済み） */\nwindow.EIGO_WARD = ' + JSON.stringify({ cats, stages:out }) + ';\n');
