# くすり帳：添付文書との照合と追加の手順

## 1回の作業でやること
1. `python3 _src/tools/queue.py 12` で照合待ちの上位12剤を出す（ハイリスク → 小児量計算つき → その他の順）。
2. 1剤ずつ照合する。
   - `https://www.kegg.jp/medicus-bin/search_drug?display=med&search_keyword=<商品名>` を WebFetch して、先発品の `japic_med?japic_code=...` のURLを得る。
   - そのURLを WebFetch し「禁忌の全項目・用法用量の全文（成人・小児、適応ごと、関連する注意の数値も）・腎機能障害の記載」を原文の数値のまま出させる。
   - `python3 _src/tools/ed.py show <一般名>` で今のデータを見て、違うところを `ed.py set <一般名> <キー> "<文>"` で直す。
     キー：d（用量、複数は「／／」区切り）、r（腎機能）、p（小児）、pc（小児量計算、複数は「／／」）、x（禁忌）、a（副作用）、i（相互作用）、f（剤形）、m（メモ）。
   - 添付文書にない数値（ガイドラインや慣例）を書くときは「ガイドラインでは」などと出どころを書く。添付文書に小児量がなければそう書く。
   - 終わったら `ed.py set <一般名> v "YYYY-MM-DD | <照合した製品名> | <japic_med のURL>"`。
3. 新しい薬を数剤追加する（`_src/` の番号の大きいファイルに書くか新しいファイルを作る）。追加する薬も同じ手順で照合してから入れ、`v` 行を付ける。既存と重複しないか、`ed.py show` と drugs.json の一般名・商品名で確かめる。
4. `python3 _src/build.py` でビルド（エラーが出たら直す）。重複名がないことを確かめる。
5. `sw.js` のキャッシュ版（`kusuri-vN`）を1つ上げる。
6. リポジトリのルートで `git add -A kusuri && git commit -m "くすり帳: 照合N剤・追加M剤" && git fetch -q --depth=50 origin main && git rebase -q origin/main && git -c push.negotiate=true push -q origin main`。

## 小児量の式を直すとき
- `pc` を直したら `build.py` のあと `python3 _src/tools/lab.py <一般名> <式の名前> 1|0` で「登録資料に同じ数値があるか」の印をつけ、もう一度 `build.py`。
- `_src/pcfix.json` の `fix` は、書式で表せない指定（対象体重・回数・体重別の上限）を足すもの。元の文と合わなくなるとビルドが止まるので、そのときは `fix` の `from`・`to` も直す。
- 最後に `node kusuri/tests/dose-limits.cjs` と `node kusuri/test-interactions.cjs` を通す。
- 完成品の `data/drugs.json` だけを直さない（次のビルドで元に戻る）。必ず `_src` を直す。

## 注意
- 文章は自分の言葉で短く。添付文書の文をそのまま長く写さない。
- 画面の文言は説明くさくしない。
- 照合できなかった（KEGGで見つからない等）薬は飛ばして次へ。
