#!/usr/bin/env python3
"""照合待ちの薬を優先順に出す: ハイリスク → 小児量計算つき → それ以外。python3 queue.py [件数]"""
import json, os, sys
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'drugs.json')
d = json.load(open(p, encoding='utf-8'))['drugs']
todo = [x for x in d if not x.get('v')]
order = lambda x: (0 if x.get('hi') and x['cat'] != 'onco' else 1 if x.get('pc') else 2 if x.get('hi') else 3)
todo.sort(key=order)
n = int(sys.argv[1]) if len(sys.argv) > 1 else 12
print(f"照合済み {len(d)-len(todo)} / {len(d)}")
for x in todo[:n]: print(x['n'], '|', '・'.join(x['b'][:2]))
