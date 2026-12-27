#!/usr/bin/env python3
"""くすり帳：_src/*.txt から data/drugs.json をつくる。書式は _src/README.md"""
import json, re, sys, unicodedata, pathlib

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / 'data' / 'drugs.json'

UNITS = r'(mg|μg|g|mL|単位|mEq|mmol)'
DOSE_RE = re.compile(r'^([\d.]+)(?:\s*-\s*([\d.]+))?\s*' + UNITS + r'/kg/(回|日)(?:\s*分(\d))?$')
MAX_RE = re.compile(r'^上限\s*([\d.,]+)\s*' + UNITS + r'/(回|日)$')
CONC_RE = re.compile(r'^([\d.]+)\s*(mg|μg|g|単位|mEq|mmol)/(mL|g)\s*(.*)$')

def kata2hira(s):
    return ''.join(chr(ord(c) - 0x60) if 'ァ' <= c <= 'ヶ' else c for c in s)

def slug(s):
    s = unicodedata.normalize('NFKC', s).lower()
    s = re.sub(r'[^a-z0-9]+', '-', s).strip('-')
    return s

def parse_pc(body, where):
    parts = [p.strip() for p in body.split(';')]
    while len(parts) < 5:
        parts.append('')
    label, dose, note, mx, conc = parts[:5]
    m = DOSE_RE.match(dose)
    if not m:
        raise SystemExit(f'{where}: pc の量が読めない: {dose!r}')
    lo = float(m.group(1)); hi = float(m.group(2) or m.group(1))
    if hi < lo:
        raise SystemExit(f'{where}: pc の下限>上限')
    o = {'l': label, 'lo': lo, 'hi': hi, 'u': m.group(3), 'per': m.group(4)}
    if m.group(5):
        o['div'] = int(m.group(5))
    if note:
        o['n'] = note
    if mx:
        mm = MAX_RE.match(mx)
        if not mm:
            raise SystemExit(f'{where}: pc の上限が読めない: {mx!r}')
        if mm.group(2) != o['u']:
            raise SystemExit(f'{where}: 上限の単位が量と違う')
        o['max'] = float(mm.group(1).replace(',', '')); o['maxper'] = mm.group(3)
    if conc:
        cm = CONC_RE.match(conc)
        if not cm:
            raise SystemExit(f'{where}: pc の濃度が読めない: {conc!r}')
        if cm.group(2) != o['u']:
            raise SystemExit(f'{where}: 濃度の単位が量と違う')
        o['c'] = float(cm.group(1)); o['cu'] = cm.group(3); o['cn'] = cm.group(4).strip()
    return o

def main():
    cats, drugs, ids = [], [], set()
    for path in sorted(HERE.glob('*.txt')):
        cat = None; cur = None
        for no, raw in enumerate(path.read_text(encoding='utf-8').splitlines(), 1):
            line = raw.rstrip()
            where = f'{path.name}:{no}'
            if not line.strip():
                continue
            if line.startswith('# '):
                parts = [x.strip() for x in line[2:].split('|')]
                cat = parts[0]
                if not any(c['id'] == cat for c in cats):
                    cats.append({'id': parts[0], 'name': parts[1], 'sub': parts[2] if len(parts) > 2 else ''})
                continue
            if line.startswith('@ '):
                f = [x.strip() for x in line[2:].split('|')]
                if len(f) != 4:
                    raise SystemExit(f'{where}: @ 行は4項目')
                n, en, brands, cls = f
                base = slug(en) or slug(n)
                did = base; k = 2
                while did in ids:
                    did = f'{base}-{k}'; k += 1
                ids.add(did)
                cur = {'id': did, 'cat': cat, 'n': n, 'e': en,
                       'b': [b.strip() for b in brands.split(',') if b.strip()],
                       'c': cls, 'd': [], 'pc': []}
                drugs.append(cur)
                continue
            key, _, body = line.partition(' ')
            body = body.strip()
            if cur is None:
                raise SystemExit(f'{where}: @ 行の前に項目がある')
            if key == 'd':
                cur['d'].append(body)
            elif key == 'pc':
                cur['pc'].append(parse_pc(body, where))
            elif key == 'y':
                cur['y'] = body
            elif key == 'ab':
                cur['ab'] = [t.strip() for t in body.split(',') if t.strip()]
            elif key == 'o':
                cur.setdefault('o', []).append(body)
            elif key == 'os':
                cur['os'] = [[t.strip() for t in x.split('|', 1)] for x in body.split('／／')]
            elif key in ('f', 'r', 'p', 'x', 'a', 'i', 'm'):
                if key in cur:
                    raise SystemExit(f'{where}: {key} が2回ある')
                cur[key] = body
            elif key == 'v':
                dt, nm, url = [t.strip() for t in body.split('|')]
                cur['v'] = [dt, nm, url]
            elif key == '!':
                cur['hi'] = 1
            else:
                raise SystemExit(f'{where}: 知らない記号 {key!r}')
    import json as _j
    _pf = OUT.parent.parent / '_src' / 'preg.json'
    PREG = _j.loads(_pf.read_text(encoding='utf-8')) if _pf.exists() else {}
    _if = OUT.parent.parent / '_src' / 'indic.json'
    IND = _j.loads(_if.read_text(encoding='utf-8')) if _if.exists() else {}
    _rf = OUT.parent.parent / '_src' / 'renal.json'
    REN = _j.loads(_rf.read_text(encoding='utf-8')) if _rf.exists() else {}
    # 書式 pc で表せない指定（対象体重・回数・体重別上限）と、式ごとの「添文で未確認」の印。
    # 元の文（from）と今の _src が違えば止まる。_src の pc・p を直したときは pcfix.json も直す（不要になった項目は消す）
    FX = _j.loads((OUT.parent.parent / '_src' / 'pcfix.json').read_text(encoding='utf-8'))
    _k = lambda p: '|'.join(str(p.get(k)) for k in ('l', 'lo', 'hi', 'u', 'per', 'max', 'maxper'))
    for d in drugs:
        for k, c in FX['fix'].get(d['n'], {}).items():
            if d.get(k) != c['from']:
                raise SystemExit(f"{d['n']}: {k} が pcfix.json の from と違う。pcfix.json を直す")
            d[k] = _j.loads(_j.dumps(c['to']))
        for p in d['pc']:
            lab = FX['lab'].get(d['n'], {}).get(_k(p))
            if lab is not None:
                p['lab'] = lab
    import importlib.util as _iu
    _sp = _iu.spec_from_file_location('renmark', OUT.parent.parent / '_src' / 'tools' / 'renmark.py')
    _rm = _iu.module_from_spec(_sp); _sp.loader.exec_module(_rm); _mark = _rm.mark
    # 点検
    need = ('f', 'r', 'p', 'x', 'a', 'm')
    for d in drugs:
        miss = [k for k in need if not d.get(k)]
        if not d['d']:
            miss.append('d')
        if miss:
            raise SystemExit(f"{d['n']}: 足りない項目 {miss}")
        if not d['pc']:
            del d['pc']
        d['k'] = kata2hira(d['n'] + ' ' + ' '.join(d['b']))
        if d['n'] in PREG:
            d['g'] = PREG[d['n']]
        if d['n'] in IND:
            d['u'] = IND[d['n']]
        if REN.get(d['n']):
            d['rt'] = REN[d['n']]
        q = _mark(d)
        if any(q):
            d['q'] = q
    OUT.write_text(json.dumps({'v': 1, 'cats': cats, 'drugs': drugs, 'labChecked': FX['labChecked']}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'{len(drugs)}剤 / {len(cats)}分類 / pc {sum(len(d.get("pc", [])) for d in drugs)} / {OUT.stat().st_size//1024}KB')
    for c in cats:
        print(' ', c['name'], sum(1 for d in drugs if d['cat'] == c['id']))

if __name__ == '__main__':
    main()


# 使い分け
import json as _jt, pathlib as _pt
_tp = _pt.Path(__file__).parent / 'tsukai.json'
(_pt.Path(__file__).parent.parent / 'data' / 'tsukai.json').write_text(_jt.dumps(_jt.loads(_tp.read_text(encoding='utf-8')), ensure_ascii=False, separators=(',', ':')), encoding='utf-8')

# オフライン版（1ファイル）も作り直す
import runpy as _rp, pathlib as _pl
_rp.run_path(str(_pl.Path(__file__).parent / 'tools' / 'offline.py'))
