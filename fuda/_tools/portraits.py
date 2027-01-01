"""絵札のSVGから参照できるよう、裏柄の縮小版を埋め込む。要 ImageMagick。"""
from pathlib import Path
import base64, subprocess, json
root = Path(__file__).resolve().parents[1]
images = {}
for src in sorted((root / 'cards').glob('back-*.webp')):
    data = subprocess.check_output(['convert', str(src), '-resize', '138x', '-quality', '84', 'webp:-'])
    images[src.stem[5:]] = 'data:image/webp;base64,' + base64.b64encode(data).decode()
(root / 'js/portraits.js').write_text('/* _tools/portraits.py で生成 */\nFD.portraits=' + json.dumps(images,indent=1) + ';\n')
