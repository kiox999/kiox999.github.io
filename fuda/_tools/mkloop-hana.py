import subprocess,numpy as np
sr=44100;U='/mnt/user-data/uploads/6d2376d0-Mahjong_Match_BGM.mp3'
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',U,'-ac','2','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).copy();m=x.mean(1)
h=60/152.75
def on(t0,t1):
    a=max(0,int(t0*sr));y=m[a:int(t1*sr)];H=64;w=np.hanning(512);n=(len(y)-512)//H;S=np.log1p(30*np.abs(np.array([np.fft.rfft(y[i*H:i*H+512]*w) for i in range(n)])));o=np.maximum(0,np.diff(S,axis=0)).sum(1);return a/sr+(np.arange(len(o))*H+256)/sr,o
def hit(t):
    T,o=on(t-.12,t+.12);k=o.argmax();return T[k],o[k]
A,ao=hit(.19)
print('頭の一打',round(A,4))
for q in (64,72,80,84,88):
    b,bo=hit(A+q*h);
    # 前後2小節の拍ごとの立ち上がりの似かた
    print(q,'候補',round(A+q*h,3),'実際の一打',round(b,4),'強さ',round(bo/ao,2))
B,_=hit(A+80*h);pre=.03
a=int((A-pre)*sr);b=int((B-pre)*sr);n=b-a;y=x[a:b].copy()
# 入れ替わり：直前40msは曲の続き、一打のあと0.6秒は「続くはずだった音」を薄く残して響きを切らない
k=int(.6*sr);f=np.exp(-np.linspace(0,5,k))[:,None];f[-400:]*=np.linspace(1,0,400)[:,None]
c=int(.02*sr);fi=np.ones((n,1),np.float32);fi[:c,0]=np.linspace(0,1,c);y*=fi;y[:k]+=x[b:b+k]*f*.85
pad=int(.5*sr);z=np.concatenate([y[-pad:],y,y[:pad]]);pk=np.abs(z).max()
r=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-af','loudnorm=print_format=summary','-f','null','-'],input=z.tobytes(),capture_output=True).stderr.decode();I=float([l for l in r.splitlines() if 'Input Integrated' in l][0].split()[2]);z*=10**((-18-I)/20)
O='/home/claude/kiox999.github.io/fuda/bgm-hana.m4a'
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-c:a','aac','-b:a','128k','-movflags','+faststart',O],input=z.astype(np.float32).tobytes(),check=True)
print('1周',round(n/sr,3),'peak',round(float(np.abs(z).max()),2),'loopEnd',round(.5+n/sr,4))
yy=np.concatenate([y,y]);rm=lambda t:round(20*np.log10(np.sqrt((yy[int(t*sr):int((t+h)*sr)]**2).mean())+1e-9),1);L=n/sr;print('つなぎ目前後の音量',[rm(L+i*h) for i in range(-8,9)]);print('段差',float(np.abs(y[0]-y[-1]).max()))
T,o=on(0,1);
w=np.concatenate([y[-int(3*sr):],y[:int(3*sr)]]);m=w.mean(1);T,o=on(0,6);p=[round(T[i]-3,2) for i in range(6,len(o)-6) if o[i]==o[i-6:i+7].max() and o[i]>o.max()*.3];print('打点の間隔（0がつなぎ目）',p)
