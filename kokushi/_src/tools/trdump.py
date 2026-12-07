import json,sys,re
s=open('app/data/kokushi.js',encoding='utf8').read(); d=json.loads(s[s.index('=')+1:].rstrip().rstrip(';'))
kai=sys.argv[1]; sign=sys.argv[2]
for q in d['raw']['questions']:
    if str(q['kai'])!=kai: continue
    for t in q.get('trick') or []:
        if t['s']!=sign: continue
        i='abcdefghij'.index(t['l'])
        st=re.sub(r'<[^>]+>','',q['stem']).replace('\n','')
        st=st[-90:]
        print(f"{q['lab'].replace(kai,'')}|{st}|正{','.join(q['correct'])}|{t['l']}:{q['choices'][i]}→{t['t']}")
