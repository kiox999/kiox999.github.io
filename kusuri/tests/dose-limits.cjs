// Run with node kusuri/tests/dose-limits.cjs. Checks arithmetic, not clinical validity.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { drugs } = require('../data/drugs.json');
const source = fs.readFileSync(path.join(__dirname, '../app.js'), 'utf8');
const start = source.indexOf('function rnd(');
const end = source.indexOf('function calcHTML(');
assert(start >= 0 && end > start);
const calc = require('node:vm').runInNewContext(source.slice(start, end) + '\ncalc');
const weights = [0.3, 0.5, 1, 2, 3, 4, 5, 7, 9.99, 10, 10.01, 12, 15, 20, 25, 30, 35, 40, 50, 60, 70, 100, 150];
let tested = 0;
for (const drug of drugs) {
  for (const pc of drug.pc || []) {
    const label = drug.id + ' ' + pc.l;
    const before = tested;
    for (const w of weights) {
      const result = calc(pc, w);
      if (w < pc.minKg || w <= pc.overKg || w >= pc.underKg || w > pc.throughKg) {
        assert(result.error, label);
        continue;
      }
      assert(!result.error, label);
      assert(result.lo > 0 && result.hi >= result.lo && Number.isFinite(result.hi), label);
      assert(!/NaN|undefined|Infinity/.test(JSON.stringify(result)), label);
      const max = (w < 10 && pc.maxBelow10) || pc.max;
      if (max) {
        const factor = pc.per === pc.maxper ? 1 : pc.per === '日' ? 1 / result.times : result.times;
        assert(result.hi * factor <= max + 1e-8, label);
      }
      tested++;
    }
    assert(tested > before, label);
    for (const w of [0, -1, 150.1, NaN, Infinity]) assert(calc(pc, w).error, label);
  }
}
const run = (id, w) => calc(drugs.find(d => d.id === id).pc[0], w);
assert.equal(run('suplatast', 70).hi, 150);
assert.equal(run('lisinopril', 20).hi.toFixed(1), '1.4');
assert.equal(run('zinc-acetate', 9.9).max, 25);
assert.equal(run('zinc-acetate', 10).max, 75);
assert.equal(run('zinc-acetate', 20).hi, 15);
assert(run('zinc-acetate', 30).error);
console.log(tested, 'in-range calculations checked');

// Product-specific checks are separate from the generic arithmetic checks.
const byId = id => drugs.find(d => d.id === id);
const iv = byId('acetaminophen').pc.filter(p => p.cn === 'アセリオ');
assert.equal(iv.length, 2);
for (const pc of iv) {
  assert.equal(calc(pc, 100).hi, 500);
  assert.match(pc.n, /1500mg/);
}
assert.match(byId('midazolam').p, /5歳以上10歳未満/);
assert.match(byId('midazolam').pc[0].n, /0\.6mg\/kg/);
assert.match(byId('lorazepam').pc[0].l, /生後3か月以上/);
assert.equal(run('lorazepam', 100).hi, 4);
for (const d of drugs) {
  if (d.pc || d.rt) assert.match(d.v?.[2] || '', /^https:\/\//, d.id);
  for (const t of d.rt?.tables || []) {
    const rows = [...t.rows].sort((a, b) => (a.lo ?? -Infinity) - (b.lo ?? -Infinity));
    rows.forEach((r, i) => {
      assert((r.lo ?? -Infinity) < (r.hi ?? Infinity), d.id);
      if (i) assert.equal(rows[i-1].hi, r.lo, d.id);
    });
  }
}
