import re,glob
def norm(s): return re.sub(r'[<（(＜\[［].*?[>）)＞\]］]','',s).replace('・','').replace(' ','').replace('＜','').replace('＞','')
names=[]
for f in sorted(glob.glob('enc/s*.txt')):
  for l in open(f,encoding='utf8'):
    names.append(l.split('|')[1])
full=[n for n in names]; nn=[norm(n) for n in names]
miss=0
for i in range(1,14):
  for l in open(f'enc/w{i:02d}.txt'):
    lv,n,m=l.rstrip('\n').split('|')
    b=norm(n)
    ok=any(b in x or (len(x)>=3 and x in b) for x in nn) or any(b in x for x in full)
    if not ok: print(i,lv,n); miss+=1
print('miss',miss)
