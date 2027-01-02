#!/usr/bin/env node
// カシオレ工房 見直しの台帳。使い方は README.md
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import vm from 'node:vm';
const HERE = path.dirname(new URL(import.meta.url).pathname), BASE = process.env.FC_BASE || path.dirname(HERE);
const R = { k: path.join(BASE, 'kiox999.github.io'), s: path.join(BASE, 'senmoni'), d: path.join(BASE, 'iryou-kiki-dojo-') };
const LED = path.join(HERE, 'ledger.json');
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date());
const days = d => Math.round((Date.parse(today) - Date.parse(d)) / 864e5);
const rd = f => fs.readFileSync(f, 'utf8'), js = f => JSON.parse(rd(f));
const win = f => { const w = {}; vm.runInNewContext(rd(f), { window: w }); return w; };
const sha = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 10);
const EVERY = { S: 120, A: 180, B: 365, C: 730, N: 9999 };          // 見直す間隔（日）
const SLOTS = { S: 8, A: 6, B: 5, C: 1, N: 1 };                      // 1回の件数
const MAXCH = 8000;
const RISK = /mg|μg|mEq|単位\/|mL\/kg|用量|禁忌|投与量|J\/kg|\dJ|ガイドライン|診断基準|感染症法|届け?出|接種/;

const qtext = q => {
  const c = (q.choices || []).map((x, i) => { const l = 'abcdefghij'[i]; return `${(q.correct || []).includes(l) ? '○' : '　'}${l} ${x}${q.notes && q.notes[l] ? ' ―― ' + q.notes[l] : ''}`; }).join('\n');
  return `【問${q.lab || q.id}】${q.case ? q.case + '\n' : ''}${q.stem}\n${c}\n要点：${q.explanation || ''}` + (q.exl ? `\n解説：${q.exl}` : '') + (q.deepdive ? `\n関連：${q.deepdive}` : '') +
    (q.trick ? '\n差し替え：' + q.trick.map(t => `${t.l}${t.s}${t.t}（${t.w}）`).join('／') : '') + (q.qq ? '\n一問一答：' + q.qq.join('／') : '');
};
const chunk = (arr, max, len) => { const o = [[]]; let n = 0; for (const x of arr) { const l = len(x); if (n + l > max && o.at(-1).length) { o.push([]); n = 0; } o.at(-1).push(x); n += l; } return o.filter(x => x.length); };

function units() {
  const U = new Map(), add = (id, tier, files, text, pri = 5, extra = {}) => U.set(id, { id, tier, files, text, pri, h: sha(text), ...extra });
  // くすり：くすり帳・専門医の薬剤事典・国試の薬剤事典を同じ薬でまとめる
  const drugs = js(R.k + '/kusuri/data/drugs.json').drugs, sr = win(R.s + '/data/ref.js').BOARD_REF, kr = win(R.k + '/kokushi/data/ref.js').BOARD_REF;
  const norm = s => s.replace(/[（(].*$/, '').trim(), D = new Map();
  const put = (n, k, v) => { if (!D.has(n)) D.set(n, {}); D.get(n)[k] = v; };
  for (const x of [...drugs].sort((p, q) => (norm(p.n) !== p.n) - (norm(q.n) !== q.n))) put(D.has(norm(x.n)) && D.get(norm(x.n)).ku ? x.n : norm(x.n), 'ku', x);
  for (const x of sr.drugs) put(norm(x.n), 'se', x);
  for (const x of kr.drugs) put(norm(x.n), 'ko', x);
  for (const [n, o] of D) {
    const f = [], t = [], x = o.ku;
    if (x) { f.push('k:kusuri/data/drugs.json'); const { id, cat, k, v, ...b } = x; t.push('■くすり帳 ' + JSON.stringify(b, null, 1).replace(/\n\s*/g, '\n'), v ? '登録資料：' + v.slice(1).join(' ') : '登録資料：なし'); }
    if (o.se) { f.push('s:data/ref.js'); t.push('■専門医の薬剤事典 ' + (o.se.br || []).join('・') + '\n' + o.se.b); }
    if (o.ko) { f.push('k:kokushi/data/ref.js'); t.push('■国試の薬剤事典\n' + o.ko.b); }
    const unv = x && (x.pc || []).some(p => p.lab === 0), onco = x && x.cat === 'onco';
    const tier = (x && ((x.hi && !onco) || x.pc)) || o.se ? 'S' : (x && x.hi) || o.ko ? 'A' : 'B';
    add('drug:' + n, tier, f, t.join('\n'), unv ? 1 : x && x.pc && x.hi ? 2 : x && x.pc ? 3 : x && x.hi ? 3 : 4);
  }
  const kd = f => js(`${R.k}/kusuri/data/${f}.json`);
  for (const [g, l] of kd('infect').groups) for (const x of l) add('infect:' + x.n, 'S', ['k:kusuri/data/infect.json'], g + '\n' + JSON.stringify(x, null, 1), 2);
  for (const g of kd('switch').groups) add('switch:' + g.name, 'S', ['k:kusuri/data/switch.json'], JSON.stringify(g), 2);
  const sp = kd('spectrum'); chunk(sp.rows, 8, () => 1).forEach((c, i) => add('spectrum:' + (i + 1), 'A', ['k:kusuri/data/spectrum.json'], '列：' + JSON.stringify(sp.cols) + '\n' + c.map(r => JSON.stringify(r)).join('\n'), 2));
  add('spectrum:真菌', 'A', ['k:kusuri/data/spectrum.json'], JSON.stringify(sp.fungi), 2);
  add('combo:配合剤の含量', 'B', ['k:kusuri/data/combo.json'], JSON.stringify(kd('combo').list), 2);
  for (const g of kd('kampo').groups) add('kampo:' + g[0], 'C', ['k:kusuri/data/kampo.json'], JSON.stringify(g));
  chunk(sr.terms, 10, () => 1).forEach((c, i) => add('terms:' + (i + 1), 'B', ['s:data/ref.js'], c.map(x => x.n + '：' + x.b).join('\n\n')));
  // 疾患：専門医3科と国試の事典・問題を、同じ項目名でまとめる
  const T = new Map(), tp = n => { if (!T.has(n)) T.set(n, { e: [], q: [], f: new Set() }); return T.get(n); }, NM = { naika: '内科', kyukyu: '救急', shouni: '小児科', kokushi: '国試' };
  for (const s of ['naika', 'kyukyu', 'shouni', 'kokushi']) {
    const file = s === 'kokushi' ? 'k:kokushi/data/kokushi.js' : `s:data/${s}.js`, B = win(s === 'kokushi' ? R.k + '/kokushi/data/kokushi.js' : `${R.s}/data/${s}.js`).BOARD_DATA;
    const own = new Map();
    for (const e of B.raw.encyc) { const t = tp(e.n); t.e.push([NM[s], e.b]); t.f.add(file); for (const i of e.q || []) if (!own.has(i)) own.set(i, e.n); }
    const lab = new Map(); for (const x of B.quickqa || []) if (x.src) { if (!lab.has(x.src)) lab.set(x.src, []); lab.get(x.src).push(qatext(x)); }
    for (const q of B.raw.questions) { const n = q.dd || own.get(q.id) || (s === 'kokushi' ? '国試 ' + q.category : NM[s] + ' ' + q.category), t = tp(n); t.q.push([NM[s], { ...q, qq: q.lab && lab.get(q.lab) }]); t.f.add(file); }
    const by = new Map(); for (const x of B.quickqa || []) if (!x.src) { const n = x.k || NM[s] + ' ' + x.c; if (!by.has(n)) by.set(n, []); by.get(n).push(qatext(x)); }
    for (const [n, l] of by) { const t = tp(n); t.x = [...(t.x || []), `■一問一答（${NM[s]}）\n` + l.join('\n')]; t.f.add(file); }
  }
  for (const [n, t] of T) {
    const parts = [...t.e.map(([s, b]) => `■事典（${s}） ${n}\n${b}`), ...(t.x || []), ...t.q.map(([s, q]) => `■${s} ${qtext(q)}`)];
    chunk(parts, MAXCH, x => x.length).forEach((c, i) => { const x = c.join('\n\n'), er = t.f.has('s:data/kyukyu.js'); add(`topic:${n}${i ? '#' + (i + 1) : ''}`, RISK.test(x) ? 'A' : 'B', [...t.f], x, (er ? 2 : 4) + (i ? 1 : 0)); });
  }
  // コードの中に文章があるもの：日本語（英語教材は英語も）を含む行だけを行番号つきで
  const code = (pre, tier, key, files, pri) => { for (const f of files) { const ls = rd(path.join(R[key], f)).split('\n').map((l, i) => [i + 1, l]).filter(([, l]) => /[ぁ-んァ-ヶ一-龥]{2}/.test(l) && !/^\s*(\/\/|\/\*|\*)/.test(l)).map(([i, l]) => `${i}: ${l.trim().slice(0, 3000)}`);
    chunk(ls, MAXCH, l => l.length).forEach((c, i) => add(`${pre}:${path.basename(f).replace(/\.\w+$/, '')}#${i + 1}`, tier, [`${key}:${f}`], c.join('\n'), pri)); } };
  code('dojo', 'S', 'd', ['js/pump.js', 'apps/vent.html', 'apps/defib.html'], 2);
  code('dojo', 'A', 'd', ['js/aline.js', 'js/drain.js', 'js/oxygen.js', 'js/more.js', 'js/case.js', 'js/dan.js'], 2);
  code('fnah', 'A', 'k', ['fnah/index.html'], 2);
  code('eigo', 'B', 'k', ['eigo/triage.js', 'eigo/drama.js', 'eigo/drama2.js']);
  code('eigo', 'C', 'k', ['eigo/data.js', 'eigo/data2.js', 'eigo/data3.js', 'eigo/data4.js', 'eigo/data5.js', 'eigo/data6.js', 'eigo/data7.js', 'eigo/course.js']);
  for (const d of js(R.k + '/news/data/index.json').dates) { const f = `news/data/${d}.json`; if (fs.existsSync(path.join(R.k, f))) add('news:' + d, days(d) <= 14 ? 'N' : 'C', ['k:' + f], rd(path.join(R.k, f)), 0, { day: d }); }
  // 講義と症例は毎日の流れで確認ずみ。180日たったものだけ見直す
  for (const [p, f] of [['kogi', 'kogi'], ['shorei', 'kogi/shorei']]) for (const x of js(`${R.k}/${f}/data/index.json`).items) { const g = `${f}/${x.url}`; if (fs.existsSync(path.join(R.k, g))) add(`${p}:${x.date}${p === 'kogi' ? '-' + x.dept : ''}`, 'A', ['k:' + g], rd(path.join(R.k, g)).replace(/<(script|style)(?![^>]*json)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), 3, { base: x.date }); }
  return U;
}
function qatext(x) { return x.t === 'ab' ? `${x.q}［A ${x.A}／B ${x.B}］→${x.a}（${x.e || ''}）` : `${x.q || x.s || JSON.stringify(x)}→${x.a === true ? '○' : x.a === false ? '×' : x.a}（${x.e || ''}）`; }

const load = () => fs.existsSync(LED) ? js(LED) : { units: {}, flags: {} };
const save = L => { const s = o => Object.keys(o).sort().map(k => ' ' + JSON.stringify(k) + ':' + JSON.stringify(o[k])).join(',\n'); fs.writeFileSync(LED, `{"units":{\n${s(L.units)}\n},"flags":{\n${s(L.flags)}\n}}\n`); };
function due(u, L) {   // 小さいほど先。null は今は不要
  const r = L.units[u.id]; if (L.flags[u.id]) return 0;
  if (r) { if (r.r === 'hold') return days(r.d) >= 14 ? 1 : null; if (!u.base && r.h !== u.h) return 2; return days(r.d) >= EVERY[u.tier] ? 4 : null; }
  if (u.base) return days(u.base) >= EVERY[u.tier] ? 4 : null;
  return 3;
}
const [cmd, ...a] = process.argv.slice(2), opt = k => { const i = a.indexOf('--' + k); return i < 0 ? null : a.splice(i, 2)[1]; };
if (cmd === 'next') {
  const U = units(), L = load(), x = Number(opt('x') || 1);
  for (const t of 'SANBC') {
    const l = [...U.values()].filter(u => u.tier === t).map(u => [due(u, L), u]).filter(([d]) => d !== null)
      .sort((p, q) => p[0] - q[0] || p[1].pri - q[1].pri || (t === 'N' ? (p[1].id < q[1].id ? 1 : -1) : sha(p[1].id) < sha(q[1].id) ? -1 : 1));
    for (const [d, u] of l.slice(0, Math.round(SLOTS[t] * x))) console.log(`${t}\t${u.id}\t${u.text.length}字\t${['優先：' + L.flags[u.id], '保留の再確認', '中身が変わった', '初回', '期限'][d]}`);
  }
} else if (cmd === 'show') { const U = units(); for (const id of a) { const u = U.get(id); console.log(u ? `===== ${id}（${u.tier}） ${u.files.join(' ')}\n${u.text}\n` : `なし：${id}`); }
} else if (cmd === 'find') { const U = units(); const re = new RegExp(a[0]); for (const u of U.values()) { const m = u.text.match(re); if (m) console.log(u.id + '\t…' + u.text.slice(Math.max(0, m.index - 50), m.index + m[0].length + 70).replace(/\n/g, ' ') + '…'); }
} else if (cmd === 'done') { // done <id> ok|fix|hold [--src 出典] [--note メモ]
  const src = opt('src'), note = opt('note'), [id, r] = a, U = units(), L = load(), u = U.get(id);
  if (!u || !['ok', 'fix', 'hold'].includes(r)) throw new Error('id か結果が違う: ' + id + ' ' + r);
  if (!src) throw new Error('--src（確かめた資料）が要る');
  L.units[id] = { h: u.h, d: today, r, src, ...(note ? { note } : {}) }; delete L.flags[id]; save(L);
  if (r !== 'ok') fs.appendFileSync(path.join(HERE, 'log', today.slice(0, 7) + '.md'), `- ${today}【${r === 'fix' ? '修正' : '保留'}】${id}：${note || ''}（${src}）\n`);
  console.log('記録', id, r);
} else if (cmd === 'flag') { // flag <正規表現> <理由> [--go 1]
  const go = opt('go'), re = new RegExp(a[0]), U = units(), L = load(); const l = [...U.values()].filter(u => re.test(u.text));
  console.log(l.length + '件', l.slice(0, 40).map(u => u.id).join(' ')); if (go) { for (const u of l) L.flags[u.id] = a[1]; save(L); }
} else if (cmd === 'rep') { // rep <patch.json>  [{file:"k:path", old, new, n?}] 完全一致で置きかえ。JSONの中なら \n や " も合わせる
  const P = js(a[0]), buf = new Map();
  for (const p of P) { const f = path.join(R[p.file[0]], p.file.slice(2)); let s = buf.get(f) ?? rd(f); const e = x => JSON.stringify(x).slice(1, -1); let [o, w] = [p.old, p.new]; let n = s.split(o).length - 1; if (!n) { [o, w] = [e(o), e(w)]; n = s.split(o).length - 1; } if (n !== (p.n || 1)) throw new Error(`${p.file}: ${n}か所（予定${p.n || 1}）: ${p.old.slice(0, 60)}`); buf.set(f, s.split(o).join(w)); }
  for (const [f, s] of buf) { fs.writeFileSync(f, s); console.log('直した', f); }
} else if (cmd === 'stat') { const U = units(), L = load(), c = {}; for (const u of U.values()) { const o = c[u.tier] ??= { 全: 0, 済: 0, 保留: 0, 残: 0 }; o.全++; if (L.units[u.id]?.r === 'hold') o.保留++; else if (due(u, L) === null) o.済++; else o.残++; } console.table(c); console.log('優先の印', Object.keys(L.flags).length);
} else console.log('next | show <id…> | find <正規表現> | done <id> ok|fix|hold --src … --note … | rep <patch.json> | flag <正規表現> <理由> --go 1 | stat');
