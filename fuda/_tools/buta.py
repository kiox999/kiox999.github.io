"""ぶたの鳴き声を切り出す： python3 _tools/buta.py ESC-50のwavのフォルダー
   もとの録音はどれも CC0（freesound）：257858 tompallant（ロンドンの Hackney City Farm）、147240 MatiasEzcurra（アルゼンチン）"""
import sys,subprocess,pathlib
import numpy as np
R=pathlib.Path(__file__).resolve().parent.parent;D=sys.argv[1];SR=32000
L=[('3-257858-A-2',[(.19,1.03)]),('3-257858-A-2',[(2.74,3.08),(3.44,3.78)]),('4-147240-A-2',[(.46,.68),(.96,1.45)])]
for i,(f,P) in enumerate(L):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{D}/{f}.wav','-ac','1','-ar',str(SR),'-af','highpass=f=90,lowpass=f=6500','-f','f32le','-'],capture_output=True).stdout,'f4');o=[]
    for a,b in P:
        y=x[int(a*SR):int(b*SR)].copy();n=len(y);t=np.arange(n)/SR;y*=np.minimum(1,t/.012)*np.minimum(1,(n/SR-t)/.07);y*=.5/abs(y).max();o+=[y,np.zeros(int(.1*SR),'f4')]
    y=np.concatenate(o).astype('<f4');subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','aac','-b:a','96k',str(R/f'se/buta{i+1}.m4a')],input=y.tobytes(),check=True);print(i+1,round(len(y)/SR,2),'秒 rms',round(float(np.sqrt((y**2).mean())),3))
