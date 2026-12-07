# -*- coding: utf-8 -*-
"""専門医試験 演習の同期ソース（senmoni/sync-src）を、国試過去問 演習 用に書き換える。
使い方: python3 -I ksync.py <senmoni/sync-src> <出力 sync-src>
保存場所を専門医と分ける：クラウドは users/<uid>/state/kokushi_global と kokushi、端末内は kokushi-*-v1、同期の控えは ksync-*"""
import sys, os, re, shutil
src, dst = sys.argv[1:3]
if os.path.exists(dst): shutil.rmtree(dst)
shutil.copytree(src, dst)
def ed(name, pairs):
    p = os.path.join(dst, name); s = open(p, encoding='utf8').read()
    for a, b, n in pairs:
        c = s.count(a); assert c == n, (name, a, c, n); s = s.replace(a, b)
    open(p, 'w', encoding='utf8').write(s)
G = "'kokushi_global'"
ed('merge.js', [("export var DOC_IDS = ['global', 'naika', 'shouni', 'kyukyu'];", "export var DOC_IDS = [%s, 'kokushi'];" % G, 1),
                ("docId === 'global'", "docId === " + G, 3)])
ed('store.js', [("var GLOBAL_KEY = 'board-global-v1';", "var GLOBAL_KEY = 'kokushi-global-v1';", 1),
                ("docId === 'global' ? GLOBAL_KEY : 'board-' + docId + '-v1'", "docId === %s ? GLOBAL_KEY : 'kokushi-' + docId + '-v1'" % G, 1),
                ("if (id === 'global') return;", "if (id === %s) return;" % G, 1),
                ("if (docId === 'global') patchSubjects();", "if (docId === %s) patchSubjects();" % G, 1),
                ("var P = 'bsync-';", "var P = 'ksync-';", 1)])
ed('transport-firebase.js', [("for (var id of ['global', 'naika', 'shouni', 'kyukyu'])", "for (var id of [%s, 'kokushi'])" % G, 1),
                             ("'bsync-interactive'", "'ksync-interactive'", 1)])
ed('entry.js', [("'bsync-interactive'", "'ksync-interactive'", 2),
                ("k.indexOf('board-') === 0 && k !== 'board-subject'", "k.indexOf('kokushi-') === 0 && k !== 'kokushi-subject' && k !== 'kokushi-hubfold' && k.indexOf('kokushi-count-') !== 0", 1)])
# 正答率の集計（qstats）は国試では使わない（集計の書き出し先がないため）
ed('qstats.js', [("var SUBJECTS = ['naika', 'shouni', 'kyukyu'];", "var SUBJECTS = [];", 1),
                 ("var QUEUE_KEY = 'bstat-queue';", "var QUEUE_KEY = 'kstat-queue';", 1)])
print('ok')
