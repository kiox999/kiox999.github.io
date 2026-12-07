import json,sys,re
s=open('app/data/kokushi.js',encoding='utf8').read(); d=json.loads(s[s.index('=')+1:].rstrip().rstrip(';'))
kai=sys.argv[1]; sign=sys.argv[2]; W=int(sys.argv[3]) if len(sys.argv)>3 else 45
for q in d['raw']['questions']:
    if str(q['kai'])!=kai: continue
    for t in q.get('trick') or []:
        if t['s']!=sign: continue
        i='abcdefghij'.index(t['l'])
        st=re.sub(r'<[^>]+>','',q['stem']).replace('\n','')
        m=re.search(r'[^。]*どれか[^。]*。?$',st); st=(m.group(0) if m else st)[-W:]
        cor='/'.join(q['choices']['abcdefghij'.index(c)][:14] for c in q['correct'])
        print(f"{q['lab'][3:]} {t['t']} 《{q['choices'][i][:20]}》 [{st}] 正:{cor}")
