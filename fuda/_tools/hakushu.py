"""拍手を作る： python3 _tools/hakushu.py ESC-50のwavのフォルダー
   もとの録音はどちらも CC0（freesound）：138114 snakebarney（Small Crowd Clapping 2）、149465 Clagnut（clapping）
   2つを重ねて厚みを出し、近くの1人だけが耳に立つ鋭い山をならしてから、自然に消す"""
import sys,subprocess,pathlib
import numpy as np
R=pathlib.Path(__file__).resolve().parent.parent;D=sys.argv[1];SR=32000;T=2.6
def rd(f):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{D}/{f}.wav','-ac','1','-ar',str(SR),'-af','highpass=f=180,lowpass=f=6000','-f','f32le','-'],capture_output=True).stdout,'f4').copy();return x/np.sqrt((x[:int(4*SR)]**2).mean())
def tame(x,k=1.6):
    # 5ミリ秒ごとの大きさを見て、平均の k 倍を超えた山だけ下げる
    w=int(.005*SR);e=np.sqrt(np.convolve(x**2,np.ones(w)/w,'same'))+1e-9;g=np.minimum(1,(k/e)**.75);g=np.convolve(np.minimum.reduce([np.roll(g,s) for s in(-w,0,w)]),np.ones(w)/w,'same');return x*g
a,b=rd('3-138114-A-22'),rd('3-149465-A-22')
for i,(p,q) in enumerate([(.1,1.7),(2.3,.2)]):
    n=int(T*SR);y=tame(a[int(p*SR):][:n]*.8+b[int(q*SR):][:n]*.6);t=np.arange(n)/SR
    y*=np.minimum(1,t/.12)**1.5*np.where(t<1.1,1,np.cos(np.clip((t-1.1)/(T-1.1),0,1)*np.pi/2)**2);y*=.075/np.sqrt((y[:SR]**2).mean());y=np.tanh(y/.6)*.6
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','aac','-b:a','80k',str(R/f'se/clap{i+1}.m4a')],input=y.astype('<f4').tobytes(),check=True)
    print(i+1,'山',round(float(abs(y).max()),2),'波高',round(float(abs(y).max()/np.sqrt((y[:SR]**2).mean())),1))
