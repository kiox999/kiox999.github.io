import json,re,sys
kai=sys.argv[1]
r=json.load(open(f'build/{kai}/raw.json'))['questions']
def auto(c):
    c=re.sub(r'<[^>]+>','',c).strip()
    p=re.split(r'\s{2,}',c)
    if len(p)==2: return p
    t=c.split(' '); out=[];i=0
    while i<len(t):
        if len(t[i])==1 and i+1<len(t) and len(t[i+1])==1 and re.match(r'[^\x00-\x7f]',t[i]): out.append(t[i]+t[i+1]); i+=2
        else: out.append(t[i]); i+=1
    return out
for q in r:
    if not q.get('tbl') or not re.search('組合せ|組み合わせ|combination',q['stem']): continue
    ps=[auto(c) for c in q['choices']]
    ok=all(len(p)==2 for p in ps)
    print(('OK ' if ok else 'NG ')+q['id']+': '+' // '.join(' | '.join(p) for p in ps))
