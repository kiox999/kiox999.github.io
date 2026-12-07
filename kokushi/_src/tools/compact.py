# -*- coding: utf-8 -*-
"""解説の下書き（簡易書式）を content/<回>/*.jsonl に変換する。
使い方: python3 -I compact.py <下書き.txt> <出力.jsonl>
書式（1問ぶん）:
  @A1|分野|easy|medium|hard
  p: 暗記ポイント
  x: 解説
  a: 選択肢aの理由   （b: c: … も同様。計算問題は省く）
  o+: 正しい文 || 補足          （○の一問一答）
  o-: 誤った文 || 補足          （×の一問一答）
  ab: 問い || 正しい方 || 誤った方 || 補足   （2択。左右は問題番号から決める）
"""
import sys, json, hashlib
src, dst = sys.argv[1], sys.argv[2]
out, cur = [], None
for ln, line in enumerate(open(src, encoding='utf8'), 1):
    line = line.rstrip('\n')
    if not line.strip():
        continue
    if line.startswith('@'):
        i, c, d = line[1:].split('|')
        cur = {'id': i.strip(), 'c': c.strip(), 'd': d.strip(), 'p': '', 'x': '', 'n': {}, 'qa': []}
        out.append(cur); continue
    k, _, v = line.partition(':')
    k = k.strip(); v = v.strip()
    assert cur is not None and v, (ln, line)
    if k in ('p', 'x'):
        cur[k] = v
    elif len(k) == 1 and k in 'abcdefghi':
        cur['n'][k] = v
    elif k in ('o+', 'o-'):
        q, _, e = v.partition('||')
        cur['qa'].append({'t': 'ox', 'q': q.strip(), 'e': e.strip(), 'a': k == 'o+'})
    elif k == 'ab':
        p = [x.strip() for x in v.split('||')]
        assert len(p) == 4, (ln, line)
        q, ok, ng, e = p
        sw = int(hashlib.md5((cur['id'] + q).encode()).hexdigest(), 16) % 2
        cur['qa'].append({'t': 'ab', 'q': q, 'A': ng if sw else ok, 'B': ok if sw else ng, 'a': 'B' if sw else 'A', 'e': e})
    else:
        raise SystemExit('%s:%d 不明な行 %s' % (src, ln, line))
for o in out:
    assert o['p'] and o['x'], o['id']
with open(dst, 'w', encoding='utf8') as f:
    for o in out:
        f.write(json.dumps(o, ensure_ascii=False) + '\n')
print(dst, len(out))
