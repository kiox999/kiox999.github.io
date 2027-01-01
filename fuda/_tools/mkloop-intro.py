"""前奏つきのくり返し：頭から流して B まで来たら A へ戻る。A と B は拍がそろい、前後の響きが似ている所。
   つなぎ目の直前だけ、B の手前を A の手前の音へなめらかに入れ替えて焼きこむ"""
import subprocess,numpy as np
U='/mnt/user-data/uploads/';D='/home/claude/kiox999.github.io/fuda/';sr=44100
def load(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',U+f,'-ac','2','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).copy()
H=64
def onset(m):
    w=np.hanning(512);n=(len(m)-512)//H;o=np.zeros(n);p=None
    for s in range(0,n,4000):
        e=min(n,s+4000);S=np.log1p(30*np.abs(np.fft.rfft(np.stack([m[i*H:i*H+512] for i in range(s,e)])*w,axis=1)))
        P=np.vstack([p if p is not None else S[:1],S]);o[s:e]=np.maximum(0,np.diff(P,axis=0)).sum(1);p=S[-1:]
    return o
T=lambda i:(i*H+256)/sr
def make(f,out,cands,bpm,xf):
    x=load(f);m=x.mean(1);o=onset(m);beat=60/bpm;best=[]
    print('\n',out);end=[(round(T(i),2),int(o[i])) for i in range(8,len(o)-8) if T(i)>len(m)/sr-5 and o[i]==o[i-8:i+9].max() and o[i]>np.percentile(o,97)];print('  終わりの打点',end[-14:])
    for A0,L0 in cands:
        # ずれを細かく合わせる：A まわり±2.5秒の立ち上がりを、L0±60ms で重ねる
        a0=int((A0-2.5)*sr/H);a1=int((A0+2.5)*sr/H);a0=max(0,a0);k0=int(L0*sr/H);r=int(.06*sr/H);nr=lambda v:(v-v.mean())/(v.std()+1e-9)
        sm=np.convolve(o,np.hanning(15)/7,'same');c=[]
        for d in range(-r,r+1):
            b0=a0+k0+d;b1=min(len(sm),a1+k0+d);c.append(float((nr(sm[a0:a0+b1-b0])*nr(sm[b0:b1])).mean()))
        d=int(np.argmax(c))-r;L=k0+d
        # 両方で強く鳴る所を、つなぎ目にする
        R=[(min(o[max(0,i-3):i+4].max(),o[max(0,i+L-3):min(len(o),i+L+4)].max()),i) for i in range(max(4,int((A0-1.3)*sr/H)),int((A0+1.3)*sr/H)) if i+L+8<len(o) and o[i]==o[i-3:i+4].max()]
        s,i=max(R);best.append((c[d+r],s,T(i),L*H/sr));print('  候補 A%.2f 長さ%.3f 拍数%.2f 立ち上がりの重なり%.2f 一打%.0f'%(T(i),L*H/sr,L*H/sr/beat,c[d+r],s))
    return x,best
def bake(x,out,A,L,xf):
    pre=.022;a=int((A-pre)*sr);b=a+int(round(L*sr));k=min(int(xf*sr),a);u=np.linspace(0,1,k)[:,None];y=x[:b].copy();y[b-k:b]=x[b-k:b]*np.cos(u*np.pi/2)+x[a-k:a]*np.sin(u*np.pi/2)
    pad=int(.4*sr);z=np.concatenate([y,y[a:a+pad]]);r=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-af','loudnorm=print_format=summary','-f','null','-'],input=z.tobytes(),capture_output=True).stderr.decode();I=float([l for l in r.splitlines() if 'Input Integrated' in l][0].split()[2]);z*=10**((-18-I)/20)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-c:a','aac','-b:a','128k','-movflags','+faststart',D+out+'.m4a'],input=z.astype(np.float32).tobytes(),check=True)
    rm=lambda i:round(float(20*np.log10(np.sqrt((y[i:i+int(.3*sr)]**2).mean())+1e-9)),1)
    print('  →',out,'loopStart',round(a/sr,4),'loopEnd',round(b/sr,4),'peak',round(float(np.abs(z).max()),2),'つなぎ目 前',[rm(b-int(.3*sr)*j) for j in(3,2,1)],'後',[rm(a+int(.3*sr)*j) for j in(0,1,2)],'段差',round(float(np.abs(y[b-1]-y[a]).max()),4))
if __name__=='__main__':
    for f,o,A,L in[('a7d06da9-Matsuri_Night_Market.mp3','bgm-yoko',16.21,34.927),('c8140144-Late-Table_Blues.mp3','bgm-bet',5.58,47.999),('321ab547-Nimble_Pursuit.mp3','bgm-speed',14.46,32.054),('95485c21-Matsuri_no_Owari.mp3','bgm-kekka',15.788,37.915),('598edc51-Sly_Compact_Motif.mp3','bgm-trump',14.51,86.078),('8cbacc28-Nocturnal_Card_Loop.mp3','bgm-yoru',18.41,33.136),('ce934ff5-Tiptoe_Through_the_Night.mp3','bgm-shinobi',4.08,44.858),('ade96cc4-Stone_and_Hearth_Loop.mp3','bgm-bouken',5.13,149.956),('80bf1bb8-Hanafuda_Evening.mp3','bgm-hana2',4.09,52.760)]:bake(load(f),o,A,L,.2)
