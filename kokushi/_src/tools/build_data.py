# -*- coding: utf-8 -*-
"""raw.json（extract.py の出力）と解説（content/<回>/*.jsonl）から、アプリのデータ data/kokushi.js を作る。
回はすべて1つのファイルにまとめ、アプリの絞り込みで回を選ぶ。
使い方: python3 -I build_data.py <buildの場所> <contentの場所> <appの場所> 120 119 118
  （build/<回>/raw.json と content/<回>/*.jsonl を読む）
問題ID：第120回は 101〜675（回ごとに分けていた頃の記録を引き継ぐため）、ほかの回は 回×1000＋番号。
"""
import sys, json, re, os, glob, shutil
BROOT, CROOT, APP = sys.argv[1], sys.argv[2], sys.argv[3]
KAIS = sys.argv[4:]
# 分野はQB（クエスチョン・バンク）の記号に合わせる。公衆衛生は記号なし（アプリでは「公」）
CATS = ["消化管","肝・胆・膵","循環器","代謝・内分泌","腎","免疫・膠原病","血液","感染症","呼吸器","神経","中毒","救急","麻酔科","医学総論","小児科","婦人科・乳腺外科","産科","眼科","耳鼻咽喉科","整形外科","精神科","皮膚科","泌尿器科","放射線科","公衆衛生"]
HISSHU = {'B', 'E'}  # 第116回以降、必修はBとEブロック

SUB = str.maketrans('0123456789+-－＋=()', '₀₁₂₃₄₅₆₇₈₉₊₋₋₊₌₍₎')
SUP = str.maketrans('0123456789+-－＋=()', '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁻⁺⁼⁽⁾')
_MEC = {}
def mec_diff(cdir, kai, qid):
    """本番の正答率（content/<回>/rates.json）があれば難易度をそれで決める。92%以上=easy、70%未満=hard"""
    if kai not in _MEC:
        f = os.path.join(cdir, str(kai), 'rates.json')
        _MEC[kai] = json.load(open(f, encoding='utf8')) if os.path.exists(f) else {}
    r = _MEC[kai].get(qid)
    if r is None: return None
    return 'easy' if r >= 92 else ('hard' if r < 70 else 'medium')
def uni(t):
    if t is None:
        return t
    def f(m, tab):
        x = m.group(1)
        y = x.translate(tab)
        return y if all(c not in '0123456789+-－＋=()' for c in y) and y != x or x == '' else x
    t = re.sub(r'<sub>(.*?)</sub>', lambda m: (m.group(1).translate(SUB) if re.fullmatch(r'[0-9+\-－＋=()]+', m.group(1)) else m.group(1)), t)
    t = re.sub(r'<sup>(.*?)</sup>', lambda m: (m.group(1).translate(SUP) if re.fullmatch(r'[0-9+\-－＋=()]+', m.group(1)) else m.group(1)), t)
    t = t.replace('&lt;', '<').replace('&gt;', '>').replace('&amp;', '&')
    t = re.sub(r'</u>(\s*)<u>', r'\1', t)  # 行をまたぐ下線はつなげる
    return t

qs, qa_all = [], []
PSEP = ' ―― '
# 2列の組合せ問題で、文字の列の区切りが自動では分からない回のための手書きの対応表（content/<回>/pairs.txt）
PAIRS = {}
for KAI in KAIS:
    fn = os.path.join(CROOT, KAI, 'pairs.txt')
    if os.path.exists(fn):
        for line in open(fn, encoding='utf8'):
            if ':' not in line: continue
            i, _, v = line.partition(':')
            PAIRS.setdefault(KAI, {})[i.strip()] = [[y.strip() for y in x.split('|')] for x in v.split('//')]
BI = 'ABCDEF'
CTAIL = re.compile(r'\s*No\.\s*\d+[Ａ-ＺA-Z①-⑨～、，,\s]*$')  # 最後の選択肢の後ろに付く別冊番号の見出し
TAIL = re.compile(r'\s*別\s*冊\s*No\.\s*\d+[\sＡ-ＥA-E、，,]*$')
for KAI in KAIS:
    BUILD, CONTENT = os.path.join(BROOT, KAI), os.path.join(CROOT, KAI)
    kai = int(KAI)
    raw = json.load(open(os.path.join(BUILD, 'raw.json'), encoding='utf8'))
    content = {}
    for fn in sorted(glob.glob(os.path.join(CONTENT, '*.jsonl'))):
        for ln, line in enumerate(open(fn, encoding='utf8'), 1):
            line = line.strip()
            if not line:
                continue
            try:
                o = json.loads(line)
            except Exception as e:
                raise SystemExit('%s:%d %s' % (fn, ln, e))
            content[o['id']] = o
    # Trick mode 用の差し替え選択肢：trick*.tsv に「問題番号 TAB 記号 TAB +か- TAB 文 TAB 理由」
    trick = {}
    # 簡易書式 trick*.txt：「A12 c- 差し替える文 | 理由」（+は正答肢を別の正しい文に、-は誤答肢を別の誤りに）
    for fn in sorted(glob.glob(os.path.join(CONTENT, 'trick*.txt'))):
        for ln, line in enumerate(open(fn, encoding='utf8'), 1):
            line = line.strip()
            if not line or line.startswith('#'):
                continue
            m = re.match(r'^([A-F]\d+)\s+([a-j])([+-])\s+(.+?)\s*(?:\|\s*(.*))?$', line)
            if not m:
                raise SystemExit('%s:%d 書式の誤り: %s' % (fn, ln, line))
            trick.setdefault(m.group(1), []).append({'l': m.group(2), 's': m.group(3), 't': m.group(4), 'w': (m.group(5) or '').strip()})
    for fn in sorted(glob.glob(os.path.join(CONTENT, 'trick*.tsv'))):
        for ln, line in enumerate(open(fn, encoding='utf8'), 1):
            line = line.rstrip('\n')
            if not line.strip() or line.startswith('#'):
                continue
            f = line.split('\t')
            if len(f) < 4 or f[2] not in '+-' or not re.fullmatch(r'[a-j]', f[1]):
                raise SystemExit('%s:%d 書式の誤り' % (fn, ln))
            trick.setdefault(f[0], []).append({'l': f[1], 's': f[2], 't': f[3].strip(), 'w': (f[4] if len(f) > 4 else '').strip()})
    missing = []; skipped = []
    sid = 'k%d' % kai
    for r in raw['questions']:
        qid = r['id']; blk = r['block']; no = r['no']
        if r.get('excluded'):  # 採点除外の問題は収録しない
            skipped.append(qid); continue
        num = (BI.index(blk) + 1) * 100 + no
        if kai != 120:
            num += kai * 1000
        c = content.get(qid)
        if not c:
            missing.append(qid)
            c = {}
        stem = TAIL.sub('', uni(r['stem']))
        case = r.get('case') and TAIL.sub('', uni(r.get('case')))
        clinical = bool(case) or bool(re.match(r'^\s*(\d+\s*(歳|か月)|生後|日齢|在胎)', stem))
        corr = r['answer'] if isinstance(r['answer'], list) else [r['answer']]
        q = {'id': num, 'kai': kai, 'lab': '%s%s%d' % (KAI, blk, no), 'blk': blk, 'no': no,
             'category': c.get('c', '医学総論'), 'qtype': 'clinical' if clinical else 'general',
             'difficulty': mec_diff(CROOT, kai, qid) or c.get('d', 'medium'), 'stem': stem,
             'choices': [CTAIL.sub('', uni(x)) for x in r.get('choices') or []],
             'correct': corr,
             'image': None,
             'explanation': c.get('p', '解説を準備中です。'),
             'notes': c.get('n', {}),
             'exl': c.get('x', '')}
        if c.get('old'):
            q['old'] = c['old']
        if blk in HISSHU:
            q['hisshu'] = 1
        if case:
            q['case'] = case; q['caseRange'] = r['caseRange']
        if r.get('calc'):
            q['calc'] = uni(r['calc']); q['choices'] = []
        if r.get('alt'):
            q['alt'] = r['alt']
        # 「A と B の組合せ」で2列の表だけの問題は、画像にせず「A ―― B」の文字の選択肢にする
        pairs = PAIRS.get(KAI, {}).get(qid)
        if r.get('tbl') and not pairs and re.search('組合せ|組み合わせ|combination', stem):
            sp = [re.split(r'\s{2,}', re.sub(r'<[^>]+>', '', x).strip()) for x in (r.get('choices') or [])]
            if sp and all(len(x) == 2 for x in sp):
                pairs = sp
        if r.get('tbl') and pairs:
            assert len(pairs) == len(q['choices']), (KAI, qid, 'pairs')
            q['choices'] = [uni(a) + PSEP + uni(b) for a, b in pairs]
        elif r.get('tbl'):
            q['tbl'] = sid + '/' + r['tbl']
        if r.get('figs'):
            q['figs'] = [dict(f, src=sid + '/' + f['src']) for f in r['figs']]
        if c.get('k'):
            q['kinki'] = c['k']
        if qid in trick and q['choices']:
            for t in trick[qid]:
                L = 'abcdefghij'.index(t['l'])
                assert L < len(q['choices']), (KAI, qid, t)
                assert (t['l'] in corr) == (t['s'] == '+'), (KAI, qid, '正答肢は+、誤答肢は-', t)
            if pairs:
                for t in trick[qid]:
                    sp = re.split(r'\s{2,}', t['t'].strip())
                    if len(sp) == 2: t['t'] = sp[0] + PSEP + sp[1]
            q['trick'] = trick[qid]
        assert q['category'] in CATS, (KAI, qid, q['category'])
        if c.get('n'):
            assert sorted(c['n'].keys()) == list('abcdefghij')[:len(q['choices'])], (KAI, qid, c['n'].keys())
        qs.append(q)
        assert len(c.get('qa', [])) < 10, qid
        for j, x in enumerate(c.get('qa', [])):
            # 一問一答のIDは問題IDから決める（あとから項目を足してもずれないように）
            item = {'id': num * 10 + j, 't': x.get('t', 'ox'), 'c': q['category'], 'q': x['q'], 'e': x['e'], 'src': q['lab']}
            if item['t'] == 'ox':
                assert isinstance(x['a'], bool), (qid, x)
                item['a'] = x['a']
            else:
                item['A'] = x['A']; item['B'] = x['B']; item['a'] = x['a']
                assert x['a'] in ('A', 'B'), (qid, x)
            qa_all.append(item)
    d = os.path.join(APP, 'data', sid)
    os.makedirs(d, exist_ok=True)
    for sub in ('fig', 'tbl'):
        dd = os.path.join(d, sub)
        if os.path.isdir(dd):
            shutil.rmtree(dd)
        shutil.copytree(os.path.join(BUILD, sub), dd)
    print(KAI, 'questions', len(raw['questions']) - len(skipped), 'missing content', len(missing), (missing[:8] if missing else ''),
          'trick', sum(1 for q in qs if q['kai'] == kai and q.get('trick')), ('skipped ' + ','.join(skipped)) if skipped else '')

assert len({q['id'] for q in qs}) == len(qs)
# 事典：医師国家試験出題基準（ガイドライン）の医学各論に載っている疾患（lv＝a/b/cの分類）
encyc = []
efn = os.path.join(CROOT, 'encyc.json')
if os.path.exists(efn):
    encyc = json.load(open(efn, encoding='utf8'))
    # 出題基準の一覧にない重要な項目（敗血症・ショック・ALS・心肺停止など）を足す
    afn = os.path.join(CROOT, 'encyc_add.json')
    if os.path.exists(afn):
        have = {e['n'] for e in encyc}
        encyc += [e for e in json.load(open(afn, encoding='utf8')) if e['n'] not in have]
    # 検索用の別名（項目名にない言葉でも引けるように）
    alfn = os.path.join(CROOT, 'encyc_alias.json')
    if os.path.exists(alfn):
        al = json.load(open(alfn, encoding='utf8'))
        for e in encyc:
            if e['n'] in al: e['sk'] = al[e['n']]
        miss = [k for k in al if not k.startswith('_') and k not in {e['n'] for e in encyc}]
        assert not miss, ('encyc_alias.json に事典にない項目名', miss)
    # 本文がまったく同じ項目（「睡眠時無呼吸症候群」と「睡眠時無呼吸症候群（高血圧）」など）は1つにまとめ、
    # 消した側の名前は検索用の別名に入れる
    first, keep = {}, []
    for e in encyc:
        f = first.get(e['b'])
        if f is None:
            first[e['b']] = e; keep.append(e); continue
        f['sk'] = ' '.join(x for x in [f.get('sk', ''), e['n'], e.get('sk', '')] if x)
        if e.get('lv') and (not f.get('lv') or e['lv'] < f['lv']): f['lv'] = e['lv']
    encyc[:] = keep
    txt = {}
    for q in qs:
        t = ' '.join([re.sub(r'<[^>]+>', '', q.get('stem') or ''), ' '.join(q.get('choices') or []), q.get('explanation') or '', q.get('exl') or ''] + list((q.get('notes') or {}).values()))
        txt[q['id']] = t
    for e in encyc:
        # 出題基準でAランクの疾患（くも膜下出血・ネフローゼ症候群・Basedow病など）は、親の項目の中に隠さず独立させる
        if e.get('p') and e.get('lv') == 'a': e.pop('p')
        keys = e.pop('_keys', [e['n']])
        e['q'] = [q['id'] for q in qs if any(k in txt[q['id']] for k in keys)]
    print('encyc', len(encyc), 'linked', sum(1 for e in encyc if e['q']))
data = {'raw': {'questions': qs, 'images': {}, 'encyc': encyc}, 'quickqa': qa_all}
with open(os.path.join(APP, 'data', 'kokushi.js'), 'w', encoding='utf8') as f:
    f.write('window.BOARD_DATA = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('total', len(qs), 'quickqa', len(qa_all), 'ox', sum(1 for x in qa_all if x['t'] == 'ox'), 'ab', sum(1 for x in qa_all if x['t'] == 'ab'))
