import subprocess,numpy as np
U='/mnt/user-data/uploads/';D='/home/claude/kiox999.github.io/fuda/';sr=44100
def phase(m,t0,t1,beat):
    a=int(t0*sr);b=int(t1*sr);y=m[a:b];h=128;w=np.hanning(1024);n=(len(y)-1024)//h
    S=np.log1p(20*np.abs(np.array([np.fft.rfft(y[i*h:i*h+1024]*w) for i in range(n)])));o=np.maximum(0,np.diff(S,axis=0)).sum(1);o=np.maximum(o-o.mean(),0);t=t0+(np.arange(len(o))*h+512)/sr
    z=(o*np.exp(-2j*np.pi*t/beat)).sum()/o.sum();return (-np.angle(z)/(2*np.pi)*beat)%beat,abs(z)
for f,out,bpm,N,sub in [('6d2376d0-Mahjong_Match_BGM.mp3','bgm-hana',152.75,96,1),('8cbacc28-Nocturnal_Card_Loop.mp3','bgm-trump',115.8,136,1.5),('970a9120-Late_Night_Solitaire.mp3','bgm-sol',169.9,216,1)]:
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',U+f,'-ac','2','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).copy();L=len(x)/sr;m=x.mean(1)
    beat=60/bpm;g=beat/sub;p0,c0=phase(m,0,12,g);p1,c1=phase(m,L-14,L-1.5,g);T=N*beat;d=(p1-p0)%g if out!='bgm-sol' else 0;  # この曲は終わりがゆっくりになるので合わせない
    d=d-g if d>g/2 else d
    T2=T+d+(0 if True else 0);k=round((T2-T)/g);T2-=k*g
    print(out,'長さ',round(L,2),'頭の拍',round(p0,3),round(c0,2),'終わりの拍',round(p1,3),round(c1,2),'1周',round(T,3),'→',round(T2,3))
    n=int(round(T2*sr));y=np.zeros((n,2),np.float32);y[:min(n,len(x))]=x[:n];y[:220]*=np.linspace(0,1,220)[:,None];tail=x[n:]
    if len(tail):fo=np.minimum(1,np.linspace(4,0,len(tail)))[:,None];y[:len(tail)]+=tail*fo
    pad=int(.5*sr);z=np.concatenate([y[-pad:],y,y[:pad]])
    r=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-af','loudnorm=print_format=summary','-f','null','-'],input=z.tobytes(),capture_output=True).stderr.decode();I=float([l for l in r.splitlines() if 'Input Integrated' in l][0].split()[2]);G=10**((-18-I)/20);z=z*G;print('  音量',I,'→ -18 peak',np.abs(z).max().round(2))
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-c:a','aac','-b:a','128k','-movflags','+faststart','-metadata','title='+out,D+out+'.m4a'],input=z.astype(np.float32).tobytes(),check=True)
    # つなぎ目：2周目に入る前後の波形の段差と音量
    print('  つなぎ目の段差',float(np.abs(y[0]-y[-1]).max()).__round__(4),' loopEnd',round(.5+n/sr,4))
