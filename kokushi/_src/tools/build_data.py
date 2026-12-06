# -*- coding: utf-8 -*-
"""raw.json（extract.py の出力）と解説（content/<回>/*.jsonl）から、アプリのデータ data/k<回>.js を作る。
使い方: python3 -I build_data.py <回> <buildの場所> <contentの場所> <appの場所>
"""
import sys, json, re, os, glob, shutil
KAI, BUILD, CONTENT, APP = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
sid = 'k' + KAI
raw = json.load(open(os.path.join(BUILD, 'raw.json'), encoding='utf8'))
CATS = ["総論","循環器","呼吸器","消化管","肝・胆・膵","腎・泌尿器","内分泌・代謝","血液","免疫・アレルギー・膠原病","感染症","神経","精神","小児","産科","婦人科・乳腺","救急・中毒","外科・麻酔","整形外科","皮膚科","眼科","耳鼻咽喉科","放射線","公衆衛生"]
HISSHU = {'B', 'E'}  # 第118回以降、必修はBとEブロック

SUB = str.maketrans('0123456789+-－＋=()', '₀₁₂₃₄₅₆₇₈₉₊₋₋₊₌₍₎')
SUP = str.maketrans('0123456789+-－＋=()', '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁻⁺⁼⁽⁾')
def uni(t):
    if t is None:
        return t
    def f(m, tab):
        x = m.group(1)
        y = x.translate(tab)
        return y if all(c not in '0123456789+-－＋=()' for c in y) and y != x or x == '' else x
    t = re.sub(r'<sub>(.*?)</sub>', lambda m: (m.group(1).translate(SUB) if re.fullmatch(r'[0-9+\-－＋=()]+', m.group(1)) else m.group(1)), t)
    t = re.sub(r'<sup>(.*?)</sup>', lambda m: (m.group(1).translate(SUP) if re.fullmatch(r'[0-9+\-－＋=()]+', m.group(1)) else m.group(1)), t)
    t = t.replace('&lt;', '<').replace('&gt;', '>').replace('&amp;', '&')
    return t

content = {}
qa_all = []
for fn in sorted(glob.glob(os.path.join(CONTENT, '*.jsonl'))):
    for ln, line in enumerate(open(fn, encoding='utf8'), 1):
        line = line.strip()
        if not line:
            continue
        try:
            o = json.loads(line)
        except Exception as e:
            raise SystemExit('%s:%d %s' % (fn, ln, e))
        content[o['id']] = o

BI = 'ABCDEF'
qs = []
missing = []
for r in raw['questions']:
    qid = r['id']; blk = r['block']; no = r['no']
    num = (BI.index(blk) + 1) * 100 + no
    c = content.get(qid)
    if not c:
        missing.append(qid)
        c = {}
    tail = re.compile(r'\s*別\s*冊\s*No\.\s*\d+[\sＡ-ＥA-E、，,]*$')
    stem = tail.sub('', uni(r['stem']))
    case = r.get('case') and tail.sub('', uni(r.get('case')))
    clinical = bool(case) or bool(re.match(r'^\s*(\d+\s*(歳|か月)|生後|日齢|在胎)', stem))
    q = {'id': num, 'lab': '%s%s%d' % (KAI, blk, no), 'blk': blk, 'no': no,
         'category': c.get('c', '総論'), 'qtype': 'clinical' if clinical else 'general',
         'difficulty': c.get('d', 'medium'), 'stem': stem,
         'choices': [uni(x) for x in r.get('choices') or []],
         'correct': r['answer'] if isinstance(r['answer'], list) else [r['answer']],
         'image': None,
         'explanation': c.get('p', '解説を準備中です。'),
         'notes': c.get('n', {}),
         'exl': c.get('x', '')}
    if blk in HISSHU:
        q['hisshu'] = 1
    if case:
        q['case'] = case; q['caseRange'] = r['caseRange']
    if r.get('calc'):
        q['calc'] = uni(r['calc']); q['choices'] = []
    if r.get('tbl'):
        q['tbl'] = r['tbl']
    if r.get('figs'):
        q['figs'] = r['figs']
    if c.get('k'):
        q['kinki'] = c['k']
    assert q['category'] in CATS, (qid, q['category'])
    if c.get('n'):
        assert sorted(c['n'].keys()) == list('abcde')[:len(q['choices'])], (qid, c['n'].keys())
    qs.append(q)
    for j, x in enumerate(c.get('qa', [])):
        item = {'id': len(qa_all) + 1, 't': x.get('t', 'ox'), 'c': q['category'], 'q': x['q'], 'e': x['e'], 'src': q['lab']}
        if item['t'] == 'ox':
            assert isinstance(x['a'], bool), (qid, x)
            item['a'] = x['a']
        else:
            item['A'] = x['A']; item['B'] = x['B']; item['a'] = x['a']
            assert x['a'] in ('A', 'B'), (qid, x)
        qa_all.append(item)

data = {'raw': {'questions': qs, 'images': {}, 'encyc': []}, 'quickqa': qa_all}
os.makedirs(os.path.join(APP, 'data', sid), exist_ok=True)
with open(os.path.join(APP, 'data', sid + '.js'), 'w', encoding='utf8') as f:
    f.write('window.BOARD_DATA = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
for sub in ('fig', 'tbl'):
    d = os.path.join(APP, 'data', sid, sub)
    if os.path.isdir(d):
        shutil.rmtree(d)
    shutil.copytree(os.path.join(BUILD, sub), d)
print('questions', len(qs), 'quickqa', len(qa_all), 'missing content', len(missing), (missing[:10] if missing else ''))
