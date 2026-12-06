import json,sys,re
Q=json.load(open('build/120/raw.json'))['questions']
blk=sys.argv[1]; a=int(sys.argv[2]); b=int(sys.argv[3])
lastcase=None
for q in Q:
  if q['block']!=blk or not (a<=q['no']<=b): continue
  t=lambda s: re.sub(r'</?su[bp]>','',s or '')
  if q.get('case') and q['case']!=lastcase:
    print('【症例 %s%d-%d】%s'%(blk,*q['caseRange'],t(q['case']))); lastcase=q['case']
  ans=q['answer'] if isinstance(q['answer'],str) else ''.join(q['answer'])
  ex=(' 図%d'%len(q['figs']) if q.get('figs') else '')+(' 表' if q.get('tbl') else '')
  print('■%s[%s]%s %s'%(q['id'],ans,ex,t(q['stem']).replace('\n',' ')))
  if q.get('choices'): print('  '+' / '.join('%s)%s'%('abcde'[i],t(c).replace('\n',' ')) for i,c in enumerate(q['choices'])))
  if q.get('calc'): print('  計算:',t(q['calc']))
