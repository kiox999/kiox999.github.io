# -*- coding: utf-8 -*-
"""厚労省の医師国家試験PDFから問題・正答・別冊画像を取り出す。
使い方: python3 -I extract.py <回> <PDFの置き場> <出力先>
PDFは a_01.pdf(問題) a_02.pdf(別冊) … f_02.pdf, seitou.pdf の名前で置く。
"""
import sys, re, json, os, io
import pymupdf as fitz
from PIL import Image

KAI, SRC, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(os.path.join(OUT, 'fig'), exist_ok=True)
os.makedirs(os.path.join(OUT, 'tbl'), exist_ok=True)

FW = 'ａｂｃｄｅｆｇｈｉｊ'
BODY_MIN = 8.5  # これより小さい字は上付き・下付き

def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')

# ---- 文字化け対策（第116回など）：ToUnicode のない字形は、フォントの Encoding の字形名（Adobe-Japan1 の CID）から文字を決める ----
_AJ1 = None
def font_fix(doc):
    global _AJ1
    if _AJ1 is None:
        _AJ1 = {int(k): v for k, v in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'aj1_cid2uni.json'))).items()}
    fix = {}
    for xref in range(1, doc.xref_length()):
        try:
            if doc.xref_get_key(xref, 'Type')[1] != '/Font':
                continue
        except Exception:
            continue
        base = doc.xref_get_key(xref, 'BaseFont')[1].lstrip('/')
        base = base.split('+', 1)[-1]
        enc = doc.xref_get_key(xref, 'Encoding')
        if enc[0] != 'xref':
            continue
        diff = doc.xref_get_key(int(enc[1].split()[0]), 'Differences')[1]
        toks = re.findall(r'(\d+)|/([^\s/\]]+)', diff)
        code = None; m = {}
        for num, name in toks:
            if num:
                code = int(num); continue
            ch = None
            mm = re.fullmatch(r'c([0-9A-Fa-f]{4,5})', name)
            if mm:
                cid = int(mm.group(1), 16)
                if 0x2690 <= cid <= 0x2699:
                    ch = str(cid - 0x2690)
                elif 231 <= cid <= 325:  # プロポーショナルの英数字・記号（CID 231 = 空白）
                    ch = chr(cid - 199)
                elif cid in _AJ1:
                    ch = chr(_AJ1[cid])
            # uni… の字形名は ToUnicode で読めるので、c… の字形名だけ使う（同名の別フォントと混ざらないように）
            if ch is not None:
                m[code] = ch
            code += 1
        for k, v in m.items():
            fix.setdefault(base, {}).setdefault(k, v)
    return fix

EXTRA_CID = {506: '〈', 507: '〉', 510: '『', 511: '』', 7705: '梢'}
def glyph_char(name):
    """Encoding の字形名から文字を決める（uniXXXX、uniXXXX.cNNNN、cNNNN）"""
    mm = re.fullmatch(r'uni([0-9A-Fa-f]{4,6})(\..*)?', name)
    if mm:
        return chr(int(mm.group(1), 16))
    if name in ('alpha', 'beta', 'gamma'):
        return {'alpha': 'α', 'beta': 'β', 'gamma': 'γ'}[name]
    mm = re.fullmatch(r'c([0-9A-Fa-f]{4,5})', name)
    if mm:
        cid = int(mm.group(1), 16)
        if 0x2690 <= cid <= 0x2699:
            return str(cid - 0x2690)
        if 231 <= cid <= 325:
            return chr(cid - 199)
        if cid in EXTRA_CID:
            return EXTRA_CID[cid]
        if cid in _AJ1:
            return chr(_AJ1[cid])
    return None

def open_fixed(path):
    """ToUnicode が欠けたり不完全だったりするフォントに、字形名から作った ToUnicode を付け直して開く"""
    global _AJ1
    if _AJ1 is None:
        _AJ1 = {int(k): v for k, v in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'aj1_cid2uni.json'))).items()}
    doc = fitz.open(path)
    changed = 0
    for xref in range(1, doc.xref_length()):
        try:
            if doc.xref_get_key(xref, 'Type')[1] != '/Font' or doc.xref_get_key(xref, 'Subtype')[1] != '/Type1':
                continue
            enc = doc.xref_get_key(xref, 'Encoding')
        except Exception:
            continue
        if enc[0] != 'xref':
            continue
        diff = doc.xref_get_key(int(enc[1].split()[0]), 'Differences')[1]
        code = None; m = {}
        for num, name in re.findall(r'(\d+)|/([^\s/\]]+)', diff):
            if num:
                code = int(num); continue
            ch = glyph_char(name)
            if ch is not None:
                m[code] = ch
            code += 1
        if not m:
            continue
        body = '\n'.join('<%02X> <%s>' % (k, ''.join('%04X' % ord(c) for c in v)) for k, v in sorted(m.items()))
        cmap = ('/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def '
                '/CMapName /Fix def /CMapType 2 def 1 begincodespacerange <00> <FF> endcodespacerange\n%d beginbfchar\n%s\nendbfchar\nendcmap CMapName currentdict /CMap defineresource pop end end' % (len(m), body))
        nx = doc.get_new_xref()
        doc.update_object(nx, '<<>>')
        doc.update_stream(nx, cmap.encode())
        doc.xref_set_key(xref, 'ToUnicode', '%d 0 R' % nx)
        changed += 1
    if changed:
        doc = fitz.open('pdf', doc.tobytes())
    return doc

FIX = {}
PI_FIX = str.maketrans({'袷': '＋', '安': '－', '或': '→', '庵': '×', '粟': '↓'})
def fixtext(font, t):
    m = FIX.get(font)
    if not m:
        return t
    return ''.join(m.get(ord(c), c) if ord(c) < 0x20 else c for c in t)

def underlines(page):
    """文字の下に引かれた細い横線（下線部を問う問題の下線）"""
    out = []
    for d in page.get_drawings():
        for it in d['items']:
            if it[0] == 'l':
                p1, p2 = it[1], it[2]
                if abs(p1.y - p2.y) < 0.6 and abs(p2.x - p1.x) > 6:
                    out.append(fitz.Rect(min(p1.x, p2.x), p1.y - 0.3, max(p1.x, p2.x), p1.y + 0.3))
            elif it[0] == 're':
                r = it[1]
                if r.height < 1.6 and r.width > 6:
                    out.append(fitz.Rect(r))
    if not out:
        return out
    # 表の罫線と区別する：線の長さのほとんどが、すぐ上の文字で埋まっているものだけを下線とみなす
    chars = [c for b in page.get_text('rawdict')['blocks'] for l in b.get('lines', []) for sp in l['spans']
             if sp['size'] >= BODY_MIN for c in sp.get('chars', []) if c['c'].strip()]
    keep = []
    for u in out:
        cov = sum(min(c['bbox'][2], u.x1) - max(c['bbox'][0], u.x0) for c in chars
                  if c['origin'][1] - 0.5 <= u.y0 <= c['origin'][1] + 5 and c['bbox'][2] > u.x0 and c['bbox'][0] < u.x1)
        if cov >= 0.8 * u.width:
            keep.append(u)
    return keep

def is_ul(c, uls):
    x = (c['bbox'][0] + c['bbox'][2]) / 2; y = c['origin'][1]
    return any(u.x0 - 0.5 <= x <= u.x1 + 0.5 and y - 0.5 <= u.y0 <= y + 5 for u in uls)

def page_rows(page, uls=None):
    """ページ内の文字を行ごとにまとめ、上付き・下付きを <sup><sub>、下線を <u> にする"""
    uls = underlines(page) if uls is None else uls
    spans = []
    for b in page.get_text('rawdict')['blocks']:
        for l in b.get('lines', []):
            for s in l['spans']:
                chars = s.get('chars', [])
                if not chars:
                    continue
                # 下線の有無が変わるところで分ける
                grp = []
                for c in chars:
                    u = bool(uls) and s['size'] >= BODY_MIN and is_ul(c, uls)
                    if grp and grp[-1][0] == u:
                        grp[-1][1].append(c)
                    else:
                        grp.append([u, [c]])
                for u, cs in grp:
                    t = ''.join(c['c'] for c in cs)
                    if 'PIStd' in s['font']:  # 第116回：記号フォントの字が漢字に化ける
                        t = t.translate(PI_FIX)
                    if t == '':
                        continue
                    ss = dict(s); ss.pop('chars', None)
                    ss['text'] = t; ss['origin'] = cs[0]['origin']
                    ss['bbox'] = (cs[0]['bbox'][0], s['bbox'][1], cs[-1]['bbox'][2], s['bbox'][3])
                    if u: ss['_u'] = 1
                    spans.append(ss)
    main = [s for s in spans if s['size'] >= BODY_MIN]
    rows = []  # [baseline, [spans]]
    for s in sorted(main, key=lambda s: s['origin'][1]):
        y = s['origin'][1]
        for r in rows:
            if abs(r[0] - y) < 3:
                r[1].append(s); break
        else:
            rows.append([y, [s]])
    for s in spans:
        if s['size'] >= BODY_MIN:
            continue
        y = s['origin'][1]
        best = min(rows, key=lambda r: abs(r[0] - y), default=None)
        if best is None or abs(best[0] - y) > 9:
            continue
        s = dict(s); s['_k'] = 'sup' if y < best[0] - 1.2 else 'sub'
        best[1].append(s)
    out = []
    for y, ss in sorted(rows, key=lambda r: r[0]):
        ss.sort(key=lambda s: s['origin'][0])
        txt = ''; prevx = None
        for s in ss:
            t = s['text']
            if prevx is not None and not s.get('_k') and s['bbox'][0] - prevx > 4 and txt and not txt.endswith((' ', '\u3000')):
                txt += ' '
            prevx = s['bbox'][2]
            k = s.get('_k')
            if k and t.strip() not in ('', '　'):
                txt += '<%s>%s</%s>' % (k, esc(t.strip()), k)
            elif k:
                txt += ' '
            elif s.get('_u') and t.strip():
                txt += '<u>' + esc(t) + '</u>'
            else:
                txt += esc(t)
        x0 = ss[0]['bbox'][0]
        top = min(s['bbox'][1] for s in ss); bot = max(s['bbox'][3] for s in ss)
        bold_num = None
        isb = lambda sp: (sp['flags'] & 16) or sp['font'] in BOLD_FONTS
        if ss[0]['text'].strip() == '' and len(ss) > 1 and isb(ss[1]) and re.fullmatch(r'\d+', ss[1]['text'].strip()):
            bold_num = int(ss[1]['text'])
        elif isb(ss[0]) and re.fullmatch(r'\d+', ss[0]['text'].strip()):
            bold_num = int(ss[0]['text'])
        txt = txt.replace('</u><u>', '')
        out.append({'y': y, 'top': top, 'bot': bot, 'x': x0, 't': txt, 'num': bold_num})
    return out

def content_drawings(page):
    """トンボ（裁ち落とし線）を除いた、本文域の線・枠"""
    res = []
    for d in page.get_drawings():
        r = d['rect']
        if r.x0 < 40 or r.x1 > page.rect.width - 40 or r.y0 < 60 or r.y1 > page.rect.height - 75:
            continue
        res.append(r)
    return res

def load_answers():
    """正答値表。正答２・３の欄がある問題（複数の正答を認めた問題）は ALT に入れる"""
    d = fitz.open(os.path.join(SRC, 'seitou.pdf'))
    toks = [x for p in d for x in p.get_text().split() if x.strip()]
    ans, alt, cur = {}, {}, None
    for x in toks:
        if re.fullmatch(r'[A-F]\d{3}', x):
            cur = '%s%d' % (x[0], int(x[1:]))
            NUMS.add(cur)
        elif cur and re.fullmatch(r'[A-J]+|[\d.]+', x):
            if cur in ans:
                alt.setdefault(cur, []).append(x)
            else:
                ans[cur] = x
    return ans, alt

NUMS = set()  # 正答表にある問題番号（採点除外の問題は正答が空）
ANS, ALT = load_answers()

BOLD_FONTS = set()

def detect_num_font(d):
    """太字フラグが立たない冊子（第113回など）：行頭の「1」「2」…の問題番号に使われたフォントを太字扱いにする"""
    BOLD_FONTS.clear()
    from collections import Counter
    c = Counter()
    for page in d:
        for b in page.get_text('dict')['blocks']:
            for l in b.get('lines', []):
                sp = l['spans']
                if len(sp) >= 1 and re.fullmatch(r'\d{1,2}', sp[0]['text'].strip()) and sp[0]['bbox'][0] < 110 and not (sp[0]['flags'] & 16):
                    c[sp[0]['font']] += 1
    for f, n in c.items():
        if n >= 10:
            BOLD_FONTS.add(f)

def parse_block(blk):
    d = open_fixed(os.path.join(SRC, blk.lower() + '_01.pdf'))
    detect_num_font(d)
    nq = max(int(k[1:]) for k in NUMS if k[0] == blk)
    qs = []; cur = None; stem = None; expect = 1
    for pi, page in enumerate(d):
        if expect == 1 and '答案用紙' in page.get_text():
            continue  # 表紙裏の注意事項（第112回は例題の数字を問題番号と取り違える）
        uls = underlines(page)
        rows_p = page_rows(page, uls)
        # 柱（DKIX-…）とページ番号より下は本文ではない。冊子によって位置が違うので柱の行から決める
        fl = [l['bbox'][1] for b in page.get_text('dict')['blocks'] for l in b.get('lines', [])
              if 'DKIX' in ''.join(sp['text'] for sp in l['spans']) and l['bbox'][1] > page.rect.height * 0.6]
        foot = (min(fl) - 6) if fl else page.rect.height - 80
        drw = [rr for rr in content_drawings(page) if rr.y1 < foot and not any(abs(rr.y0 - u.y0) < 1 and abs(rr.x0 - u.x0) < 1 and rr.height < 1.6 for u in uls)]
        for r in rows_p:
            if r['y'] > foot:
                continue  # 柱・ページ番号
            t = r['t']
            plain = re.sub(r'<[^>]+>', '', t)
            if r['num'] == expect and r['x'] < 100:
                cur = {'no': expect, 'rows': [], 'page': pi, 'top': r['top'], 'pages': [pi], 'stem': stem}
                cur['rows'].append(re.sub(r'^\s*(<[^>]+>)?\s*%d\s*' % expect, '', t, count=1).lstrip())
                cur['bot'] = r['bot']
                qs.append(cur); expect += 1
                if stem and expect - 1 >= stem['to']:
                    stem = None
                continue
            m = re.search(r'次の文を読み、(\d+)[～〜、](\d+)', plain)
            if m and expect >= 1:
                stem = {'from': int(m.group(1)), 'to': int(m.group(2)), 'rows': [], 'page': pi, 'top': r['top']}
                cur = None
                continue
            if stem is not None and cur is None:
                stem['rows'].append(t); stem['bot'] = r['bot']
                continue
            if cur is None:
                continue
            if pi != cur['pages'][-1]:
                cur['pages'].append(pi)
            cur['rows'].append(t)
            cur['bot'] = r['bot']; cur['lastpage'] = pi
        # 表の検出（本文域の線が問題の範囲にあるか）
        for q in qs:
            if q['page'] == pi and drw:
                hit = [rr for rr in drw if rr.y0 >= q['top'] - 4 and rr.y1 <= q.get('bot', 9999) + 4]
                if len(hit) >= 2:
                    q['tbl'] = True
    assert len(qs) == nq, (blk, len(qs), nq)
    return d, qs

SEC = re.compile(r'^\s*(現病歴|既往歴|生活歴|家族歴|現\s*症|検査所見|経\s*過|入院後経過|手術所見|病理所見)\s*：')
def join_rows(rows):
    out = ''
    for t in rows:
        if out and (t.startswith('　') or t.startswith(' 　') or SEC.match(t.replace('　', ' '))):
            out += '\n' + t.strip(' ').lstrip('　')
        else:
            nxt = t.strip(' ') if out else t.strip(' ').lstrip('　')
            o2 = re.sub(r'</?u>', '', out); n2 = re.sub(r'</?u>', '', nxt)
            if out and (re.search(r'[A-Za-z0-9,.;:)]$', o2) and re.match(r'[A-Za-z(]', n2) or re.search(r'[0-9]$', o2) and re.match(r'[0-9]', n2)):
                out += ' '
            out += nxt
    out = out.replace('　', ' ').replace('  ', ' ')
    return out.strip()

def split_q(q):
    rows = q['rows']
    # 別冊の参照行を除く
    rows = [r for r in rows if not re.fullmatch(r'\s*別\s*冊\s*', re.sub('<[^>]+>', '', r).replace('　', ' ')) and not re.fullmatch(r'\s*No\.\s*\d+[\sＡ-ＥA-E、，,]*', re.sub('<[^>]+>', '', r).replace('\u3000', ' '))]
    def is_tmpl(r):
        t = re.sub('<[^>]+>', '', r).replace('　', '').replace(' ', '')
        return '解答：' in t or re.search(r'：①[②-⑨]*[^①-⑨]{0,8}$', t)
    calc = any(is_tmpl(r) for r in rows)
    body, choices = [], []
    if calc:
        i = next(k for k, r in enumerate(rows) if is_tmpl(r))
        body = rows[:i]
        tmpl = ''
        for r in rows[i:]:
            p = re.sub('<[^>]+>', '', r).replace('　', '').replace(' ', '')
            if re.fullmatch(r'[0-9①-⑨]+', p):
                break
            tmpl += r.strip().replace('　', '')
        tmpl = tmpl.replace('解答：', '').replace(' ', '')
        return join_rows(body), None, tmpl
    for r in rows:
        p = re.sub('<[^>]+>', '', r).strip()
        if p and p[0] in FW and (len(p) == 1 or p[1] in '　 ' or re.match(r'^\s*[ａ-ｊ]<sup>', r.strip())):
            choices.append(r.strip()[1:].strip().lstrip('　'))
        elif choices:
            choices[-1] += '\n' + r.strip().lstrip('　')
        else:
            body.append(r)
    if len(choices) < 5:
        # 表の形の選択肢（行頭が半角の a b c …）。本文に表の見出しが残るので、問題文は画像でも示す
        hb, hc = [], []
        for r in rows:
            p = re.sub('<[^>]+>', '', r).strip()
            m = re.match(r'^([a-j])(\s+|$)(.*)', p)
            if m and m.group(1) == 'abcdefghij'[len(hc)]:
                hc.append(re.sub(r'\s+', ' ', m.group(3)).strip())
            elif hc:
                hc[-1] += ' ' + p
            else:
                hb.append(r)
        if len(hc) >= 5:
            body, choices = hb, [c if c else '（表を参照）' for c in hc]
            q['tbl'] = True
    choices = [re.sub(r'(?<=\S)　(?=\S)', '', c).replace('　', ' ').strip() for c in choices]
    # 選択肢が2行にまたがったときの改行と、末尾に紛れた別冊番号を取り除く（第116回）
    choices = [re.sub(r'\nNo\.\s*\d+.*$', '', c, flags=re.S).replace('\n', '') for c in choices]
    # 第117回E15：矢印（→）が「或」に化ける
    choices = [re.sub(r'或(?!いは)', '→', c) for c in choices]
    # 「胆　石」のような字送りの空白を詰める
    choices = [re.sub(r'^(\S)\s(\S)$', r'\1\2', c) for c in choices]
    return join_rows(body), choices, None

def crop_q(doc, q, name):
    page = doc[q['page']]
    clip = fitz.Rect(55, q['top'] - 4, page.rect.width - 45, q['bot'] + 6)
    if q.get('lastpage', q['page']) != q['page']:
        clip = fitz.Rect(55, q['top'] - 4, page.rect.width - 45, page.rect.height - 80)
    pix = page.get_pixmap(dpi=170, clip=clip, colorspace=fitz.csGRAY)
    im = Image.open(io.BytesIO(pix.tobytes('png')))
    im.save(os.path.join(OUT, 'tbl', name + '.png'), optimize=True)
    return 'tbl/' + name + '.png'

def _ocr(img):
    import subprocess, tempfile, csv
    with tempfile.TemporaryDirectory() as td:
        fn = os.path.join(td, 'p.png'); img.save(fn)
        out = subprocess.run(['tesseract', fn, '-', '--psm', '4', '-l', 'jpn+eng', 'tsv'], capture_output=True, text=True).stdout
    rows = {}
    for r in csv.DictReader(out.splitlines(), delimiter='\t', quoting=csv.QUOTE_NONE):
        if r.get('level') != '5' or not r['text'].strip():
            continue
        key = (r['block_num'], r['par_num'], r['line_num'])
        x, y, w, h = (int(r[c]) for c in ('left', 'top', 'width', 'height'))
        e = rows.setdefault(key, {'w': [], 'bb': [x, y, x + w, y + h]})
        e['w'].append(r['text']); bb = e['bb']
        bb[0] = min(bb[0], x); bb[1] = min(bb[1], y); bb[2] = max(bb[2], x + w); bb[3] = max(bb[3], y + h)
    lines = sorted(rows.values(), key=lambda e: e['bb'][1])
    foot = None
    for e in lines:
        mm = re.search(r'[ー一—\-−]\s*(\d+)\s*[ー一—\-−]', ''.join(e['w']).translate(str.maketrans('０１２３４５６７８９', '0123456789')))
        if mm: foot = mm.group(1)
    res = []
    for e in lines:
        tx = ' '.join(e['w']).translate(str.maketrans('（）〜ＡＢＣＤＥＦＧＨ０１２３４５６７８９', '()~ABCDEFGH0123456789'))
        m = re.search(r'N[oO○0][.,。・]?\s*(\d+)\s*([A-H])?(?![a-z])', tx)
        q = re.search(r'[(\[{]\s*[A-F][^\d)]*?(\d+)\s*(?:[~〜～\-–ー一]\s*(\d+))?', tx[m.end():] if m else tx)
        if not m and not (q and '問' in tx):
            continue
        lab = ('No. ' + m.group(1) + (m.group(2) or '')) if m else ('No. ' + foot if foot else 'No.')
        tx = lab + ('（A問題' + q.group(1) + ('～' + q.group(2) if q.group(2) else '') + '）' if q else '')
        res.append({'bb': e['bb'], 'tx': tx})
    return res

def ocr_lines(page):
    from PIL import Image as _I
    dpi = 200; k = 72 / dpi
    pix = page.get_pixmap(dpi=dpi, colorspace=fitz.csGRAY)
    img = _I.open(io.BytesIO(pix.tobytes('png')))
    res = _ocr(img)
    if res:
        return [{'bbox': [v * k for v in r['bb']], 'dir': (1, 0), 'spans': [{'text': r['tx']}]} for r in res]
    res = _ocr(img.rotate(-90, expand=True))  # 横向きのページ
    if res:
        return [{'bbox': [0, 0, 1, 1], 'dir': (1, 0), 'spans': [{'text': r['tx']}], 'rotpage': True} for r in res]
    return []

def figures(blk):
    d = fitz.open(os.path.join(SRC, blk.lower() + '_02.pdf'))
    figs = {}  # 問題番号 -> [画像]
    for pi, page in enumerate(d):
        lines = []
        for b in page.get_text('dict')['blocks']:
            for l in b.get('lines', []):
                lines.append(l)
        ocrp = False
        if not any(''.join(s['text'] for s in l['spans']).strip() for l in lines):
            ocrp = True
            lines = ocr_lines(page)  # 第112回の別冊は画像だけなのでOCRでラベルを読む
            if not lines:
                gp = page.get_pixmap(dpi=30, colorspace=fitz.csGRAY, clip=fitz.Rect(30, 30, page.rect.width - 30, page.rect.height - 60))
                ink = sum(1 for v in gp.samples if v < 200) / len(gp.samples)
                if ink > 0.02:  # ラベルが読めなかった図のページ。refig.py で参照の順に割り当てる
                    pix = page.get_pixmap(dpi=200, clip=fitz.Rect(30, 30, page.rect.width - 30, page.rect.height - 60))
                    im = Image.open(io.BytesIO(pix.tobytes('png'))).convert('RGB')
                    if im.width < im.height and ink > 0 and False: pass
                    g = im.convert('L').point(lambda v: 255 if v < 245 else 0); bb = g.getbbox()
                    if bb: im = im.crop((max(0, bb[0] - 12), max(0, bb[1] - 12), min(im.width, bb[2] + 12), min(im.height, bb[3] + 12)))
                    if im.width > 1100: im = im.resize((1100, round(im.height * 1100 / im.width)), Image.LANCZOS)
                    fn = '%s_%02d_u.jpg' % (blk, pi + 1); im.save(os.path.join(OUT, 'fig', fn), quality=78, optimize=True, progressive=True)
                    UNLAB.append({'block': blk, 'page': pi, 'src': 'fig/' + fn})
            if lines and lines[0].get('rotpage'):
                nos = []; qq = []
                for l in lines:
                    mm = re.match(r'(No\.[^（]*)(?:（A問題([\d～]+)）)?', l['spans'][0]['text'])
                    nos.append(mm.group(1).replace('No. ', '').replace('No.', '').strip()); mm.group(2) and qq.append(mm.group(2))
                if not qq:
                    continue
                pix = page.get_pixmap(dpi=200, clip=fitz.Rect(30, 30, page.rect.width - 30, page.rect.height - 60))
                im = Image.open(io.BytesIO(pix.tobytes('png'))).convert('RGB').rotate(-90, expand=True)
                g = im.convert('L').point(lambda v: 255 if v < 245 else 0); bb = g.getbbox()
                if bb: im = im.crop((max(0, bb[0] - 12), max(0, bb[1] - 12), min(im.width, bb[2] + 12), min(im.height, bb[3] + 12)))
                if im.width > 1100: im = im.resize((1100, round(im.height * 1100 / im.width)), Image.LANCZOS)
                fn = '%s_%02d_r.jpg' % (blk, pi + 1); im.save(os.path.join(OUT, 'fig', fn), quality=78, optimize=True, progressive=True)
                nums = []
                for part in qq:
                    if '～' in part: a_, b_ = part.split('～'); nums += list(range(int(a_), int(b_) + 1))
                    else: nums.append(int(part))
                for n in dict.fromkeys(nums):
                    figs.setdefault(n, []).append({'src': 'fig/' + fn, 'label': 'No. ' + '・'.join(x for x in nos if x)})
                continue
        # 横向きに印刷されたページ（文字が下から上へ）は、x座標を縦の並びとして扱い、最後に時計回りに回す
        rot = any(re.match(r'\s*No\.', ''.join(s['text'] for s in l['spans'])) and round(l['dir'][1]) == -1 for l in lines)
        K = 0 if rot else 1
        labels = []
        # 同じ行にある文字のかたまり（「No.」「1」「（B 問題8）」が別々になっている回がある）をつなげる
        merged = []
        for l in sorted(lines, key=lambda l: (round(l['bbox'][K]), -l['bbox'][1] if rot else l['bbox'][0])):
            tx = ''.join(s['text'] for s in l['spans'])
            if merged and abs(merged[-1]['bbox'][K] - l['bbox'][K]) < 4:
                merged[-1]['tx'] += ' ' + tx
            else:
                merged.append({'bbox': l['bbox'], 'tx': tx})
        for l in merged:
            tx = l['tx'].replace('\u3000', ' ').translate(str.maketrans('ＡＢＣＤＥＦ０１２３４５６７８９', 'ABCDEF0123456789'))  # 第113回は全角
            if re.match(r'\s*No\.', tx):
                labels.append({'y': l['bbox'][K], 'no': re.sub(r'\s+', ' ', re.sub(r'[（(\x10-\x1f]\s*[A-F]\s*問題.*$', '', tx)).strip()})
            m = re.search(r'[（(\x10-\x1f]\s*[A-F]\s*問題\s*([\d、～〜]+)\s*[）)\x10-\x1f]', tx.replace(' ', ''))  # 第115回などは括弧が制御文字になっている
            if m:
                for lab in labels[::-1]:
                    if abs(lab['y'] - l['bbox'][K]) < 6 and 'q' not in lab:
                        lab['q'] = m.group(1); break
                else:
                    if labels:
                        near = min(labels, key=lambda lb: abs(lb['y'] - l['bbox'][K]))
                        near.setdefault('q', m.group(1))
        labels.sort(key=lambda a: a['y'])
        # 横に並んだ画像（同じ高さのラベル）は1枚にまとめる
        rows = []
        for lab in labels:
            if rows and abs(rows[-1]['y'] - lab['y']) < 10:
                r = rows[-1]; r['no'] += '・' + lab['no'].replace('No. ', '').replace('No.', '')
                if 'q' in lab:
                    r['q'] = (r['q'] + '、' + lab['q']) if 'q' in r else lab['q']
            else:
                rows.append(dict(lab))
        labels = rows
        for k, lab in enumerate(labels):
            if 'q' not in lab and not ocrp:
                continue
            y0 = lab['y'] - 4
            if rot:
                y1 = labels[k + 1]['y'] - 6 if k + 1 < len(labels) else page.rect.width - 40
                clip = fitz.Rect(y0, 50, y1, page.rect.height - 80)
            else:
                y1 = labels[k + 1]['y'] - 6 if k + 1 < len(labels) else page.rect.height - 78
                clip = fitz.Rect(40, y0, page.rect.width - 40, y1)
            pix = page.get_pixmap(dpi=200, clip=clip)
            im = Image.open(io.BytesIO(pix.tobytes('png'))).convert('RGB')
            if rot:
                im = im.rotate(-90, expand=True)
            g = im.convert('L').point(lambda v: 255 if v < 245 else 0)
            bb = g.getbbox()
            if bb:
                im = im.crop((max(0, bb[0] - 12), max(0, bb[1] - 12), min(im.width, bb[2] + 12), min(im.height, bb[3] + 12)))
            if im.width > 1100:
                im = im.resize((1100, round(im.height * 1100 / im.width)), Image.LANCZOS)
            fn = '%s_%02d_%d.jpg' % (blk, pi + 1, k)
            im.save(os.path.join(OUT, 'fig', fn), quality=78, optimize=True, progressive=True)
            if 'q' not in lab:
                UNLAB.append({'block': blk, 'page': pi, 'src': 'fig/' + fn, 'label': lab['no']}); continue
            nums = []
            for part in lab['q'].split('、'):
                part = part.replace('〜', '～')
                if '～' in part:
                    a, b = part.split('～'); nums += list(range(int(a), int(b) + 1))
                else:
                    nums.append(int(part))
            for n in dict.fromkeys(nums):
                figs.setdefault(n, []).append({'src': 'fig/' + fn, 'label': lab['no']})
    return figs

UNLAB = []
result = {'kai': int(KAI), 'questions': []}
for blk in 'ABCDEF':
    doc, qs = parse_block(blk)
    figs = figures(blk)
    stems = {}
    for q in qs:
        body, choices, tmpl = split_q(q)
        qid = '%s%d' % (blk, q['no'])
        a = ANS.get(qid)
        item = {'id': qid, 'block': blk, 'no': q['no'], 'stem': body}
        if a is None:  # 採点除外（正答なし）
            item['excluded'] = True
            a = ''
        if q['stem']:
            st = q['stem']
            item['case'] = join_rows(st['rows'])
            item['caseRange'] = [st['from'], st['to']]
        if tmpl is not None:
            item['calc'] = tmpl
            item['answer'] = a.replace('.', '')
        else:
            item['choices'] = choices
            item['answer'] = [c.lower() for c in a]
            if qid in ALT:
                item['alt'] = [[c.lower() for c in x] for x in ALT[qid]]
            n_need = len(a) or None
            m = re.search(r'(\d)\s*つ選べ', re.sub('<[^>]+>', '', body))
            item['pick'] = int(m.group(1)) if m else 1
            assert n_need is None or item['pick'] == n_need, (qid, item['pick'], a)
            assert len(choices) >= 5, (qid, choices)
        if q.get('tbl') and tmpl is None:
            item['tbl'] = crop_q(doc, q, qid)
        if q['no'] in figs:
            item['figs'] = figs[q['no']]
        result['questions'].append(item)
    print(blk, len(qs), 'figs for', len(figs), 'tbl', sum(1 for q in qs if q.get('tbl')))

result['unlabeled'] = UNLAB
json.dump(result, open(os.path.join(OUT, 'raw.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('total', len(result['questions']))
