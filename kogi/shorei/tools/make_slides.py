#!/usr/bin/env python3
"""夕方の症例：スライド形式の PDF（16:9）を作る。

使い方（リポジトリのルートで）:
  python3 kogi/shorei/tools/make_slides.py kogi/shorei/c/YYYY-MM-DD.slides.json

- 入力: c/YYYY-MM-DD.slides.json（中身の書き方は HOWTO.md の「9. スライド版 PDF」）
- 表紙・Take home message・参考文献のスライドは、症例ページ c/YYYY-MM-DD.html の
  タイトル・日付・設問数と <script id="case"> の take・src から自動で作る。
- 出力: c/YYYY-MM-DD.pdf（とスライドの確認用 HTML /tmp/shorei-slides-YYYY-MM-DD.html）
- 文字があふれたスライドがあると番号を表示して終了コード 1 で終わる（PDF は作らない）。
"""
import html, json, os, re, sys

DEPT = {'naika': ('#2f6fdd', '#eef4ff'), 'kyukyu': ('#e0401c', '#fff1ec'), 'geka': ('#1f9a55', '#ecf8f1'),
        'shoni': ('#ef8a12', '#fff6e8'), 'other': ('#7b4bd6', '#f4efff')}

CSS = '''
@page{size:1280px 720px;margin:0}
*{box-sizing:border-box}
:root{--acc:%(acc)s;--tint:%(tint)s;--ink:#1b1b1f;--mut:#55555e;--line:#e2e2e8;--panel:#f4f4f6;--ok:#1f9a55}
body{margin:0;font-family:"Zen Kaku Gothic New",sans-serif;color:var(--ink);-webkit-print-color-adjust:exact;print-color-adjust:exact}
.s{width:1280px;height:720px;position:relative;overflow:hidden;break-after:page;background:#fff;display:flex;flex-direction:column}
.s header{display:flex;justify-content:space-between;align-items:baseline;padding:34px 64px 0}
.s header span{font-size:30px;font-weight:700;color:var(--acc)}
.s header em{font-style:normal;font-size:15px;color:var(--mut)}
.s::before{content:'';position:absolute;left:64px;right:64px;top:88px;height:3px;background:var(--acc)}
.c{flex:1;padding:18px 64px 0;font-size:22px;line-height:1.6;overflow:hidden}
.s footer{display:flex;justify-content:space-between;padding:0 64px 22px;font-size:14px;color:var(--mut)}
.cover::before{content:none}
.cover{background:var(--acc);color:#fff}
.title{padding:120px 96px}
.title .chip{display:inline-block;background:#fff;color:var(--acc);font-weight:700;border-radius:999px;padding:2px 22px;font-size:22px;margin:0}
.title .kicker{font-size:26px;margin:28px 0 0;opacity:.9}
.title h1{font-size:76px;line-height:1.2;margin:14px 0 0;font-weight:900}
.title .meta{font-size:24px;margin:28px 0 0;opacity:.9}
.title .brand{position:absolute;bottom:56px;left:96px;font-size:20px;margin:0;opacity:.85}
h3{font-size:22px;color:var(--acc);margin:10px 0 4px}
p{margin:6px 0}
ul{margin:6px 0;padding-left:1.2em}ul li{margin:4px 0}
.big .c{font-size:24px}
.tight .c{font-size:21px}.tight ul li{margin:1px 0}
.set{background:var(--panel);border-radius:14px;padding:12px 20px;margin:0 0 6px;font-size:21px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:40px}
.three{display:grid;grid-template-columns:1fr 1fr 1fr;gap:24px;margin-top:20px}
.card{background:var(--panel);border-radius:16px;padding:18px 22px;font-size:21px}.card h3{margin-top:0}
.vit{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.vit div{background:var(--panel);border-radius:12px;padding:8px 14px;line-height:1.3}
.vit small{display:block;font-size:14px;color:var(--mut);font-weight:700}
.vit b{font-size:24px}.vit b small{display:block;font-size:13px;font-weight:500}
.note{color:var(--mut);font-size:19px;margin-top:14px}
.say{margin-top:22px;background:var(--tint);border-radius:14px;padding:14px 20px;font-weight:700}
.q{border:3px solid var(--acc);border-radius:20px;padding:20px 28px;margin-top:8px}
.qn{display:inline-block;background:var(--acc);color:#fff;border-radius:999px;padding:0 16px;font-size:17px;font-weight:700}
.qt{font-size:30px;font-weight:700;line-height:1.5;margin:10px 0}
.qslide .c{display:flex;flex-direction:column;justify-content:center}
.think{text-align:center;color:var(--mut);font-size:20px;margin-top:40px}
.info{font-size:21px}
.ch{list-style:none;padding:0;margin:8px 0 0;display:grid;gap:7px}
.ch li{display:flex;gap:14px;align-items:center;border:2px solid var(--line);border-radius:12px;padding:5px 14px;font-size:21px;line-height:1.4}
.ch li span{flex:none;display:grid;place-items:center;width:30px;height:30px;border-radius:50%%;background:var(--panel);font-weight:700;font-size:16px}
.ch li.ok{border-color:var(--ok);background:#ecf8f1}.ch li.ok span{background:var(--ok);color:#fff}
.ans .ch li{font-size:17px;padding:2px 12px}.ans .ch li span{width:24px;height:24px;font-size:13px}
.ans .c{font-size:20px}.ans.big .c{font-size:22px}
ol.num{padding-left:1.4em;margin:6px 0}ol.num li{margin:6px 0}
.fig svg{width:100%%;height:auto;display:block;background:var(--panel);border-radius:14px;--line:#c9c9d1;--mut:#55555e;--ink:#1b1b1f}
.cap{font-size:16px;color:var(--mut)}
table{border-collapse:collapse;width:100%%;font-size:20px;line-height:1.45;margin-top:6px}
th,td{border:1px solid var(--line);padding:8px 14px;text-align:left;vertical-align:top}
thead th{background:var(--acc);color:#fff;border-color:var(--acc)}
tbody th{background:var(--panel);white-space:nowrap}
.stat{display:flex;align-items:baseline;gap:16px;margin-top:10px}
.stat b{font-size:64px;color:var(--acc);font-weight:900;line-height:1.1}
.stat span{font-size:20px;font-weight:700}
.dx{background:var(--tint);border:3px solid var(--acc);border-radius:18px;padding:14px 26px;margin:4px 0 14px}
.dx small{display:block;font-size:16px;color:var(--mut);font-weight:700}
.dx b{display:block;font-size:34px;color:var(--acc)}
.dx span{font-size:19px}
.takes{background:var(--acc);color:#fff}.takes::before{background:#fff}.takes header span,.takes header em,.takes footer{color:#fff}
.take{font-size:28px;line-height:1.55;font-weight:700;padding-left:1.3em;margin-top:24px}.take li{margin:0 0 22px}
.refs{font-size:15px;line-height:1.45;padding-left:1.6em}.refs li{margin:0 0 7px}
.disc{font-size:14px;color:var(--mut);margin-top:18px;background:var(--panel);padding:10px 16px;border-radius:10px}
'''

DISC = '症例は学習用に作った架空のものです。問題と解説は AI（Claude、ChatGPT）が作成しました。カシオレ工房の医師が毎回の内容を確かめているわけではありません。診療に使うときは、必ず最新のガイドラインや添付文書で確かめてください。'


def main(spec_path):
    spec = json.load(open(spec_path, encoding='utf-8'))
    cdir = os.path.dirname(os.path.abspath(spec_path))
    date = spec['date']
    page = open(os.path.join(cdir, date + '.html'), encoding='utf-8').read()
    C = json.loads(re.search(r'id="case">(.*?)</script>', page, re.S).group(1))
    title = html.unescape(re.search(r'<h1>(.*?)</h1>', page, re.S).group(1)).strip()
    area = re.search(r'class="kchip">(.*?)</span>', page).group(1)
    kdate = re.search(r'class="kdate">(.*?)</span>', page).group(1)
    meta = re.search(r'class="kmeta">(.*?)</p>', page).group(1)
    dept = re.search(r'data-dept="(\w+)"', page).group(1)
    lv = re.search(r'class="klevel">(.*?)</span>', page)
    if lv:
        meta = lv.group(1) + '　・　' + meta
    acc, tint = DEPT.get(dept, DEPT['other'])

    slides = [('', '<div class="title"><p class="chip">%s</p><p class="kicker">夕方の症例　%s</p><h1>%s</h1><p class="meta">%s</p><p class="brand">カシオレ工房　きょうの講義</p></div>'
               % (area, kdate, title.replace('　', '<br>', 1), meta), 'cover')]
    for s in spec['slides']:
        slides.append((s.get('label', ''), s['html'], s.get('cls', '')))
    slides.append(('Take home message', '<ol class="take">' + ''.join('<li>%s</li>' % x for x in C['take']) + '</ol>', 'takes'))
    refs = [re.sub(r'<a [^>]*>(.*?)</a>', r'\1', x) for x in C['src']]
    chunks = [refs[i:i + 8] for i in range(0, len(refs), 8)] or [[]]
    for i, ch in enumerate(chunks):
        last = i == len(chunks) - 1
        slides.append(('参考文献・資料' + ('（つづき）' if i else ''),
                       '<ol class="refs" start="%d">' % (1 + 8 * i) + ''.join('<li>%s</li>' % x for x in ch) + '</ol>' +
                       ('<p class="disc">%s</p>' % DISC if last else ''), 'refslide'))

    n = len(slides)
    body = ''
    for i, (label, b, cls) in enumerate(slides):
        head = '' if cls == 'cover' else '<header><span>%s</span><em>%s</em></header>' % (label, title)
        foot = '' if cls == 'cover' else '<footer><span>夕方の症例｜カシオレ工房</span><span>%d / %d</span></footer>' % (i + 1, n)
        body += '<section class="s %s">%s<div class="c">%s</div>%s</section>\n' % (cls, head, b, foot)
    doc = ('<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><title>夕方の症例 %s</title>'
           '<link href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap" rel="stylesheet">'
           '<style>%s</style></head><body>%s</body></html>') % (date, CSS % {'acc': acc, 'tint': tint}, body)
    tmp = '/tmp/shorei-slides-%s.html' % date
    open(tmp, 'w', encoding='utf-8').write(doc)

    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        p = b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []
        p.on('pageerror', lambda e: errs.append(str(e)))
        p.goto('file://' + tmp, wait_until='networkidle')
        p.evaluate('document.fonts.ready')
        over = p.evaluate('''()=>[...document.querySelectorAll('.s')].map((s,i)=>{const c=s.querySelector('.c');
          return c.scrollHeight>c.clientHeight+1||c.scrollWidth>c.clientWidth+1?(i+1)+'枚目: '+(c.scrollHeight-c.clientHeight)+'px':null}).filter(Boolean)''')
        if over or errs:
            print('あふれ:', over, 'エラー:', errs)
            b.close()
            sys.exit(1)
        out = os.path.join(cdir, date + '.pdf')
        p.pdf(path=out, width='1280px', height='720px', print_background=True)
        b.close()
    print('%d 枚 → %s（確認用 HTML: %s）' % (n, out, tmp))


if __name__ == '__main__':
    main(sys.argv[1])
