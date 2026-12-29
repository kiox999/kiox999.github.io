from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
import json
out={}
def g(font,chars,pre,H=100):
    f=TTFont(font);gs=f.getGlyphSet();cm=f.getBestCmap()
    for ch in chars:
        n=cm[ord(ch)];b=BoundsPen(gs);gs[n].draw(b);x0,y0,x1,y1=b.bounds
        s=H/f['head'].unitsPerEm
        p=SVGPathPen(gs,ntos=lambda v:('%.1f'%v).rstrip('0').rstrip('.'))
        gs[n].draw(TransformPen(p,(s,0,0,-s,0,0)))
        out[pre+ch]=dict(d=p.getCommands(),x0=round(x0*s,1),x1=round(x1*s,1),y0=round(-y1*s,1),y1=round(-y0*s,1))
g('rslab.ttf','A234567890J1QK','z')
g('yuji.ttf','あかよろしみの寿','y')
json.dump(out,open('glyphs.json','w'),ensure_ascii=False)
print(len(json.dumps(out)));print({k:(v['x0'],v['x1'],v['y0'],v['y1'],len(v['d'])) for k,v in out.items()})
