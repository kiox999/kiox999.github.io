# 国試過去問 演習 — 作り方メモ

アプリ本体（`kokushi/index.html`）は、専門医試験 演習（`kiox999/senmoni`）のエンジンを `tools/patch_engine.py` で書き換えたものです。
問題・正答・別冊画像は厚生労働省の公開PDFから取り出し、解説と一問一答は `content/<回>/*.jsonl` に書いています。

## 回を足す（例：第119回）
1. 厚労省の「第119回医師国家試験問題および正答について」から13個のPDFを落とし、
   `a_01.pdf`（A問題）`a_02.pdf`（A別冊）… `f_02.pdf`、`seitou.pdf`（正答）の名前で1つのフォルダに置く
2. 取り出す：`python3 -I _src/tools/extract.py 119 <PDFのフォルダ> <作業用フォルダ>/119`
   （`pip install pymupdf pillow` が必要。表を含む問題は原本の画像、別冊は問題番号ごとの画像になる）
3. 解説を書く：`content/119/*.jsonl` に1問1行
   `{"id":"A1","c":"分野","d":"easy|medium|hard","p":"暗記ポイント","x":"解説","n":{"a":"…",…,"e":"…"},"qa":[{"t":"ox","q":"…","e":"…","a":true}]}`
   （計算問題は `n` を空にして `qa` なし。2択は `{"t":"ab","q":"…","A":"…","B":"…","a":"A","e":"…"}`）
4. データを作る：`python3 -I _src/tools/build_data.py 119 <作業用フォルダ>/119 _src/content/119 .`
5. `_src/tools/patch_engine.py` の `SUBJECTS` に第119回を足し、`sw.js` の `LAZY` に `data/k119.js` を足す
6. エンジンを作り直す：`python3 -I _src/tools/patch_engine.py <senmoniのindex.html> index.html`
7. 版番号：`python3 -I _src/tools/stamp.py`

## 分野
総論・循環器・呼吸器・消化管・肝・胆・膵・腎・泌尿器・内分泌・代謝・血液・免疫・アレルギー・膠原病・感染症・神経・精神・小児・産科・婦人科・乳腺・救急・中毒・外科・麻酔・整形外科・皮膚科・眼科・耳鼻咽喉科・放射線・公衆衛生
