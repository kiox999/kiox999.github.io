import sys,glob,re
# fixes: "KAI LAB 旧文の一部|新しい文"
n=0
for line in open(sys.argv[1],encoding='utf8'):
    line=line.rstrip('\n')
    if not line.strip() or line.startswith('#'): continue
    head,new=line.split('|',1)
    kai,lab,old=head.split(' ',2)
    hit=False
    for fn in sorted(glob.glob(f'content/{kai}/trick*.txt')):
        L=open(fn,encoding='utf8').read().split('\n')
        for i,x in enumerate(L):
            m=re.match(r'^([A-F]\d+)\s+([a-j])([+-])\s+(.+?)\s*(\|\s*(.*))?$',x)
            if m and m.group(1)==lab and old in m.group(4):
                L[i]=(f"{lab} {m.group(2)}{m.group(3)} {new}"+(f" | {m.group(6)}" if m.group(6) else '')) if new!="__DEL__" else "#del "+x
                open(fn,'w',encoding='utf8').write('\n'.join(L)); hit=True; n+=1; break
        if hit: break
    if not hit: print('NOTFOUND',line)
print('fixed',n)
