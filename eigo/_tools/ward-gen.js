// 病室パズルの問題を作る。決まった種から作るので、何度流しても同じ問題になる。
function rng(seed){ let a = seed >>> 0; return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const CATS = [
  { key:'p', items:[['Emma','エマ'],['Liam','リアム'],['George','ジョージ'],['Sophia','ソフィア'],['Mary','メアリー']] },
  { key:'s', items:[['a fever','fever','熱','熱のある','熱がある','熱はない'],['a cough','cough','せき','せきのある','せきがある','せきはない'],['a rash','rash','発疹','発疹のある','発疹がある','発疹はない'],['a headache','headache','頭痛','頭痛のある','頭痛がある','頭痛はない'],['nausea','nausea','吐き気','吐き気のある','吐き気がある','吐き気はない']] },
  { key:'t', items:[['an X-ray','X-ray','レントゲン'],['a blood test','blood test','血液検査'],['an IV drip','IV drip','点滴'],['stitches','stitches','縫合'],['an inhaler','inhaler','吸入器']] },
  { key:'a', items:[['eggs','eggs','卵'],['peanuts','peanuts','ピーナッツ'],['shellfish','shellfish','甲殻類'],['latex','latex','ラテックス'],['penicillin','penicillin','ペニシリン']] },
  { key:'d', items:[['Dr. Sato','Dr. Sato','佐藤先生'],['Dr. Kim','Dr. Kim','キム先生'],['Dr. Lee','Dr. Lee','リー先生'],['Dr. Mori','Dr. Mori','森先生'],['Dr. Abe','Dr. Abe','阿部先生']] }
];
const np = (c,k) => c===0 ? CATS[0].items[k][0] : c===1 ? 'the patient with '+CATS[1].items[k][0] : c===2 ? 'the patient who needs '+CATS[2].items[k][0] : c===3 ? 'the patient who is allergic to '+CATS[3].items[k][0] : CATS[4].items[k][0]+"'s patient";
const vp = (c,k,neg) => c===1 ? (neg?'does not have ':'has ')+CATS[1].items[k][0] : c===2 ? (neg?'does not need ':'needs ')+CATS[2].items[k][0] : c===3 ? (neg?'is not allergic to ':'is allergic to ')+CATS[3].items[k][0] : (neg?'is not seeing ':'is seeing ')+CATS[4].items[k][0];
const npj = (c,k) => c===0 ? CATS[0].items[k][1]+'さん' : c===1 ? CATS[1].items[k][3]+'患者さん' : c===2 ? CATS[2].items[k][2]+'が必要な患者さん' : c===3 ? CATS[3].items[k][2]+'アレルギーの患者さん' : CATS[4].items[k][2]+'の患者さん';
const vpj = (c,k,neg) => c===1 ? (neg?CATS[1].items[k][5]:CATS[1].items[k][4]) : c===2 ? CATS[2].items[k][2]+(neg?'は必要ない':'が必要') : c===3 ? CATS[3].items[k][2]+(neg?'アレルギーではない':'アレルギー') : CATS[4].items[k][2]+(neg?'の担当ではない':'が担当');
const cap = s => s[0].toUpperCase()+s.slice(1);
// 手がかり： {t, a:[c,k], b:[c,k], c:[c,k], r, r2}
function text(q){
  const A = q.a && np(...q.a), B = q.b && np(...q.b), C = q.c && np(...q.c), Aj = q.a && npj(...q.a), Bj = q.b && npj(...q.b), Cj = q.c && npj(...q.c);
  switch(q.t){
    case 'at': return [cap(A)+' is in room '+(q.r+1)+'.', Aj+'は'+(q.r+1)+'号室。'];
    case 'notat': return [cap(A)+' is not in room '+(q.r+1)+'.', Aj+'は'+(q.r+1)+'号室ではない。'];
    case 'or': return [cap(A)+' is in room '+(q.r+1)+' or room '+(q.r2+1)+'.', Aj+'は'+(q.r+1)+'号室か'+(q.r2+1)+'号室。'];
    case 'end': return [cap(A)+' is in a room at one of the ends.', Aj+'は、はしの部屋。'];
    case 'same': return [cap(A)+' '+vp(q.b[0],q.b[1])+'.', Aj+'は、'+vpj(q.b[0],q.b[1])+'。'];
    case 'notsame': return [cap(A)+' '+vp(q.b[0],q.b[1],true)+'.', Aj+'は、'+vpj(q.b[0],q.b[1],true)+'。'];
    case 'next': return [cap(A)+' is next door to '+B+'.', Aj+'は、'+Bj+'のとなりの部屋。'];
    case 'notnext': return [cap(A)+' is not next door to '+B+'.', Aj+'は、'+Bj+'のとなりではない。'];
    case 'leftof': return [cap(A)+' is in the room just to the left of '+B+'.', Aj+'は、'+Bj+'のすぐ左の部屋。'];
    case 'left': return [cap(A)+' is somewhere to the left of '+B+'.', Aj+'は、'+Bj+'より左のどこか。'];
    case 'gap1': return ['There is exactly one room between '+A+' and '+B+'.', Aj+'と'+Bj+'の間に、ちょうど1部屋ある。'];
    case 'between': return [cap(A)+' is somewhere between '+B+' and '+C+'.', Aj+'は、'+Bj+'と'+Cj+'の間のどこか。'];
  }
}
function holds(q, pa, pb, pc, N){
  switch(q.t){
    case 'at': return pa === q.r; case 'notat': return pa !== q.r; case 'or': return pa === q.r || pa === q.r2; case 'end': return pa === 0 || pa === N-1;
    case 'same': return pa === pb; case 'notsame': return pa !== pb; case 'next': return Math.abs(pa-pb) === 1; case 'notnext': return Math.abs(pa-pb) !== 1;
    case 'leftof': return pa === pb-1; case 'left': return pa < pb; case 'gap1': return Math.abs(pa-pb) === 2;
    case 'between': return (pb < pa && pa < pc) || (pc < pa && pa < pb);
  }
}
const items = q => [q.a, q.b, q.c].filter(Boolean);
// ---- 人が解くやり方（しぼりこみ）。D[c][k] = 入りうる部屋のビット ----
function propagate(D, clues, N, C){
  let changed = true;
  while(changed){
    changed = false;
    for(let c = 0; c < C; c++){
      for(let k = 0; k < N; k++){ const d = D[c][k]; if(!d) return false; if((d & (d-1)) === 0){ for(let j = 0; j < N; j++) if(j !== k && (D[c][j] & d)){ D[c][j] &= ~d; changed = true; if(!D[c][j]) return false; } } }
      for(let r = 0; r < N; r++){ let who = -1, n = 0; for(let k = 0; k < N; k++) if(D[c][k] >> r & 1){ n++; who = k; } if(n === 0) return false; if(n === 1 && D[c][who] !== (1 << r)){ D[c][who] = 1 << r; changed = true; } }
    }
    for(const q of clues){
      const it = items(q), sup = it.map(() => 0);
      const rec = (i, pos) => {
        if(i === it.length){ if(holds(q, pos[0], pos[1], pos[2], N)) for(let j = 0; j < it.length; j++) sup[j] |= 1 << pos[j]; return; }
        const d = D[it[i][0]][it[i][1]];
        for(let r = 0; r < N; r++){ if(!(d >> r & 1)) continue; let ok = true; for(let j = 0; j < i; j++){ if(it[j][0] === it[i][0] && it[j][1] !== it[i][1] && pos[j] === r) ok = false; if(it[j][0] === it[i][0] && it[j][1] === it[i][1] && pos[j] !== r) ok = false; } if(!ok) continue; pos[i] = r; rec(i+1, pos); }
      };
      rec(0, []);
      for(let j = 0; j < it.length; j++){ const [c,k] = it[j]; if(sup[j] !== D[c][k]){ D[c][k] &= sup[j]; changed = true; if(!D[c][k]) return false; } }
    }
  }
  return true;
}
const fresh = (N, C) => Array.from({length:C}, () => Array(N).fill((1 << N) - 1));
const clone = D => D.map(r => r.slice());
const solved = D => D.every(r => r.every(d => d && (d & (d-1)) === 0));
const size = D => D.reduce((s, r) => s + r.reduce((t, d) => { let n = 0; while(d){ n += d & 1; d >>= 1; } return t + n; }, 0), 0);
// 仮定して矛盾を見つける（1段だけ）。使った回数も返す
function shave(D, clues, N, C){
  let used = 0, again = true;
  if(!propagate(D, clues, N, C)) return -1;
  while(again && !solved(D)){
    again = false;
    for(let c = 0; c < C && !again; c++) for(let k = 0; k < N && !again; k++){ const d = D[c][k]; if((d & (d-1)) === 0) continue;
      for(let r = 0; r < N; r++){ if(!(d >> r & 1)) continue; const T = clone(D); T[c][k] = 1 << r; if(!propagate(T, clues, N, C)){ D[c][k] &= ~(1 << r); used++; if(!propagate(D, clues, N, C)) return -1; again = true; break; } } }
  }
  return solved(D) ? used : -2;
}
// 全探索で答えの数を数える（2つで打ち切り）
function count(clues, N, C){
  const D = fresh(N, C); if(!propagate(D, clues, N, C)) return 0;
  let n = 0;
  const go = D => { if(n >= 2) return; if(solved(D)){ n++; return; } let bc = -1, bk = -1, bn = 99; for(let c = 0; c < C; c++) for(let k = 0; k < N; k++){ let d = D[c][k], m = 0; while(d){ m += d & 1; d >>= 1; } if(m > 1 && m < bn){ bn = m; bc = c; bk = k; } }
    for(let r = 0; r < N; r++) if(D[bc][bk] >> r & 1){ const T = clone(D); T[bc][bk] = 1 << r; if(propagate(T, clues, N, C)) go(T); } };
  go(D); return n;
}
function make(cfg, seed){
  const R = rng(seed), N = cfg.N, C = cfg.C, sh = a => { a = a.slice(); for(let i = a.length-1; i > 0; i--){ const j = Math.floor(R() * (i+1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const idx = [...Array(N).keys()];
  const pos = Array.from({length:C}, () => sh(idx));   // pos[c][k] = 部屋
  const all = []; for(let c = 0; c < C; c++) for(let k = 0; k < N; k++) all.push([c,k]);
  const P = (c,k) => pos[c][k];
  let pool = [];
  for(const a of all){
    for(let r = 0; r < N; r++){ if(P(...a) === r){ if(cfg.types.at) pool.push({t:'at', a, r, w:cfg.types.at}); } else if(cfg.types.notat) pool.push({t:'notat', a, r, w:cfg.types.notat}); }
    if(cfg.types.or) for(let r = 0; r < N; r++) if(r !== P(...a)){ const x = Math.min(r, P(...a)), y = Math.max(r, P(...a)); pool.push({t:'or', a, r:x, r2:y, w:cfg.types.or}); }
    if(cfg.types.end && (P(...a) === 0 || P(...a) === N-1)) pool.push({t:'end', a, w:cfg.types.end});
    for(const b of all){ if(a[0] === b[0] && a[1] === b[1]) continue;
      const pa = P(...a), pb = P(...b), diff = a[0] !== b[0];
      if(diff && a[0] < b[0]){ if(pa === pb){ if(cfg.types.same) pool.push({t:'same', a, b, w:cfg.types.same}); } else if(cfg.types.notsame) pool.push({t:'notsame', a, b, w:cfg.types.notsame}); }
      if(pa === pb) continue;
      const lt = a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);
      if(Math.abs(pa-pb) === 1){ if(cfg.types.next && lt) pool.push({t:'next', a, b, w:cfg.types.next}); } else if(cfg.types.notnext && lt) pool.push({t:'notnext', a, b, w:cfg.types.notnext});
      if(pa === pb-1 && cfg.types.leftof) pool.push({t:'leftof', a, b, w:cfg.types.leftof});
      if(pa < pb && cfg.types.left) pool.push({t:'left', a, b, w:cfg.types.left});
      if(Math.abs(pa-pb) === 2 && cfg.types.gap1 && lt) pool.push({t:'gap1', a, b, w:cfg.types.gap1});
      if(cfg.types.between) for(const c of all){ if((c[0] === a[0] && c[1] === a[1]) || (c[0] === b[0] && c[1] === b[1])) continue; const pc = P(...c); if(pc === pa || pc === pb) continue; const lt2 = b[0] < c[0] || (b[0] === c[0] && b[1] < c[1]); if(lt2 && ((pb < pa && pa < pc) || (pc < pa && pa < pb))) pool.push({t:'between', a, b, c, w:cfg.types.between}); }
    }
  }
  // 重みつきで並べる
  pool = pool.map(q => [Math.pow(R(), 1 / q.w), q]).sort((x, y) => y[0] - x[0]).map(x => x[1]);
  const done = D => cfg.shave ? false : solved(D);
  let clues = [], D = fresh(N, C);
  const full = cl => { if(cfg.shave){ return shave(fresh(N, C), cl, N, C) >= 0; } const T = fresh(N, C); return propagate(T, cl, N, C) && solved(T); };
  const cnt = {}, capN = cfg.cap || 3;
  for(const q of pool){
    if((cnt[q.t] || 0) >= capN) continue;
    const T = clone(D); if(!propagate(T, clues.concat([q]), N, C)) continue;
    if(size(T) < size(D)){ clues.push(q); cnt[q.t] = (cnt[q.t] || 0) + 1; D = T; if(full(clues)) break; }
  }
  if(!full(clues)) return null;
  // いらない手がかりを落とす
  for(const q of sh(clues)){ const rest = clues.filter(x => x !== q); if(rest.length >= (cfg.keep || 0) && full(rest)) clues = rest; }
  if(count(clues, N, C) !== 1) return null;
  const plain = (() => { const T = fresh(N, C); return propagate(T, clues, N, C) && solved(T); })();
  const sv = shave(fresh(N, C), clues, N, C);
  const sol = []; for(let c = 0; c < C; c++){ sol[c] = []; for(let k = 0; k < N; k++) sol[c][pos[c][k]] = k; }   // sol[c][部屋] = だれ
  // とっかかりの数：その手がかりだけで、何かがしぼれるもの
  const entries = clues.filter(q => { const T = fresh(N, C); propagate(T, [q], N, C); return size(T) < N * N * C; }).length;
  return { N, C, clues: sh(clues).map(q => { const [en, ja] = text(q); return { en, ja }; }), sol, plain, shaves: sv, entries, types: clues.map(q => q.t) };
}
module.exports = { make, CATS };
