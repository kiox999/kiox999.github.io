"""札とチップの録音（Kenney Casino Audio, CC0）を切り出して1つにまとめる： python3 _tools/se.py 素材のフォルダー"""
import sys,subprocess,json,pathlib
import numpy as np
R=pathlib.Path(__file__).resolve().parent.parent;D=sys.argv[1];SR=32000
# 名前: [(素材, 始まりms, 終わりms)]
C=dict(
 place=[('card-place-1',35,190),('card-place-2',140,260),('card-place-3',150,270),('card-place-4',310,430)],
 draw=[('card-slide-4',30,190),('card-slide-5',65,190),('card-slide-6',115,250),('card-slide-7',170,330),('card-slide-8',195,330)],
 deal=[('card-slide-1',35,130),('card-slide-2',60,160),('card-slide-3',68,160),('card-slide-4',85,190)],
 shove=[('card-shove-1',100,400),('card-shove-3',120,400),('card-shove-4',200,440)],
 fan=[('card-fan-1',90,700)],shuffle=[('card-shuffle',40,900)],
 chip=[('chip-lay-1',0,120),('chip-lay-2',0,130),('chips-stack-1',0,160),('chips-stack-3',0,200),('chips-stack-4',0,160),('chips-collide-2',0,160)],
 pot=[('chips-handle-6',0,430),('chips-handle-5',0,640)])
LV=dict(place=.30,draw=.20,deal=.17,shove=.2,fan=.2,shuffle=.2,chip=.2,pot=.2)
out=b'';T={}
for k,L in C.items():
    T[k]=[]
    for f,a,b in L:
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{D}/{f}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4').copy()
        x=x[a*SR//1000:b*SR//1000];n=len(x);w=SR*30//1000
        e=max(np.sqrt((x[i:i+w]**2).mean()) for i in range(0,max(1,n-w),w//3));x*=min(LV[k]/e,.98/abs(x).max())
        i=np.minimum(1,np.arange(n)/(SR*.002));o=np.minimum(1,(n-np.arange(n))/(SR*.03));x*=i*o
        y=np.sign(x)*np.log1p(255*abs(x))/np.log(256);T[k].append([len(out),n]);out+=np.round(y*127+128).astype('u1').tobytes()
        print(k,f,n*1000//SR,'ms 最大',round(float(abs(x).max()),2))
(R/'se/se.bin').write_bytes(out);(R/'js/se.js').write_text("/* 札とチップの録音の位置。_tools/se.py でつくる。音源：Kenney Casino Audio（CC0） */\nglobalThis.FD.SE="+json.dumps(dict(sr=SR,t=T),separators=(',',':'))+";\n");print(len(out))
