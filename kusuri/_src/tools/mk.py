import sys
def emit(path, rows):
    out=[]; last=None
    for r in rows:
        cat,n,e,b,c,f,d,rn,p,x,a,i,m=r[:13]; hi=len(r)>13 and r[13]
        if cat!=last: out.append(f"\n# {cat} | x | x\n"); last=cat
        ds="".join(f"d {s}\n" for s in d.split("／／"))
        out.append(f"@ {n} | {e} | {b} | {c}\nf {f}\n{ds}r {rn}\np {p}\nx {x}\na {a}\n"+(f"i {i}\n" if i else "")+f"m {m}\n"+("! hi\n" if hi else ""))
    open(path,'w',encoding='utf-8').write("\n".join(out))
    print(len(rows))
