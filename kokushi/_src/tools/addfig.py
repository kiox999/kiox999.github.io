# -*- coding: utf-8 -*-
"""OCRで拾えなかった別冊ページを手で問題に足す（第112回）。
使い方: python3 -I addfig.py build/112 dl112fix <ブロック> <別冊ページ(1始まり)> <rot:0/1> <ラベル> <問題ID...>"""
import sys, json, io, os
import pymupdf as fitz
from PIL import Image
out, src, blk, page, rot, label = sys.argv[1:7]; ids = sys.argv[7:]
d = fitz.open(os.path.join(src, blk.lower() + '_02.pdf')); p = d[int(page) - 1]
pix = p.get_pixmap(dpi=200, clip=fitz.Rect(30, 30, p.rect.width - 30, p.rect.height - 60))
im = Image.open(io.BytesIO(pix.tobytes('png'))).convert('RGB')
if rot == '1': im = im.rotate(-90, expand=True)
g = im.convert('L').point(lambda v: 255 if v < 245 else 0); bb = g.getbbox()
if bb: im = im.crop((max(0, bb[0] - 12), max(0, bb[1] - 12), min(im.width, bb[2] + 12), min(im.height, bb[3] + 12)))
if im.width > 1100: im = im.resize((1100, round(im.height * 1100 / im.width)), Image.LANCZOS)
fn = '%s_%02d_m.jpg' % (blk, int(page)); im.save(os.path.join(out, 'fig', fn), quality=78, optimize=True, progressive=True)
r = json.load(open(os.path.join(out, 'raw.json'), encoding='utf8'))
for q in r['questions']:
    if q['id'] in ids:
        q.setdefault('figs', []).append({'src': 'fig/' + fn, 'label': label})
json.dump(r, open(os.path.join(out, 'raw.json'), 'w', encoding='utf8'), ensure_ascii=False)
print(fn, ids)
