# -*- coding: utf-8 -*-
"""連問で、ページの切れ目のせいで次の問題の追加情報（「その後…」など）が最後の選択肢にくっついたものを直す。
PDFでは選択肢は「ｅ」の次の1行にあるので、その行までを選択肢とし、残りは次の問題の問題文の頭に移す。
使い方: python3 -I fixleak.py <回> <PDFのフォルダ>   （build/<回>/raw.json を書き換える）"""
import sys, json, re
import pymupdf as fitz
kai, pdfdir = sys.argv[1:3]
p = 'build/%s/raw.json' % kai
r = json.load(open(p, encoding='utf8'))
qs = r['questions']
FW = 'ａｂｃｄｅｆｇｈ'
texts = {}
def ptext(b):
    if b not in texts:
        try: texts[b] = '\n'.join(pg.get_text() for pg in fitz.open('%s/%s_01.pdf' % (pdfdir, b.lower())))
        except Exception: texts[b] = ''
    return texts[b]
byid = {q['id']: q for q in qs}
nfix = 0
for q in qs:
    ch = q.get('choices') or []
    if len(ch) < 2: continue
    c = ch[-1]
    if len(c) < 25: continue
    lab = FW[len(ch) - 1]
    t = ptext(q['block'])
    hit = None
    for k in (6, 4, 3, 2):
        pre = c[:k]
        for m in re.finditer(r'\n%s\n(%s[^\n]*)\n' % (lab, re.escape(pre)), t):
            L = m.group(1).strip()
            if c.startswith(L) and len(L) < len(c): hit = L; break
        if hit: break
    if not hit: continue
    rest = c[len(hit):].strip()
    if len(rest) < 25 or '。' not in rest: continue   # 選択肢が2行に折り返しただけのもの・組合せ表は除く
    nxt = byid.get('%s%d' % (q['block'], int(re.sub(r'\D', '', q['id'])) + 1))
    print(kai, q['id'], '| 選択肢:', hit, '| 移す:', rest[:50].replace('\n', ' '), '→', nxt['id'] if nxt else None)
    ch[-1] = hit
    if nxt: nxt['stem'] = rest + '\n' + nxt['stem']
    nfix += 1
json.dump(r, open(p, 'w', encoding='utf8'), ensure_ascii=False)
print(kai, 'fixed', nfix)
