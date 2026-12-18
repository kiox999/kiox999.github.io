#!/usr/bin/env python3
"""pc 行の形が崩れていたら直す。量が読めない行は消して p に書かれているものとする。"""
import glob, os, re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
UNITS = r'(mg|μg|g|mL|単位|mEq|mmol)'
DOSE_RE = re.compile(r'^([\d.]+)(?:\s*-\s*([\d.]+))?\s*' + UNITS + r'/kg/(回|日)(?:\s*分(\d))?$')
MAX_RE = re.compile(r'^上限\s*([\d.,]+)\s*' + UNITS + r'/(回|日)$')
CONC_RE = re.compile(r'^([\d.]+)\s*(mg|μg|g|単位|mEq|mmol)/(mL|g)\s*(.*)$')
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
fixed = []
for p in sorted(glob.glob(os.path.join(SRC, '*.txt'))):
    L = open(p, encoding='utf-8').read().split('\n')
    out = []
    for i, l in enumerate(L):
        if not l.startswith('pc '):
            out.append(l); continue
        parts = [t.strip() for t in l[3:].split(';')]
        while len(parts) < 5: parts.append('')
        label, dose, how, cap, conc = parts[:5]
        m = re.match(r'^(.*?)\s*分(\d)〜(\d)$', dose)
        if m:
            dose = m.group(1); how = f'1日{m.group(2)}〜{m.group(3)}回に分けて、' + how
        m = re.match(r'^(.*?/kg/(?:回|日))\s+(1日\d+回)$', dose)
        if m: dose = m.group(1); how = m.group(2) + '、' + how
        m = re.match(r'^(.*?/kg)$', dose)
        if m and DOSE_RE.match(dose + '/回'): dose = dose + '/回'
        m = re.match(r'^(.*?)\s*分(\d)-(\d)$', dose)
        if m: dose = m.group(1); how = f'1日{m.group(2)}〜{m.group(3)}回に分けて、' + how
        if not DOSE_RE.match(dose):
            fixed.append(f'{os.path.basename(p)}:{i+1} 削除 {l}'); continue
        dm = DOSE_RE.match(dose)
        if cap:
            cm = MAX_RE.match(cap)
            if not cm or cm.group(2) != dm.group(3):
                how = (how + f'（{cap}）') if how else f'（{cap}）'; cap = ''
                fixed.append(f'{os.path.basename(p)}:{i+1} 上限を文へ')
        if conc and not CONC_RE.match(conc):
            fixed.append(f'{os.path.basename(p)}:{i+1} 濃度を空に（{conc}）'); conc = ''
        parts = [label, dose, how, cap, conc]
        while parts and parts[-1] == '': parts.pop()
        out.append('pc ' + ' ; '.join(parts))
    open(p, 'w', encoding='utf-8').write('\n'.join(out))
print('\n'.join(fixed) if fixed else 'ok')
