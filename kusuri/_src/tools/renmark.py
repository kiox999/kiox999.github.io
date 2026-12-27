"""腎機能マークの判定（build.py から使う）。
返り値 [ban, adj]  ban: 2=腎障害で禁忌の場面あり、1=避ける・原則使わない場面あり、0=なし
                   adj: 1=減量や間隔の調整あり、2=用途や腎機能で使えるか確認、0=なし
「慎重に」だけの薬にはマークをつけない。文から読み違える薬は OV で決める。"""
import re
NOT = re.compile(r'(減量|調整|調節|用量調節|用量調整)(の必要は?(なし|ない)|は(ほぼ)?不要|不要|は?いらない|の?(基準|規定|決まり|記載|目安)[^。]{0,8}(なし|ない|はなく))|関係なし|記載なし|決まった減量はない')
KIN = re.compile(r'禁忌|投与しない')
SAKE = re.compile(r'使わない|使えない|服用しない|使用しない|勧められない|推奨され|推奨しない|避ける|避け、|避けて|控える|中止を考')
ADJ = re.compile(r'減量|減らす|半量|1/2|1/4|間隔|隔日|調整|調節|少量から|少なめ|低用量|時間ごと')
# 腎機能だけの条件ではない・腎以外の話・ほかの読み違い → 手で決めた値
OV = {}
def ov(v, names):
    for n in names.split(' '): OV[n] = v
ov([0, 0], 'イトラコナゾール ダルナビル セリチニブ ロナファルニブ ツカチニブ レンボレキサント ゾルピデム ラゼルチニブ アミバンタマブ アルガトロバン ピモベンダン シロスタゾール ピタバスタチン ピタバスタチン・エゼチミブ ロキシスロマイシン リドカイン アトモキセチン ドキソルビシン エリブリン エベロリムス アミノフィリン ペンタゾシン ブプレノルフィン ボノプラザン 静脈血管叢エキス ダルナビル・コビシスタット ドキソルビシン（リポソーム） パクリタキセル（アルブミン懸濁型） ザヌブルチニブ ロミデプシン オベポレクストン ボルノレキサント')
ov([0, 1], 'ドリペネム クラリスロマイシン ウパダシチニブ パミドロン酸 シロドシン タムスロシン ミルリノン オルプリノン エスゾピクロン グアンファシン ランレオチド ジゴキシン メチルジゴキシン デスラノシド アザチオプリン デクスメデトミジン ボリコナゾール 酸化マグネシウム ロラタジン ポマリドミド ルキソリチニブ パロキセチン イミダフェナシン セフトリアキソン ルビプロストン ビルダグリプチン トルテロジン タダラフィル（ED） アムロジピン・カンデサルタン アムロジピン・テルミサルタン テルミサルタン タクロリムス（内服）')
ov([0, 2], 'ダパグリフロジン エンパグリフロジン フロセミド トラセミド アゾセミド ブメタニド トルバプタン（注射） 水酸化マグネシウム 硫酸マグネシウム（内服）')
ov([2, 1], 'ベザフィブラート トルバプタン 総合アミノ酸液')
ov([1, 2], 'カナグリフロジン')
ov([1, 0], 'モルヒネ ガドキセト酸ナトリウム クロピドグレル・アスピリン')
def mark(d):
    n = d['n']
    if n in OV: return OV[n]
    r = d.get('r') or ''; ban = adj = 0
    rt = d.get('rt')
    if rt:
        ts = [x['t'] for t in rt['tables'] for x in t['rows']]
        for t in ts:
            if KIN.search(t): ban = 2
            elif SAKE.search(t): ban = max(ban, 1)
            elif re.search(r'\d|量|間隔', t): adj = adj or (1 if len(set(ts)) > 1 else 0)
        rows = [x for t in rt['tables'] for x in t['rows'] if not KIN.search(x['t']) and not SAKE.search(x['t'])]
        adj = 1 if any(len([x for x in t['rows'] if not KIN.search(x['t']) and not SAKE.search(x['t'])]) > 1 for t in rt['tables']) or (rows and not ban) else 0
    for seg in re.split('。', r):
        s = NOT.sub('', seg)
        if '肝' in s and not re.search('腎|Cr|CCr|Ccr|GFR|透析', s): continue
        s = re.sub(r'(重い|中等度以上の|高度の)?肝障害[^、。]*', '', s) if '腎' not in s.split('肝')[-1] and '肝' in s and '腎' not in s else s
        if 'コルヒチン' in s and '禁忌' in s and n != 'コルヒチン': continue
        if KIN.search(s): ban = 2
        elif SAKE.search(s): ban = max(ban, 1)
        elif ADJ.search(s) and not rt: adj = 1
    if d['cat'] == 'endo' and n.startswith('インスリン') and '低血糖' in r: adj = 1
    return [ban, adj]
