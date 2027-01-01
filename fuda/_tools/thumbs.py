from PIL import Image,ImageFilter
import os,sys
A=1.39;D='/home/claude/kiox999.github.io/fuda/shots/';os.makedirs(D,exist_ok=True)
# 中心x,中心y,幅（画面上の px）
T=dict(fuse=(195,300,390),spades=(195,330,390),gonin=(195,320,390),sheriff=(195,372,390),fantastic4=(195,205,390),mstack=(195,184,390),multi=(195,222,390),tanuki=(195,412,390),scoundrel=(195,205,390),capture=(195, 225, 390),acesup=(195, 170, 390),montecarlo=(195, 235, 340),montana=(195,245,390),thieves=(195, 190, 390),garden=(195, 330, 390),clock=(195, 245, 390),tricks3=(195,316,390),kaito=(195,330,390),skat=(195,344,390),roppyaku=(195,278,390),scopa=(195,290,390),koikoi=(195,278,390),hanaawase=(195,302,390),mushi=(195,278,390),oicho=(195,345,390),hachi=(195,290,390),daifugo=(195,264,310),shichi=(195,316,390),baba=(195,650,300),doubt=(195,262,350),shinkei=(195,300,390),speed=(195,404,390),seven=(195,310,390),napoleon=(195,368,390),hearts=(195,264,390),page=(195,293,290),fifty=(195,285,390),gin=(195,322,290),ofc=(195,415,390),canasta=(195,320,390),barbu=(195,300,380),bridge=(195,330,390),tako=(195,443,390),n99=(195,274,310),golf=(195,395,390),whist=(195,293,390),ohhell=(195,326,390),buta=(195,310,390),cricket=(195,292,390),usu=(195,382,390),gwhist=(195,290,374),dou=(195,275,360),cribbage=(195,310,390),durak=(195,312,390),poker=(195,395,380),blackjack=(195,300,390),highlow=(195,325,320),bacc=(195,226,390),keiba=(195,300,390),ooru=(195,400,390),dobon=(195,304,390),indian=(195,266,390),klondike=(195,194,390),freecell=(195,200,390),spider=(195,166,300),pyramid=(195,290,390),tripeaks=(195,256,390),golfs=(195,270,390))
tot=0
for g,(x,y,w) in T.items():
    m=Image.open(f'sh/{g}.png').convert('RGB');k=m.width/390;h=w/A;x0=max(0,min(390-w,x-w/2));m=m.crop([round(v*k) for v in(x0,y-h/2,x0+w,y+h/2)]).resize((436,314),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1,60,2));m.save(D+g+'.webp',quality=82,method=6);tot+=os.path.getsize(D+g+'.webp')
print(len(T),tot//1024,'KB');F=sorted(T);S=Image.new('RGB',(9*222,6*164),'white')
for i,g in enumerate(F):S.paste(Image.open(D+g+'.webp').resize((218,157)),(i%9*222,i//9*164))
S.save('/tmp/h.png')
