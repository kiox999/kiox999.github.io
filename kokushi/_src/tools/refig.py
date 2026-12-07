# -*- coding: utf-8 -*-
"""別冊のラベルをOCRで読んだ回（第112回）：問題文の「別冊No. 7Ａ」などの参照をもとに図を整える。
1) 問題番号つきで読めた図は、その問題の参照に合わせてラベルを直す
2) 問題番号が読めなかった図は、ラベルが参照と合えばその問題へ
3) ラベルも読めなかった図のページは、前後の図の番号から抜けている参照を順に当てる
使い方: python3 -I refig.py build/112/raw.json"""
import sys, json, re
p = sys.argv[1]; d = json.load(open(p, encoding='utf8'))
for q in d['questions']:  # 第112回C16：ローマ数字の字形が制御文字で出る
    q['choices'] = [c.replace('第\x0c因子', '第Ⅻ因子') for c in q.get('choices', [])]
Z = str.maketrans('ＡＢＣＤＥＦＧＨ０１２３４５６７８９，、', 'ABCDEFGH0123456789,,')
def refs(q):
    t = json.dumps({k: v for k, v in q.items() if k != 'figs'}, ensure_ascii=False).translate(Z)
    out = []
    for m in re.finditer(r'別冊No\.\s*(\d+)\s*([A-H](?:\s*[,～~]\s*[A-H])*)?', t):
        n = int(m.group(1)); ls = m.group(2)
        if not ls:
            out.append((n, '')); continue
        for pt in re.split(r'\s*,\s*', ls):
            if re.search(r'[～~]', pt):
                a, b = re.split(r'\s*[～~]\s*', pt); out += [(n, chr(c)) for c in range(ord(a), ord(b) + 1)]
            else:
                out.append((n, pt.strip()))
    return list(dict.fromkeys(out))
def parse(label):
    m = re.match(r'\s*No\.\s*(\d+)\s*([A-H])?', label)
    return (int(m.group(1)), m.group(2) or '') if m else None
pg = lambda src: int(re.search(r'_(\d+)_', src).group(1))
for blk in 'ABCDEF':
    qs = [q for q in d['questions'] if q['block'] == blk]
    R = {q['id']: refs(q) for q in qs}
    owner = {}  # (n,l) -> 図
    # 1)
    for q in qs:
        r = R[q['id']]; figs = q.get('figs', [])
        if not figs:
            continue
        if not r:  # 参照のない問題に付いた図（問題番号の読み違い）は、ラベルで持ち主を決め直す
            for f in figs:
                k = parse(f['label'])
                if k and k not in owner: owner[k] = f
            q['figs'] = []
            continue
        free = [x for x in r if x not in owner]
        for f in sorted(figs, key=lambda f: f['src']):
            if '・' in f['label']:
                continue
            k = parse(f['label'])
            if k not in r:
                k = free[0] if free else None
                if k:
                    f['label'] = 'No. %d%s' % k
            if k:
                owner[k] = f
                if k in free: free.remove(k)
    # 2) 3)
    unl = sorted([u for u in d.get('unlabeled', []) if u['block'] == blk], key=lambda u: u['src'])
    allref = sorted({x for v in R.values() for x in v})
    for u in unl:
        k = parse(u.get('label', '') or '')
        if k and k in allref and k not in owner:
            owner[k] = {'src': u['src'], 'label': 'No. %d%s' % k}; u['done'] = 1
    for u in unl:
        if u.get('done'):
            continue
        p0 = pg(u['src'])
        known = sorted((pg(f['src']), k) for k, f in owner.items())
        lo = max([k for pp, k in known if pp < p0], default=(0, ''))
        hi = min([k for pp, k in known if pp > p0], default=(999, ''))
        cand = [x for x in allref if x not in owner and lo < x < hi]
        if cand:
            owner[cand[0]] = {'src': u['src'], 'label': 'No. %d%s' % cand[0]}
            print('ASSIGN', blk, p0, cand[0])
    for q in qs:
        r = R[q['id']]
        if not r:
            continue
        got = []
        for k in r:
            f = owner.get(k)
            if f is None and k[1] == '':
                f = next((owner[x] for x in sorted(owner) if x[0] == k[0]), None)
            if f and f not in got:
                got.append(f)
        for f in q.get('figs', []):  # まとめた図（・つき）はそのまま
            if '・' in f['label'] and f not in got:
                got.append(f)
        miss = [k for k in r if k not in owner and not (k[1] == '' and any(x[0] == k[0] for x in owner))]
        if miss:
            print('MISS', q['id'], miss)
        q['figs'] = got
json.dump(d, open(p, 'w', encoding='utf8'), ensure_ascii=False)
