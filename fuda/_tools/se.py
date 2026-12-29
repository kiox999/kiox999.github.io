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
LV=dict(place=.115,draw=.085,deal=.07,shove=.085,fan=.075,shuffle=.075,chip=.07,pot=.07)
out=b'';T={}
for k,L in C.items():
    T[k]=[]
    for f,a,b in L:
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{D}/{f}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4').copy()
        x=x[a*SR//1000:b*SR//1000];n=len(x);w=SR*30//1000
        # 耳にささる所をとる：高い音を削り、当たった瞬間の山をならし、立ち上がりを丸める
        F=np.fft.rfftfreq(2*n,1/SR);fc=dict(chip=2300,pot=2300,place=2300).get(k,2800);X=np.fft.rfft(x,2*n)*(1/np.sqrt(1+(F/fc)**4))*(F/np.sqrt(F**2+110**2));x=np.fft.irfft(X)[:n]
        g=np.sqrt(np.convolve(x**2,np.hanning(SR*8//1000)/np.hanning(SR*8//1000).sum(),'same')+1e-9);x=x/np.maximum(g,g.max()*.12)**.45
        i=np.sin(np.minimum(1,np.arange(n)/(SR*.007))*np.pi/2)**2;o=np.minimum(1,(n-np.arange(n))/(SR*.05))**2;x*=i*o
        e=max(np.sqrt((x[j:j+w]**2).mean()) for j in range(0,max(1,n-w),w//3));x*=LV[k]/e;m=.36;x=m*np.tanh(x/m)
        y=np.sign(x)*np.log1p(255*abs(x))/np.log(256);T[k].append([len(out),n]);out+=np.round(y*127+128).astype('u1').tobytes()
        print(k,f,n*1000//SR,'ms 最大',round(float(abs(x).max()),2))
(R/'se/se.bin').write_bytes(out);(R/'js/se.js').write_text("/* 札とチップの録音の位置。_tools/se.py でつくる。音源：Kenney Casino Audio（CC0） */\nglobalThis.FD.SE="+json.dumps(dict(sr=SR,t=T),separators=(',',':'))+";\n");print(len(out))
