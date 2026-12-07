# -*- coding: utf-8 -*-
"""extract.py の出力（build/<回>/raw.json）で、自動では直せない崩れを問題ごとに直す。
使い方: python3 -I rawfix.py <buildの場所> <回>
"""
import sys, json, os, re
HCO3 = 'HCO<sub>3</sub><sup>－</sup>'
FIX = {
 '116': {
  'A27': [('stem', 'PaO<sub>2</sub> 62 Torr、<sub>-</sub> 30 mEq/L。肺野条件の胸部CT(HCO<sub>3</sub> 別冊No. 7Ａ)',
           'PaO<sub>2</sub> 62 Torr、' + HCO3 + ' 30 mEq/L。肺野条件の胸部CT(別冊No. 7Ａ)')],
  'C57': [('stem', 'PaCO<sub>2</sub> 32 Torr、<sub>-</sub> 21 mEq/L、BE〈base PaO<sub>2</sub> 70 Torr、HCO<sub>3</sub> excess〉',
           'PaCO<sub>2</sub> 32 Torr、PaO<sub>2</sub> 70 Torr、' + HCO3 + ' 21 mEq/L、BE〈base excess〉')],
  'C62': [('stem', 'どれか。<sub>＋</sub><sub>＋</sub><sub>-</sub>', 'どれか。'),
          ('choices', 'Na 35 mEq/L、K 20 mEq/L、Cl 35 mEq/L', 'Na<sup>＋</sup> 35 mEq/L、K<sup>＋</sup> 20 mEq/L、Cl<sup>－</sup> 35 mEq/L')],
  'A49': [('stem', '大動脈弁口面積は<sub>2</sub>0.65 cm と', '大動脈弁口面積は0.65 cm<sup>2</sup> と')],
  'C6': [('stem', 'その後<sub>2</sub>4分間静置して、顕微鏡で1mm あたり', 'その後4分間静置して、顕微鏡で1 mm<sup>2</sup> あたり')],
  'C63': 'case', 'C64': 'case', 'C65': 'case',
  'F55': [('stem', 'PaO<sub>2</sub> 64<sub>-</sub> 24 mEq/dL。心電図：正常洞調律。胸部エックス線写真(Torr、HCO<sub>3</sub> 別冊No. 14Ａ)',
           'PaO<sub>2</sub> 64 Torr、' + HCO3 + ' 24 mEq/dL。心電図：正常洞調律。胸部エックス線写真(別冊No. 14Ａ)')],
 },
 '117': {
  'F16': 'f16', 'F74': 'f74',
 },
}
CASE116 = [('case', 'pH 7.43、<sub>-</sub> 16.5 mEq/L。PaCO<sub>2</sub> 25 Torr、PaO<sub>2</sub> 88 Torr、HCO<sub>3</sub>腹部単純CT(別冊No. 9)を別に示す。',
            'pH 7.43、PaCO<sub>2</sub> 25 Torr、PaO<sub>2</sub> 88 Torr、' + HCO3 + ' 16.5 mEq/L。腹部単純CT(別冊No. 9)を別に示す。')]

def apply(q, fixes):
    for field, a, b in fixes:
        if field == 'choices':
            if any(b in c for c in q['choices']) and not any(a in c for c in q['choices']):
                continue
            hit = [c for c in q['choices'] if a in c]
            assert hit, (q['id'], a)
            q['choices'] = [c.replace(a, b) for c in q['choices']]
        else:
            if a not in q.get(field, '') and b in q.get(field, ''):
                continue
            assert a in q.get(field, ''), (q['id'], field, a[:30])
            q[field] = q[field].replace(a, b)

def main():
    root, kai = sys.argv[1], sys.argv[2]
    f = os.path.join(root, kai, 'raw.json')
    d = json.load(open(f, encoding='utf8'))
    n = 0
    for q in d['questions']:
        # 症例文の末尾に紛れた「別 冊No. 5 Ａ、Ｂ」を取り除く
        for k in ('case', 'stem'):
            if q.get(k):
                q[k] = re.sub(r'別\s*冊\s*No\.\s*\d+[\sＡ-Ｅ、]*$', '', q[k]).rstrip()
        fx = FIX.get(kai, {}).get(q['id'])
        if fx is None:
            continue
        if fx == 'case':
            fx = CASE116
        if fx == 'f16':
            if '・' in q['choices'][0]:
                q['choices'] = ['Child %s、最大径%s %s、%s個、肝外転移%s、門脈本幹閉塞%s' % tuple(c.split('・')[1:7]) for c in q['choices']]
            q['stem'] = q['stem'].replace(' 肝予備能 腫瘍の最大径 腫瘍の個数 肝外転移 門脈本幹閉塞', '').strip()
            n += 1; continue
        if fx == 'f74':
            if '・' in q['choices'][0]:
                q['choices'] = ['Na %s mEq/L、K %s mEq/L、ブドウ糖 %s %%' % tuple(c.split('・')) for c in q['choices']]
            q['stem'] = q['stem'].replace('Na 濃度（mEq/L） K 濃度（mEq/L） ブドウ糖濃度（%）', '').strip()
            n += 1; continue
        apply(q, fx); n += 1
    json.dump(d, open(f, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print(kai, 'fixed', n)

main()
