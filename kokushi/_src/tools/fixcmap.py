# -*- coding: utf-8 -*-
"""ToUnicode の対応表が壊れたPDF（第113回など）を、字形の形（輪郭のハッシュ）から正しい文字に直して保存する。
使い方: python3 -I fixcmap.py <glyphmap.json> <入力PDF...> <出力フォルダ>
glyphmap.json は {輪郭ハッシュ: 文字}。"""
import sys, re, io, json, hashlib, os
import pymupdf as fitz
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import RecordingPen
GM=json.load(open(sys.argv[1],encoding='utf8')); OUT=sys.argv[-1]; os.makedirs(OUT,exist_ok=True)
SUS=lambda u: u==0x20 or 0x0a00<=u<=0x0aff or 0x80<=u<=0xff or u in (0x3b,0x3d,0x26,0x2a)
unknown={}

def fix_simple_cff(d,x,tx):
    """第112回：埋め込みが素のCFF（Type1C）で、Encodingの字形名とToUnicodeが合わない。字形名と輪郭ハッシュから作り直す。"""
    from fontTools.cffLib import CFFFontSet
    try:
        c=CFFFontSet(); c.decompile(io.BytesIO(d.extract_font(x)[3]),None); cf=c[c.fontNames[0]]
    except Exception:
        return False
    e=d.xref_get_key(x,'Encoding')
    if e[0]!='xref': return False
    diff=d.xref_object(int(e[1].split()[0])).split('Differences')
    if len(diff)<2: return False
    code=None; enc={}
    for t in re.findall(r'(\d+|/[^\s/\]]+)',diff[1]):
        if t[0]=='/': enc[code]=t[1:]; code+=1
        else: code=int(t)
    pi='PI' in d.xref_get_key(x,'BaseFont')[1]
    m={}
    for cd,n in enc.items():
        if n not in cf.CharStrings: continue
        rp=RecordingPen(); cf.CharStrings[n].draw(rp)
        h=hashlib.md5(repr([(op,[tuple(round(v) for v in p) for p in pts]) for op,pts in rp.value]).encode()).hexdigest()[:12]
        mm=re.fullmatch(r'uni([0-9A-F]{4})(\..*)?',n)
        if h in GM: m[cd]=GM[h]
        elif mm and not pi: m[cd]=chr(int(mm.group(1),16))
        else: unknown[h]=n
    body='\n'.join('<%02X> <%s>'%(c2,''.join('%04X'%ord(t) for t in u)) for c2,u in sorted(m.items()))
    cm=('/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n'
        '/CMapName /Fixed def\n/CMapType 2 def\n1 begincodespacerange\n<00> <FF>\nendcodespacerange\n'
        f'{len(m)} beginbfchar\n{body}\nendbfchar\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n')
    d.update_stream(tx,cm.encode('latin1'))
    return True
for fn in sys.argv[2:-1]:
    d=fitz.open(fn); done=set(); nfix=0
    for pno in range(len(d)):
        for f in d.get_page_fonts(pno):
            x=f[0]
            if x in done: continue
            done.add(x)
            k=d.xref_get_key(x,'ToUnicode')
            if k[0]!='xref': continue
            if fix_simple_cff(d,x,int(k[1].split()[0])): nfix+=1; continue
            tx=int(k[1].split()[0]); s=d.xref_stream(tx).decode('latin1')
            m={}
            for blk in re.findall(r'beginbfchar(.*?)endbfchar',s,re.S):
                for a,b in re.findall(r'<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>',blk): m[int(a,16)]=chr(int(b[:4],16))
            for blk in re.findall(r'beginbfrange(.*?)endbfrange',s,re.S):
                for a,b,c in re.findall(r'<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>',blk):
                    for i in range(int(a,16),int(b,16)+1): m[i]=chr(int(c[:4],16)+i-int(a,16))
            from collections import Counter as _C
            _cnt=_C(m.values())
            sus=list(m)  # 全字形を輪郭ハッシュで照合する
            if not sus: continue
            try:
                buf=d.extract_font(x)[3]; tt=TTFont(io.BytesIO(buf)); go=tt.getGlyphOrder(); gs=tt.getGlyphSet()
            except Exception:
                continue
            ch=False
            for g in sus:
                if g>=len(go): continue
                rp=RecordingPen(); gs[go[g]].draw(rp)
                if not rp.value: continue
                susp = SUS(ord(m[g])) or _cnt[m[g]]>1
                h=hashlib.md5(repr([(op,[tuple(round(v) for v in p) for p in pts]) for op,pts in rp.value]).encode()).hexdigest()[:12]
                if h in GM:
                    if GM[h]!=m[g]: m[g]=GM[h]; ch=True; nfix+=1
                elif susp:
                    unknown[h]=m[g]
            if ch:
                body='\n'.join('<%04X> <%s>'%(c,''.join('%04X'%ord(t) for t in u)) for c,u in sorted(m.items()))
                cm=('/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n'
                    '/CMapName /Fixed def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n'
                    f'{len(m)} beginbfchar\n{body}\nendbfchar\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n')
                d.update_stream(tx,cm.encode('latin1'))
    d.save(os.path.join(OUT,os.path.basename(fn)),garbage=0)
    print(os.path.basename(fn),'fixed',nfix)
if unknown: print('UNKNOWN',unknown)
