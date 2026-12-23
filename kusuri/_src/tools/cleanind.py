import json,re,sys,pathlib
P=pathlib.Path(__file__).resolve().parents[1]/'indic.json'
u=json.load(open(P))
STR=re.compile(r'\d+(\.\d+)?\s*(mg|mL|μg|µg|g|%|単位|吸入)')
FORM=re.compile(r'シリンジ|ペン|キット|ディスカス|エアゾール|筋注用|皮下注|静注用|点滴静注|錠|カプセル|顆粒|散|注射液|OD')
def clean(v):
    v=re.split(r'使用上の注意|■相談すること',v)[0]
    out=[];skip=False
    for part in v.split('／'):
        head=''
        m=re.match(r'^([^：]{1,30})：(.*)$',part)
        if m: head,part=m.group(1),m.group(2)
        toks=[]
        for t in part.split('、'):
            t=t.strip(' 　')
            if not t: continue
            if '（参考）' in t: skip=True; continue
            if STR.search(t) and FORM.search(t) and len(t)<60: skip=False; continue   # 製品名の見出し
            if skip: continue
            if re.search(r'[−\-]$|[○◯]$|[○◯]※$|[−○]{2,}|：効能(あり|なし)|^※', t): continue
            t=re.sub(r'^[○◯●・]\s*','',t)
            t=re.sub(r'^\d+[\.．]\s*','',t)
            toks.append(t)
        if toks: out.append((head,toks))
    # 重複を除く
    seen=set();res=[]
    for head,toks in out:
        k=[t for t in toks if t not in seen]; seen.update(k)
        if k: res.append((head+'：' if head else '')+'、'.join(k))
    return '／'.join(res)
ch=0
for k,v in list(u.items()):
    n=clean(v)
    if n!=v:
        ch+=1
        if '-v' in sys.argv: print('##',k,'\n  ',v[:200],'\n=>',n[:300])
        u[k]=n
if '-w' in sys.argv: json.dump(u,open(P,'w'),ensure_ascii=False,indent=0)
print('changed',ch)
