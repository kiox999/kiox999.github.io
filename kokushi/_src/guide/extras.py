import re,glob,json
def norm(s): return re.sub(r'[<（(＜\[［].*?[>）)＞\]］]','',s).replace('・','').replace(' ','').replace('囊','嚢').replace('靱','叉').replace('咬','靭')
W=[]
for i in range(1,14):
  for l in open(f'enc/w{i:02d}.txt'):
    lv,n,m=l.rstrip('\n').split('|'); W.append(norm(n))
ext=[]
for f in sorted(glob.glob('enc/s*.txt')):
  for l in open(f,encoding='utf8'):
    n=l.split('|')[1]; b=norm(n)
    ok=any(b==w or (len(w)>=2 and (w in b or b in w)) for w in W)
    if not ok: ext.append((f[-6:-4],n))
print(len(ext))
for e in ext: print(*e)
