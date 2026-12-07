import pymupdf as f,re,json,collections
d=f.open('001759317.pdf')
items=[];CIRC='①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳㉑㉒㉓㉔㉕㉖㉗㉘㉙㉚㉛㉜㉝㉞㉟'
for i in range(88,len(d)):
  t=d[i].get_text()
  if 'レベル分類' not in t: continue
  hd=t.split('\n')[0].strip(); sec=re.sub(r'\[.*','',hd).strip()
  body=t.split('備 考',1)[1] if '備 考' in t else t
  cur=None; mid=None; big=globals().get('BIG',''); bigacc=None
  for line in body.split('\n'):
    s=line.strip()
    if s in ('ａ','ｂ','ｃ'):
      nm=cur if cur is not None else mid
      if nm:
        items.append({'sec':sec,'name':re.sub(r'\s+',' ',nm).strip(),'lv':'abc'['ａｂｃ'.index(s)],'p':i,'mid':cur is None,'big':re.sub(r'\s+','',big)})
      cur=None; mid=None; continue
    m=re.search('['+CIRC+']',s)
    if m:
      cur=s[m.end():].strip(); mid=None; continue
    bm=re.match(r'^([０-９]+)\s+(.*)',s)
    if bm and cur is None and mid is None:
      bigacc=bm.group(2); continue
    mm=re.match(r'^[Ａ-Ｚ]\s+(.*)',s)
    if mm and bigacc is not None:
      big=bigacc; globals()['BIG']=big; bigacc=None
    if mm and cur is None:
      mid=mm.group(1); continue
    if bigacc is not None and cur is None and mid is None and s:
      bigacc+=s; continue
    if cur is not None: cur+=s
    elif mid is not None and s: mid+=s
items=[x for x in items if x['name']]
# 日本語の間の空白を詰める
for x in items: x['name']=re.sub(r'(?<=[^\x00-\x7f])\s+(?=[^\x00-\x7f])','',x['name'])
json.dump(items,open('items2.json','w'),ensure_ascii=False,indent=0)
print(len(items),collections.Counter(x['lv'] for x in items))
old=set(x['name'] for x in json.load(open('items.json')))
new=[x['name'] for x in items if x['name'] not in old]
print(len(new)); print(new[:60])
