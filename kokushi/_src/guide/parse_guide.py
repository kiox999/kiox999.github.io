import pymupdf as f,re,json,sys
d=f.open('001759317.pdf')
items=[];big=mid=None
for i in range(88,len(d)):
  t=d[i].get_text()
  if 'レベル分類' not in t: continue
  hd=t.split('\n')[0].strip()  # Ⅰ 先天異常…[約５％]
  sec=re.sub(r'\[.*','',hd).strip()
  body=t.split('備 考',1)[1] if '備 考' in t else t
  for m in re.finditer(r'([①-⑳㉑-㉟])\s*(.+?)\s*\n\s*([ａｂｃ])\s*\n',body,re.S):
    name=re.sub(r'\s*\n\s*','',m.group(2)).strip()
    items.append({'sec':sec,'name':name,'lv':'abc'['ａｂｃ'.index(m.group(3))]})
json.dump(items,open('items.json','w'),ensure_ascii=False,indent=0)
print(len(items)); 
import collections; print(collections.Counter(x['lv'] for x in items))
for x in items[:15]+items[700:712]: print(x)
