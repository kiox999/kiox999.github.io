import json,sys,re
kai,blk=sys.argv[1],sys.argv[2]
raw={q['id']:q for q in json.load(open(f'build/{kai}/raw.json'))['questions']}
con={}
import glob
for fn in glob.glob(f'content/{kai}/*.jsonl'):
  for l in open(fn):
    if l.strip(): o=json.loads(l); con[o['id']]=o
for qid,q in raw.items():
  if q['block']!=blk or q.get('calc') or q.get('excluded'): continue
  ch=q.get('choices') or []
  if all(re.fullmatch(r'\s*[①-⑩A-JＡ-Ｊ]+\s*',c) for c in ch): continue
  st=re.sub(r'<[^>]+>','',q['stem']).split('\n')[-1][-50:]
  p=con.get(qid,{}).get('p','')[:70]
  print(f"{qid}[{''.join(q['answer'])}] {st} ‖ "+' / '.join(f"{'abcdefghij'[i]}){c}" for i,c in enumerate(ch))+f" ‖ {p}")
