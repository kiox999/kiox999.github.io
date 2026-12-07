import re,glob,json
def norm(s): return re.sub(r'[<（(＜\[［].*?[>）)＞\]］]','',s).replace('・','').replace(' ','').replace('囊','嚢').replace('靱','叉').replace('咬','靭')
W=[]
for i in range(1,14):
  for l in open(f'enc/w{i:02d}.txt'):
    lv,n,m=l.rstrip('\n').split('|'); W.append(norm(n))
TOP=set(open('top.txt',encoding='utf8').read().split('\n'))-{''}
PAR={}
for l in open('par.txt',encoding='utf8'):
    if ' => ' in l: a,b=l.rstrip('\n').split(' => '); PAR[a]=b
DROP=set(open('drop.txt',encoding='utf8').read().split('\n'))-{''}
rows=[]
for f in sorted(glob.glob('enc/s*.txt')):
  last=None
  for l in open(f,encoding='utf8'):
    lv,n,c,k,b=l.rstrip('\n').split('|')
    bn=norm(n)
    isg = n in TOP or any(bn==w or (len(w)>=2 and (w in bn or bn in w)) for w in W)
    r=dict(lv=lv,n=n,c=c,k=k,b=b,f=f[-6:-4],top=isg)
    if isg: last=n
    else: r['p']=PAR.get(n,last)
    rows.append(r)
# dedupe
out={};order=[]
rank={'a':3,'b':2,'c':1}
for r in rows:
  if r['n'] in DROP: continue
  if r['n'] in out:
    o=out[r['n']]
    if r['top'] and not o['top']: r['lv']=max(r['lv'],o['lv'],key=rank.get); out[r['n']]=r
    elif r['top'] and o['top'] and rank[r['lv']]>rank[o['lv']]: o['lv']=r['lv']
    continue
  out[r['n']]=r; order.append(r['n'])
topref={}
for n in order:
  r=out[n]
  if r['top'] and r['b'].startswith('='): topref.setdefault(r['b'],n)
res=[]
for n in order:
  r=out[n]
  if not r['top'] and r['b'].startswith('=') and r['b'] in topref and topref[r['b']]!=n: continue
  res.append(r)
json.dump(res,open('enc_rows.json','w'),ensure_ascii=False)
if __name__=='__main__':
  print(len(res),sum(r['top'] for r in res))
  for r in res:
    if not r['top']: print(r['f'],r['n'],'>',r['p'])
