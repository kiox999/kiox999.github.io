import json,re,sys
sm=json.load(open('senmoni_enc.json'));ks=list(sm)
def norm(s): return re.sub(r'[<（(＜].*?[>）)＞]','',s).replace('・','').replace(' ','')
nk={k:norm(k) for k in ks}
for l in open(f'enc/w{int(sys.argv[1]):02d}.txt'):
    lv,n,m=l.rstrip('\n').split('|')
    if m: continue
    b=norm(n)
    c=[k for k in ks if len(b)>=3 and (b in nk[k] or (len(nk[k])>=3 and nk[k] in b))]
    if c: print(n,'=>',c[:5])
