"""index.html の ?v= と sw.js の版をファイルの中身から振りなおす： python3 _tools/stamp.py"""
import re,hashlib,json,pathlib
R=pathlib.Path(__file__).resolve().parent.parent
h=lambda b:hashlib.sha256(b).hexdigest()[:10]
# サムネイルも、撮りなおしたら新しい絵が出るように版をつける（app.js を先に直す）
_sv=h(b''.join(f.read_bytes() for f in sorted((R/'shots').glob('*.webp'))))[:6];_a=R/'js/app.js';_s=_a.read_text();_n=re.sub(r'(shots/\$\{[^}]*\}\.webp\?v=)\w+',lambda m:m[1]+_sv,_s)
if _n!=_s:_a.write_text(_n)
p=R/'index.html';s=p.read_text()
s=re.sub(r'((?:js/[\w-]+\.js|fuda\.css))\?v=\w+',lambda m:m[1]+'?v='+h((R/m[1]).read_bytes()),s);p.write_text(s)
A=re.findall(r'(?:js/[\w-]+\.js|fuda\.css)\?v=\w+',s)
PRE=['./','manifest.webmanifest','icons/icon-192.png','/common/koubou.js','/common/kashiore-gothic.css']+A
cards=sorted((R/'cards').glob('*.*'))+[R/'se/se4.bin',R/'fonts/abril.woff2',R/'fonts/dela.woff2']
PRE.extend(c.parent.name+'/'+c.name for c in cards)
version=h(s.encode()+b''.join(c.read_bytes() for c in cards))
q=R/'sw.js';t=q.read_text()
t=re.sub(r"V = N \+ '-\w+'","V = N + '-"+version+"'",t);t=re.sub(r'var PRE = \[.*?\];',lambda m:'var PRE = '+json.dumps(PRE)+';',t);q.write_text(t)
print('OK',len(A))

# 演出の書体（fonts/dela.woff2）に、ゲームの文字が全部入っているか確かめる。足りなければ _tools/enshutsu.py で作りなおす
try:
    from fontTools.ttLib import TTFont
    import glob as _g
    _t=''.join(open(f,encoding='utf8').read() for f in _g.glob(str(R/'js/g-*.js'))+_g.glob(str(R/'js/draw*.js'))+[str(R/'js/app.js'),str(R/'js/core.js'),str(R/'js/stamps.js')])
    _c=TTFont(str(R/'fonts/dela.woff2')).getBestCmap();_m=sorted(set(x for x in _t if ord(x)>0x2fff and ord(x) not in _c))
    if _m:print('演出の書体に字が足りない：',''.join(_m)[:80])
except ImportError:pass
