// node kusuri/test-interactions.cjs
const assert = require('node:assert/strict');
const src = require('node:fs').readFileSync(__dirname + '/app.js', 'utf8');
const drugs = require('./data/drugs.json').drugs;
const pairs = new Function(src.slice(src.indexOf('function ixNames('), src.indexOf('var ixMode =')) + ';return ixPairs')();
const drug = id => {
  const d = drugs.find(d => d.id === id);
  assert.ok(d, id);
  return d;
};
const donors = ['nitroglycerin','nitroglycerin-patch','isosorbide-dinitrate','isosorbide-dinitrate-inj',
  'isosorbide-mononitrate','nicorandil','nitroprusside','amyl-nitrite'];
const inhibitors = ['sildenafil','sildenafil-2','vardenafil','tadalafil','tadalafil-2','tadalafil-3','macitentan-tadalafil'];
let checked = 0;
function check(a,b) {
  for (const list of [[a,b],[b,a]]) {
    const rows = pairs(list.map(drug));
    assert.equal(rows.length, 1, list.join(','));
    assert.equal(rows[0][2], '禁忌');
    assert.equal(rows[0][3].includes('狭心症'), list.includes('amyl-nitrite'));
  }
  checked++;
}
for (const d of donors) for (const p of inhibitors) check(d,p);
for (const d of [...donors,...inhibitors,'vericiguat']) check('riociguat',d);
for (const id of ['silver-nitrate','bismuth-subnitrate','vericiguat'])
  assert.ok(!pairs([drug(id),drug('sildenafil')]).some(r => r[2] === '禁忌'));
const mix = pairs(['meropenem','valproic-acid','tadalafil','nicorandil'].map(drug));
assert.ok(mix.some(r => r[0].id === 'meropenem' && r[2] === '禁忌'));
assert.ok(mix.some(r => r[0].id === 'tadalafil' && r[2] === '禁忌'));
console.log(checked + ' pairs passed in both orders');
