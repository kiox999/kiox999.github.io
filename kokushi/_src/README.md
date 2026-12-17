# 国試過去問 演習 — 作り方メモ

アプリ本体（`kokushi/index.html`）は、専門医への演習（`kiox999/senmoni`）のエンジンを `tools/patch_engine.py` で書き換えたものです。
問題・正答・別冊画像は厚生労働省の公開PDFから取り出し、解説と一問一答は `content/<回>/*.jsonl` に書いています。

## 回を足す（例：第119回）
回は1つの問題集（`data/kokushi.js`）にまとめ、アプリの絞り込みで回を選ぶ。
1. 厚労省の「第119回医師国家試験問題および正答について」から13個のPDFを落とし、
   `a_01.pdf`（A問題）`a_02.pdf`（A別冊）… `f_02.pdf`、`seitou.pdf`（正答）の名前で1つのフォルダに置く
2. 取り出す：`python3 -I _src/tools/extract.py 119 <PDFのフォルダ> <作業用フォルダ>/119`
   （`pip install pymupdf pillow` が必要。表を含む問題は原本の画像、別冊は問題番号ごとの画像になる。
   正答が複数認められた問題は `alt` に入り、アプリはどちらも正解にする）
3. 解説を書く（下書きは `_src/tools/compact.py` の簡易書式でもよい）：`content/119/*.jsonl` に1問1行
   `{"id":"A1","c":"分野","d":"easy|medium|hard","p":"暗記ポイント","x":"解説","n":{"a":"…",…,"e":"…"},"qa":[…]}`
   一問一答は○×（`{"t":"ox","q":"…","e":"…","a":true}`）と2択（`{"t":"ab","q":"…","A":"…","B":"…","a":"A","e":"…"}`）。
   計算問題は `n` を空にして `qa` なし。
4. データを作る：`python3 -I _src/tools/build_data.py <作業用フォルダ> _src/content . 120 119 118`
   続けて `node _src/tools/kakopre.js .`（事典の太字＝過去問に出た語句を前もって計算して data/kokushi.js に入れる）
   （問題IDは第120回が101〜675、ほかの回は回×1000＋番号。一問一答のIDは問題ID×10＋番号）
5. `_src/tools/patch_engine.py` の `SUBJECTS` の説明文（kicker・desc・total）を直す
6. エンジンを作り直す：`python3 -I _src/tools/patch_engine.py <senmoniのindex.html> index.html`
7. 版番号：`python3 -I _src/tools/stamp.py`

## 分野（QB準拠の記号）
A消化管 B肝・胆・膵 C循環器 D代謝・内分泌 E腎 F免疫・膠原病 G血液 H感染症 I呼吸器 J神経 K中毒 L救急 M麻酔科 N医学総論
O小児科 P婦人科・乳腺外科 Q産科 R眼科 S耳鼻咽喉科 T整形外科 U精神科 V皮膚科 W泌尿器科 X放射線科 公公衆衛生
