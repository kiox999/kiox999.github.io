#!/usr/bin/env python3
"""けさの医療ニュース：公開前の点検。リポジトリのルートで python3 news/check.py [YYYY-MM-DD]
NG は直してから公開する。注意は、出典で確かめられる範囲で直す（水増しはしない）。"""
import json, os, re, statistics, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
dates = json.load(open('data/index.json', encoding='utf-8'))['dates']
day = sys.argv[1] if len(sys.argv) > 1 else max(dates)
D = json.load(open(f'data/{day}.json', encoding='utf-8'))
A = ('doc', 'med', 'pub')
ART = set('virus heart brain lungs kidney gut pill syringe dna child hospital coin factory scalpel monitor pollen cell paper'.split())
ng, warn = [], []
items = D['items']; ids = [i['id'] for i in items]
if day not in dates: ng.append('data/index.json に日付がない')
if len(set(ids)) != len(ids): ng.append('id が重なっている')
if D.get('headline') not in ids: ng.append('headline の記事がない')
if not 10 <= len(items) <= 15: warn.append(f'記事が{len(items)}本（目安12〜14本）')
def text(v): return ''.join(v) if isinstance(v, list) else (v or '')
size = {a: [] for a in A}
for i in items:
    n = i['id'].replace(day + '-', '')
    for k in ('tags', 'kind', 'art', 'title', 'rank', 'source', 'url', 'lead', 'body', 'tip', 'facts', 'points', 'checks', 'words', 'forme'):
        if not i.get(k): ng.append(f'{n}: {k} がない')
    if i.get('kind') not in ('国内', '論文', '海外'): ng.append(f'{n}: kind が違う')
    if i.get('art') not in ART: ng.append(f'{n}: art が違う')
    for a in A:
        t = (i.get('title') or {}).get(a, ''); s = (i.get('sub') or {}).get(a, '')
        if not t: ng.append(f'{n}: title.{a} がない')
        if len(t) > 34: ng.append(f'{n}: title.{a} が{len(t)}字（34字まで）')
        if '　' in t: ng.append(f'{n}: title.{a} に全角スペース（続きは sub へ）')
        if a == 'doc' and not s: ng.append(f'{n}: sub.doc がない')
        if len(s) > 55: ng.append(f'{n}: sub.{a} が{len(s)}字（55字まで）')
        c = len(text((i.get('lead') or {}).get(a))) + len(text((i.get('body') or {}).get(a))); size[a].append(c)
        if c < (200 if a == 'doc' else 100): warn.append(f'{n}: {a} の本文が短い（{c}字）')
for a, lim in (('doc', 300), ('med', 160), ('pub', 160)):
    m = int(statistics.median(size[a]))
    if m < lim: warn.append(f'{a} の本文の中央値が{m}字（目安{lim}字以上）')
    top = [i['id'] for i in items if (i.get('rank') or {}).get(a) == 3]
    if not 1 <= len(top) <= 3: ng.append(f'rank 3 が {a} で{len(top)}本（1〜3本）')
    dg = (D.get('digest') or {}).get(a) or []
    if len(dg) != 3: ng.append(f'digest.{a} が3行でない')
    for x in dg:
        if len(x) > 42: ng.append(f'digest.{a} が{len(x)}字（42字まで）：{x[:16]}…')
arts = [i.get('art') for i in items]
for k in set(arts):
    if arts.count(k) > 2: warn.append(f'同じ絵 {k} が{arts.count(k)}本')
nx = D.get('next') or []
if not 3 <= len(nx) <= 6: ng.append(f'next が{len(nx)}件（3〜6件）')
known = set()
for d in dates[:14]:
    try: known |= {i['id'] for i in json.load(open(f'data/{d}.json', encoding='utf-8'))['items']}
    except FileNotFoundError: pass
for x in nx:
    if not re.fullmatch(r'\d{4}-\d\d-\d\d', x.get('date', '')) or x['date'] < day: ng.append(f"next の日付が過ぎているか違う：{x.get('when')}")
    if not x.get('when') or not x.get('what'): ng.append('next に when / what がない')
    if x.get('id') and x['id'] not in known: warn.append(f"next のリンク先が直近14日にない：{x['id']}")
print(day, f'{len(items)}本')
for x in ng: print('NG  ', x)
for x in warn: print('注意', x)
print('NG なし' if not ng else f'NG {len(ng)}件')
sys.exit(1 if ng else 0)
