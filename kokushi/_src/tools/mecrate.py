# -*- coding: utf-8 -*-
"""MEC標準解説集PDFの「出題番号順一覧」と各問の「正答率（選択率）」を読む。
使い方: python3 -I mecrate.py <pdf> <out.json>"""
import sys, re, json
import pymupdf as fitz
pdf, out = sys.argv[1:3]
d = fitz.open(pdf)
# 1) 出題番号順一覧（問題番号が戻ったら次のブロック）
rates = {}; toks = []; started = False
for i in range(2, 40):
    t = d[i].get_text()
    if '出題番号順一覧' in t and '問No.' in t: started = True
    if not started: continue
    if '科目別一覧' in t[:60] or '正答率順一覧' in t[:60] or ('科目別' in t[:30]): break
    if '問No.' not in t: break
    toks += [x.strip() for x in t.split('\n')]
BL = 'ABCDEF'; bi = -1; prev = 999; want = True; cur = None; last = ''
for x in toks:
    if '正答率' in x and ('正解' in x or x.startswith('正答率')): want = True; continue
    if x in ('―', '－') or x.endswith('除外'):
        if cur is not None: rates['%s%d' % (BL[bi], cur)] = {'r': None, 'ex': 1}
        cur = None; want = True; continue
    if want and re.match(r'^\d{1,2}$', x):
        n = int(x)
        if n <= prev and n == 1: bi += 1
        prev = n; cur = n; want = False; continue
    m = re.search(r'(?:^|[\sa-e,|])(\d{1,3}\.\d)$', x) or re.match(r'^(\d{1,3}\.\d)$', x)
    if m and cur is not None and 0 <= bi < 6:
        rates.setdefault('%s%d' % (BL[bi], cur), {'r': float(m.group(1)), 'a': (x[:m.start(1)].strip() or last)}); cur = None; want = True
    last = x
# 2) 各問の選択率
sel = {}
pat = re.compile(r'(\d{1,2})：(\d{1,3}(?:\.\d)?)％（([^）]*)）')
for i in range(len(d)):
    t = d[i].get_text()
    if '正答率（選択率）' not in t and '％（ａ' not in t: continue
    for m in pat.finditer(t.replace('\n', '')):
        n, r, s = m.groups(); ch = {}
        for cm in re.finditer(r'([ａ-ｈa-h])\s*(\d{1,3}(?:\.\d)?)％', s):
            ch[chr(ord(cm.group(1)) - 0xFEE0) if cm.group(1) > 'z' else cm.group(1)] = float(cm.group(2))
        hit = [b for b in 'ABCDEF' if ('%s%s' % (b, n)) in rates and abs((rates['%s%s' % (b, n)]['r'] or -9) - float(r)) < 0.15 and 'ch' not in rates['%s%s' % (b, n)]]
        if len(hit) >= 1: rates['%s%s' % (hit[0], n)]['ch'] = ch; sel['%s%s' % (hit[0], n)] = 1
        else: sel['?%s_%s' % (n, r)] = 0
json.dump({'rates': rates, 'unmatched': [k for k, v in sel.items() if not v]}, open(out, 'w'), ensure_ascii=False, indent=0)
import collections
c = collections.Counter(k[0] for k in rates)
print(pdf.split('/')[-1], 'rates', len(rates), dict(sorted(c.items())), 'with_choices', sum('ch' in v for v in rates.values()), 'unmatched', sum(1 for v in sel.values() if not v))
