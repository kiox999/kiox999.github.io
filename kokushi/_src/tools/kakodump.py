# -*- coding: utf-8 -*-
"""事典の太字（過去問で問われたところ）を手で決めるための下書きを出す。
使い方: python3 -I kakodump.py <開始> <件数>  （出題数の多い順）"""
import sys, json, re
s = open('app/data/kokushi.js', encoding='utf8').read(); d = json.loads(s[s.index('{'):s.rindex('}') + 1])
Q = {q['id']: q for q in d['raw']['questions']}
def ans(q):
    ls = list(q.get('correct') or [])
    for a in q.get('alt') or []: ls += a
    return [q['choices']['abcdefgh'.index(L)] for L in ls if q.get('choices') and 'abcdefgh'.index(L) < len(q['choices'])]
def names(e):
    ns = [e['n']]; m = re.match(r'^(.+?)[（(]', e['n'])
    if m: ns.append(m.group(1))
    return ns
rows = []
for e in d['raw']['encyc']:
    qs = [Q[i] for i in e.get('q', []) if i in Q]
    qs = [q for q in qs if any(n in (q.get('explanation') or '')[:45] + ' ' + (q.get('exl') or '') + ' ' + ' '.join(ans(q)) for n in names(e))]
    if qs: rows.append((len(qs), e, qs))
rows.sort(key=lambda r: -r[0])
a, n = int(sys.argv[1]), int(sys.argv[2])
for cnt, e, qs in rows[a:a + n]:
    b = re.sub(r'\[/?(LIST|TABLE)\]', ' / ', e['b']).replace('{{', '').replace('}}', '')
    print('## %s (%d問)\n%s' % (e['n'], cnt, b))
    for q in qs[:25]:
        neg = bool(re.search(r'誤っている|適切でない|正しくない|でないのは|ないのはどれか|禁忌はどれか', q.get('stem') or ''))
        print('  - %s%s 正解:%s | %s' % (q['lab'], '（否定）' if neg else '', '／'.join(ans(q))[:40], (q.get('explanation') or '')[:70]))
print('TOTAL', len(rows), file=sys.stderr)
