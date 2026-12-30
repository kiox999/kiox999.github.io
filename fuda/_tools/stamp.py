"""index.html の ?v= と sw.js の版をファイルの中身から振りなおす： python3 _tools/stamp.py"""
import re,hashlib,json,pathlib
R=pathlib.Path(__file__).resolve().parent.parent
h=lambda b:hashlib.sha256(b).hexdigest()[:10]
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
