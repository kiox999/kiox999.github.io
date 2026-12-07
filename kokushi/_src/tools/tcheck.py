import json,sys,re,glob
kai=sys.argv[1]
raw={q['id']:q for q in json.load(open(f'build/{kai}/raw.json'))['questions']}
have=set(); bad=[]
for fn in glob.glob(f'content/{kai}/trick*.txt'):
  for l in open(fn):
    l=l.strip()
    if not l: continue
    m=re.match(r'^([A-F]\d+)\s+([a-j])([+-])\s+(.+?)\s*(?:\|\s*(.*))?$',l)
    if not m: bad.append('FORMAT '+l); continue
    q=raw.get(m.group(1))
    if not q: bad.append('NOQ '+l); continue
    ins = m.group(2) in q['answer']
    if ins != (m.group(3)=='+'): bad.append(f"SIGN ans={''.join(q['answer'])} "+l)
    if 'abcdefghij'.index(m.group(2))>=len(q.get('choices') or []): bad.append('RANGE '+l)
    have.add(m.group(1))
skip=set(' '.join(l for l in open(f'content/{kai}/skip_trick.txt') if not l.startswith('#')).split()) if __import__('os').path.exists(f'content/{kai}/skip_trick.txt') else set()
miss=[i for i,q in raw.items() if not q.get('calc') and not q.get('excluded') and q.get('choices') and not all(re.fullmatch(r'\s*[①-⑩A-JＡ-Ｊ]+\s*(No\..*)?',c,re.S) for c in q['choices']) and i not in have and i not in skip]
print('\n'.join(bad)); print('missing',len(miss),' '.join(sorted(miss,key=lambda x:(x[0],int(x[1:])))))
