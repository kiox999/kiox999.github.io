import sys
f=sys.argv[1]; add=dict(a.split('=',1) for a in sys.argv[2:])
L=open(f,encoding='utf8').read().split('\n')
for n,t in add.items():
    n=int(n); assert L[n-1].rstrip().endswith('||'),(n,L[n-1])
    L[n-1]=L[n-1].rstrip()+' '+t
bad=[i+1 for i,l in enumerate(L) if l.rstrip().endswith('||')]
open(f,'w',encoding='utf8').write('\n'.join(L))
print('remaining',bad)
