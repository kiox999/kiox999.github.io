#!/usr/bin/env python3
"""小児量の式に「登録資料で確かめた」印をつける。lab.py <一般名> <式の名前> <1=資料に同じ数値がある | 0=ない（画面に「添文で未確認」と出る）>
_src の pc を直したあとに使う。そのあと build.py。"""
import json, os, runpy, sys
H = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(H, '..', 'pcfix.json')
name, label, val = sys.argv[1], sys.argv[2], int(sys.argv[3])
D = json.load(open(os.path.join(H, '..', '..', 'data', 'drugs.json'), encoding='utf-8'))['drugs']
ps = [p for d in D if d['n'] == name for p in d.get('pc', []) if p['l'] == label]
if len(ps) != 1: raise SystemExit('式が見つからない（先に build.py）')
J = json.load(open(F, encoding='utf-8'))
k = '|'.join(str(ps[0].get(x)) for x in ('l', 'lo', 'hi', 'u', 'per', 'max', 'maxper'))
now = {'|'.join(str(p.get(x)) for x in ('l', 'lo', 'hi', 'u', 'per', 'max', 'maxper')) for d in D if d['n'] == name for p in d.get('pc', [])}
J['lab'][name] = {**{a: b for a, b in J['lab'].get(name, {}).items() if a in now}, k: val}   # 直す前の式の印は消す
json.dump(J, open(F, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('ok', name, label, val)
