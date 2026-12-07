"""国試用の薬剤事典（薬の種類ごと）を drug/c*.txt から作り、app/data/ref.js に書き出す。
  python3 -I drug/build_ref.py          書き出す
  python3 -I drug/build_ref.py --check  書き出さずに検査だけする
"""
import glob, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
GROUPS = ['循環器', '昇圧・蘇生', '抗血栓・止血', '腎・利尿・電解質', '呼吸器・アレルギー', '消化器', '糖尿病・代謝',
          '内分泌・骨', '神経', '精神', '麻酔・鎮痛', '抗菌薬', '抗ウイルス薬ほか', 'ワクチン', '免疫・リウマチ',
          '血液・腫瘍', '輸液・輸血', '産科・婦人科・泌尿器', '中毒・解毒', '皮膚・眼・その他']
# 問題文の別の語にも含まれてしまう短い略語は、問題とのひもづけに使わない
NOLINK = {'EB', 'ST', 'SM', 'PEP', 'ART', 'OC', 'LEP', 'HRT', 'iNO', 'U=U', 'hCG', 'hMG', 'ADH', 'ACTH', 'ESBL',
          'エストロゲン', 'プロゲステロン', 'エストラジオール', '女性ホルモン', '副腎皮質刺激ホルモン', 'エリスロポエチン',
          'アルブミン', '葉酸', 'アンチトロンビン', 'バソプレシン', '拮抗薬', '吸着剤', '代謝拮抗薬', '生物学的製剤',
          'トキソイド', '一酸化窒素', 'カルシウム製剤', 'ガドリニウム', 'バリウム', '甘草', '麻黄', 'グルカゴン'}
LINKOK = {'ARB', 'PPI', 'ATP', 'IFN', 'DAA', 'BCG', 'MTX', 'G-CSF', '5-ASA', 'SSRI', 'SNRI', 'IVIG', 'FFP'}
# 一般名で「国試に出た」とみなすときは、問題文と選択肢だけを見る（解説は自作のため含めない）
LABEL_RE = re.compile(r'^([^。：:\n]{2,12})[：:](.*)$')


def parse():
    out = []
    for fn in sorted(glob.glob(os.path.join(HERE, 'c*.txt'))):
        cur = None
        for ln, raw in enumerate(open(fn, encoding='utf-8'), 1):
            line = raw.rstrip('\n')
            if not line.strip() or line.startswith('#'):
                continue
            if line.startswith('@ '):
                p = [x.strip() for x in line[2:].split('|')]
                assert len(p) == 4, (fn, ln, line)
                cur = {'n': p[0], 'k': p[1], 'g': p[2], 'c': p[3], 'ab': [], 'al': [], 'rel': [], 'secs': [], '_f': '%s:%d' % (os.path.basename(fn), ln)}
                assert cur['g'] in GROUPS, (fn, ln, cur['g'])
                assert re.fullmatch(r'[ぁ-ゖー]+', cur['k']), (fn, ln, cur['k'])
                out.append(cur)
                continue
            assert cur, (fn, ln)
            for key, fld in (('主：', 'ab'), ('別：', 'al'), ('関：', 'rel')):
                if line.startswith(key):
                    cur[fld] += [x.strip() for x in line[len(key):].split(',') if x.strip()]
                    break
            else:
                m = LABEL_RE.match(line)
                assert m, (fn, ln, '見出し：本文 の形になっていない', line[:40])
                cur['secs'].append((m.group(1), m.group(2).strip()))
    return out


def body(e):
    parts = []
    for lab, txt in e['secs']:
        items = [x.strip() for x in txt.split('／') if x.strip()]
        if len(items) >= 2:
            parts.append(lab + '：[LIST]' + '\n'.join(items) + '[/LIST]')
        else:
            t = items[0]
            parts.append(lab + '：' + t + ('' if t.endswith('。') else '。'))
    return ''.join(parts)


def main():
    check = '--check' in sys.argv
    E = parse()
    names = [e['n'] for e in E]
    dup = sorted({n for n in names if names.count(n) > 1})
    assert not dup, dup
    # 国試の問題文・選択肢
    src = open(os.path.join(ROOT, 'app', 'data', 'kokushi.js'), encoding='utf-8').read()
    Q = json.loads(src[src.index('{'):src.rindex('}') + 1])['raw']['questions']
    txt = [re.sub(r'<[^>]+>', '', ' '.join([q.get('stemTop') or '', q.get('stem') or ''] + (q.get('choices') or []))).replace(' ', '') for q in Q]
    bad = []
    for e in E:
        for a in e['ab']:
            if not any(a.replace(' ', '') in t for t in txt):
                bad.append((e['_f'], e['n'], a))
    if bad:
        print('国試の問題文・選択肢に見つからない「主」の名前:')
        for b in bad: print('  ', *b)
    allkeys = {}
    for e in E:
        for k in [e['n']] + e['ab'] + e['al']:
            allkeys.setdefault(k, []).append(e['n'])
    clash = {k: v for k, v in allkeys.items() if len(set(v)) > 1}
    if clash:
        print('複数の項目にある名前（検索では両方に出る）:', '、'.join('%s→%s' % (k, '/'.join(sorted(set(v)))) for k, v in sorted(clash.items())))
    drugs = []
    for e in E:
        d = {'n': e['n'], 'k': e['k'], 'g': e['g'], 'c': e['c'], 'b': body(e), 'br': [], 'ab': e['ab'], 'al': e['al'], 'rel': e['rel'], 'cls': 1}
        nl = [k for k in e['ab'] + e['al'] if k not in LINKOK and (k in NOLINK or (re.fullmatch(r'[A-Za-z0-9\-/=]+', k) and len(k) <= 4))]
        if nl: d['nl'] = nl
        drugs.append(d)
    by = {g: sum(1 for d in drugs if d['g'] == g) for g in GROUPS}
    print('項目', len(drugs), '／国試に出た一般名', sum(len(d['ab']) for d in drugs), '／', by)
    if check:
        return 1 if bad else 0
    ref = {'groups': [g for g in GROUPS if by[g]], 'drugs': drugs, 'terms': []}
    with open(os.path.join(ROOT, 'app', 'data', 'ref.js'), 'w', encoding='utf-8') as f:
        f.write('window.BOARD_REF = ' + json.dumps(ref, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print('ok')


if __name__ == '__main__':
    sys.exit(main())
