"""くすり帳のオフライン版（1つのHTMLファイル）を作る。通信なしで開ける。"""
import json, re, pathlib
K = pathlib.Path(__file__).resolve().parents[2]
html = (K / 'index.html').read_text(encoding='utf-8')
css = (K / 'app.css').read_text(encoding='utf-8')
js = (K / 'app.js').read_text(encoding='utf-8')
data = {f.name: json.loads(f.read_text(encoding='utf-8')) for f in (K / 'data').glob('*.json')}
shim = ('<script>window.__OFF=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';'
        'var __f=window.fetch;window.fetch=function(u){var m=String(u).match(/data\\/([\\w.-]+\\.json)/);'
        'if(m&&window.__OFF[m[1]]){var d=window.__OFF[m[1]];return Promise.resolve({ok:true,json:function(){return Promise.resolve(d);}});}'
        'return __f?__f.apply(this,arguments):Promise.reject(new Error("offline"));};</script>')
js = js.replace("if ('serviceWorker' in navigator)", "if (false && 'serviceWorker' in navigator)")
js = js.replace("function netMark() {", "function netMark() { return;")
js = js.replace("function offState() {", "function offState() { var o0 = $('offst'); if (o0) o0.innerHTML = '<span class=\"ok\">✓ 通信なしで使えます</span>'; return;")
import datetime
VER = datetime.date.today().strftime('%Y-%m-%d')
html = re.sub(r'<link rel="(?:preconnect|manifest|canonical|apple-touch-icon|icon)"[^>]*>\n?', '', html)
html = re.sub(r'<link href="https://fonts[^>]*>\n?', '', html)
html = html.replace('<link rel="stylesheet" href="/common/kashiore-gothic.css">\n', '')
html = html.replace('<link rel="stylesheet" href="app.css">', '<style>' + css + '</style>')
html = html.replace('<script src="/common/koubou.js"></script>\n', '')
html = html.replace('<script src="app.js"></script>', shim + '<script>' + js.replace('</script', '<\\/script') + '</script>')
html = html.replace('<a class="kback" href="/" aria-label="カシオレ工房へ戻る">工房へ</a>', '<span class="kback">オフライン版 ' + VER[5:].replace('-', '/') + '</span>')
html = html.replace('<title>', '<title>（オフライン版）')
out = K / 'offline'
out.mkdir(exist_ok=True)
(out / 'kusuri-offline.html').write_text(html, encoding='utf-8')
print('offline', round(len(html.encode()) / 1024), 'KB')
