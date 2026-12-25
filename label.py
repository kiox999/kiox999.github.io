#!/usr/bin/env python3
"""添付文書の本文を出す。label.py <japic_codeのURLかコード | 商品名> [章の頭文字の正規表現]
商品名だけなら候補を出す。章を省くと 2禁忌 6用法用量 7用法用量に関連する注意 9特定の背景 10相互作用。改訂年月も出す。"""
import sys, re, html, subprocess, urllib.parse
def get(u):
    b = subprocess.run(['curl', '-sfL', '-m', '40', '--proto', '=https', u], capture_output=True).stdout
    for e in ('utf-8', 'euc_jp', 'cp932'):
        try: return b.decode(e)
        except UnicodeDecodeError: pass
    return b.decode('utf-8', 'replace')
def text(h):
    h = re.sub(r'(?is)<(script|style).*?</\1>', '', h); h = re.sub(r'(?i)</t[dh]>', ' | ', h)
    h = re.sub(r'(?i)<br\s*/?>|</(p|div|tr|li|h\d|dt|dd|table)>', '\n', h)
    return re.sub(r'\n[\s|]*\n+', '\n', re.sub(r'[ \t　]+', ' ', html.unescape(re.sub(r'<[^>]+>', '', h))))
a = sys.argv[1]; m = re.search(r'(\d{8})', a)
if not m:
    h = get('https://www.kegg.jp/medicus-bin/search_drug?display=med&search_keyword=' + urllib.parse.quote(a))
    for c, n in re.findall(r'(?s)japic_code=(\d{8})[^>]*>(.*?)</a>', h): print(c, ' '.join(text(n).split()))
    sys.exit()
u = 'https://www.kegg.jp/medicus-bin/japic_med?japic_code=' + m.group(1); t = text(get(u))
print(u); print(' '.join(re.findall(r'\d{4}年\d+月[^\n]{0,20}改訂[^\n]{0,20}', t)[:2]) or '改訂年月は本文で確かめる')
want = re.compile(sys.argv[2] if len(sys.argv) > 2 else r'^(1|2|6|7|9|10)$')
on = False; n = 0
for l in t.split('\n'):
    k = re.match(r'\s*(\d{1,2})\.\s*(?=[^\d\s])', l)
    if k: on = bool(want.match(k.group(1)))
    if on and l.strip(): print(l.strip()); n += 1
if not n: print('章が分けられない。全文：\n' + t[:15000])
