"""札とチップの録音（Kenney Casino Audio, CC0）を切り出して1つにまとめる： python3 _tools/se.py 素材のフォルダー"""
import sys,subprocess,json,pathlib
import numpy as np
R=pathlib.Path(__file__).resolve().parent.parent;D=sys.argv[1];SR=32000
# 名前: [(素材, 始まりms, 終わりms)]
C=dict(
 place=[('card-place-1',30,260),('card-place-2',130,330),('card-place-3',140,340),('card-place-4',290,520)],
 draw=[('card-slide-4',20,240),('card-slide-5',55,260),('card-slide-6',100,320),('card-slide-7',160,400),('card-slide-8',180,400)],
 deal=[('card-slide-1',30,190),('card-slide-2',55,220),('card-slide-3',62,220),('card-slide-4',80,250)],
 shove=[('card-shove-1',100,400),('card-shove-3',120,400),('card-shove-4',200,440)],
 fan=[('card-fan-1',90,700)],shuffle=[('card-shuffle',40,900)],
 chip=[('chip-lay-1',0,120),('chip-lay-2',0,130),('chips-stack-1',0,160),('chips-stack-3',0,200),('chips-stack-4',0,160),('chips-collide-2',0,160)],
 pot=[('chips-handle-6',0,430),('chips-handle-5',0,640)],
 # さらり：当たる音のない、紙がすべる音だけ
 sa=[('card-shove-1',150,330),('card-shove-3',170,360),('cards-pack-take-out-1',90,250),('cards-pack-take-out-2',150,330),('cards-pack-take-out-1',200,370)])
LV=dict(place=.075,draw=.055,deal=.045,shove=.055,fan=.05,shuffle=.05,chip=.05,pot=.05,sa=.05);PK=dict(place=.42,draw=.34,deal=.26,shove=.34,fan=.3,shuffle=.32,chip=.3,pot=.28,sa=.2)
out=b'';T={}
for k,L in C.items():
    T[k]=[]
    for f,a,b in L:
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{D}/{f}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4').copy()
        x=x[a*SR//1000:b*SR//1000];n=len(x);w=SR*30//1000
        # 録音の余韻はそのまま。いちばん高い所だけ少し丸め、出だしと終わりをなめらかにして、大きさをそろえる
        F=np.fft.rfftfreq(2*n,1/SR);fc=dict(chip=5200,pot=5200,sa=4200).get(k,6500);X=np.fft.rfft(x,2*n)/np.sqrt(1+(F/fc)**2)*(F/np.sqrt(F**2+80**2));x=np.fft.irfft(X)[:n]
        i=np.sin(np.minimum(1,np.arange(n)/(SR*(.03 if k=='sa' else .003)))*np.pi/2)**2;o=np.minimum(1,(n-np.arange(n))/(SR*.06))**2;x*=i*o
        e=max(np.sqrt((x[j:j+w]**2).mean()) for j in range(0,max(1,n-w),w//3));x*=min(LV[k]/e,PK[k]/abs(x).max())
        y=x
        T[k].append([len(out)//2,n]);out+=np.round(np.clip(y,-1,1)*32767).astype('<i2').tobytes()
        print(k,f,n*1000//SR,'ms 最大',round(float(abs(x).max()),2))
(R/'se/se4.bin').write_bytes(out);(R/'js/se.js').write_text("/* 札とチップの録音の位置。_tools/se.py でつくる。音源：Kenney Casino Audio（CC0） */\nglobalThis.FD.SE="+json.dumps(dict(sr=SR,t=T),separators=(',',':'))+";\n");print(len(out))
