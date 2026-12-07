import json,re
sm=json.load(open('senmoni_enc.json'))
rows=json.load(open('enc_rows.json'))
own={r['n']:r for r in rows}
import glob
allown={}
for f in sorted(glob.glob('enc/s*.txt')):
  for l in open(f,encoding='utf8'):
    p=l.rstrip('\n').split('|'); allown.setdefault(p[1],p)
def disp(n):
    ab=[]
    def f(m):
        x=m.group(1)
        if re.fullmatch(r'[A-Za-z0-9\-\s・/]+',x): ab.append(x); return ''
        return '（'+x+'）'
    n2=re.sub(r'<([^<>]*)>',f,n).strip()
    return n2,'・'.join(ab)
def body(b,seen=()):
    if not b.startswith('='): return b,None
    r=b[1:]
    if r in sm: return sm[r]['b'],sm[r]
    p=allown[r]; return body(p[4])
ABX={}
for l in open('abx.txt',encoding='utf8'):
    l=l.rstrip('\n')
    if not l or l.startswith('#'): continue
    p_=l.split('|'); assert len(p_)==3,l
    ABX.setdefault(p_[0],p_[1:])
def addabx(n,b):
    if n not in ABX: return b
    a,c=ABX[n]; USED.add(n)
    t='治療薬の選択：[TABLE]区分|薬\n第一選択|'+a
    if c.strip(): t+='\n場合により|'+c
    return b.rstrip()+t+'[/TABLE]'
USED=set()
out=[];names={}
for r in rows:
    n,ab=disp(r['n']); names[r['n']]=n
for r in rows:
    n,ab=disp(r['n'])
    b,src=body(r['b'])
    e={'n':n,'c':r['c'],'k':r['k'],'b':addabx(n,b),'lv':r['lv']}
    a2=ab or (src.get('ab','') if src else '')
    if a2: e['ab']=a2
    if src and src.get('rel'): e['rel']=src['rel']
    if not r['top']: e['p']=names[r['p']]
    # search keys
    keys={n}
    base=re.sub(r'（[^（）]*）','',n)
    for part in re.split(r'[・、]',base):
        if len(part)>=3: keys.add(part)
    for m in re.findall(r'（([^（）]*)）',n):
        for part in re.split(r'[・、]',m):
            if len(part)>=3 and not re.fullmatch(r'[a-z]+',part): keys.add(part)
    if base and len(base)>=2: keys.add(base)
    for x in a2.split('・') if a2 else []:
        if len(x)>=3: keys.add(x)
    e['_keys']=sorted(keys)
    out.append(e)
seen={};o2=[]
for e in out:
    if e['n'] in seen:
        if e.get('ab') and not seen[e['n']].get('ab'): seen[e['n']]['ab']=e['ab']
        continue
    seen[e['n']]=e; o2.append(e)
out=o2
json.dump(out,open('/home/claude/kokushi/content/encyc.json','w'),ensure_ascii=False,indent=0)
print(len(out)); miss=sorted(set(ABX)-USED); print('abx',len(USED),'miss',miss)
