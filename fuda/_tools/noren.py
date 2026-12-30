"""のれんの一文字を、字の形のまま js/noren.js に書き出す： python3 _tools/noren.py YujiBoku-Regular.ttf（SIL OFL 1.1）"""
import sys,json,pathlib
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
# 一文字・色・柄
D='''koikoi 来 en hana|hanaawase 花 mu kiku|mushi 虫 mo asa|oicho 株 so shima|hachi 八 su shippo
daifugo 富 ka shippo|shichi 七 ai ichi|baba 婆 mu mame|doubt 嘘 su yaga|shinkei 忘 ha seig|speed 速 en uro|seven 橋 so seig|napoleon 皇 mu kiku|hearts 心 en mame|page 一 ha shima|fifty 止 ka uro|gin 組 mo ajiro|ofc 段 su ichi|canasta 籠 ka ajiro|barbu 髭 ai kiku|bridge 約 mo shippo
tako 蛸 en seig|n99 九 su mame|golf 球 mo asa|whist 静 ai asa|ohhell 獄 en yaga|buta 豚 mu ichi|cricket 的 su shippo|usu 鈍 so mame|gwhist 独 ha ichi|dou 闘 ka yaga|cribbage 釘 ai ajiro|durak 愚 mu uro
poker 賭 mo kiku|blackjack 廿 su ichi|highlow 丁 en shima|bacc 庄 ai shippo|keiba 馬 so ichi|ooru 間 mu shima|dobon 丼 ha seig|indian 額 ka asa
klondike 鉱 su ajiro|freecell 空 ha asa|spider 蜘 mu yaga|pyramid 塔 ka uro|tripeaks 峰 so uro|golfs 芝 mo mame'''
R=pathlib.Path(__file__).resolve().parent.parent;f=TTFont(sys.argv[1]);gs=f.getGlyphSet();cm=f.getBestCmap();o={}
for x in D.replace('\n','|').split('|'):
    k,ch,c,t=x.split();n=cm[ord(ch)];b=BoundsPen(gs);gs[n].draw(b);x0,y0,x1,y1=b.bounds;s=184/max(x1-x0,y1-y0,.86*f['head'].unitsPerEm)
    p=SVGPathPen(gs,ntos=lambda v:str(round(v)));gs[n].draw(TransformPen(p,(s,0,0,-s,100-s*(x0+x1)/2,100+s*(y0+y1)/2)));o[k]=[p.getCommands(),c,t]
(R/'js/noren.js').write_text('/* のれんの字。_tools/noren.py でつくる。書体：Yuji Boku（SIL OFL 1.1） */\nglobalThis.FD.NR='+json.dumps(o,ensure_ascii=False,separators=(',',':'))+';\n');print(len(o),(R/'js/noren.js').stat().st_size)
