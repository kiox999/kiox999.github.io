"""演出の文字だけを抜いたフォントを作る： python3 _tools/enshutsu.py DelaGothicOne-Regular.ttf
   Dela Gothic One（SIL OFL 1.1、The Dela Gothic Project Authors）。ゲームの進行と画面のファイルに出てくる文字を全部入れる"""
import sys,glob,pathlib,subprocess
R=pathlib.Path(__file__).resolve().parent.parent
t=''.join(open(f,encoding='utf8').read() for f in glob.glob(str(R/'js/g-*.js'))+glob.glob(str(R/'js/draw*.js'))+[str(R/'js/app.js'),str(R/'js/core.js'),str(R/'js/stamps.js'),str(R/'js/solitaire2.js')])
ch=''.join(sorted(set(c for c in t if ord(c)>32)))
subprocess.run(['pyftsubset',sys.argv[1],'--text='+ch,'--flavor=woff2','--layout-features=','--output-file='+str(R/'fonts/dela.woff2')],check=True);print(len(ch),'字',(R/'fonts/dela.woff2').stat().st_size,'バイト')
