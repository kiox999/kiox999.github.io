import json,glob,sys
sm=json.load(open('senmoni_enc.json'))
own={}
for f in sorted(glob.glob('enc/s*.txt')):
  for l in open(f,encoding='utf8'):
    p=l.rstrip('\n').split('|')
    assert len(p)==5,(f,l[:50])
    own.setdefault(p[1],p)
bad=0
for n,p in own.items():
    if p[4].startswith('='):
        r=p[4][1:]
        if r not in sm and (r not in own or own[r][4].startswith('=')): print('BAD',n,r);bad+=1
print('entries',len(own),'bad',bad)
