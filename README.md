# カシオレ工房の見直し（台帳）

工房に載せた内容を、少しずつ順番に一次資料と照らして直していくための道具と記録。サイトには出ないブランチ `check` に置く（main に混ぜない）。

- `fc.mjs` 今日見るものを選ぶ・中身を出す・置きかえる・記録する
- `label.py` 電子添文を章ごとに出す（KEGG掲載。curl で読むので確認画面は出ない）
- `ledger.json` 何を・いつ・どの資料で確かめたか　`log/` 直したこと・保留の記録　`watch.json` 指針と制度の版

## 置き場所
`/home/claude/` に `kiox999.github.io`・`senmoni`・`iryou-kiki-dojo-`（どれも main）と、この `check` ブランチを `check` という名前で並べる。
`git clone --depth 1 -b check https://github.com/kiox999/kiox999.github.io /home/claude/check`

## 単位と順番
同じ薬・同じ疾患は、全アプリぶん（くすり帳／専門医の薬剤事典・事典・問題・一問一答／国試の事典・問題）を1つにまとめて見る。食い違いもここで見つける。
S 薬の量・機器の操作（120日ごと）／A 用量・指針・制度を含む疾患、Night Calls（180日）／B そのほかの疾患、英語の会話（365日）／C 英単語・漢方など（730日）／N 新しいニュース。
中身が変わったものは自動で見直しに戻る。講義と症例は毎日の別のタスクが見ているので、180日たったものだけ出る。

## 命令
```
node fc.mjs next                     今日のぶん（--x 0.5 で半分）
node fc.mjs show 'drug:アドレナリン'   中身（複数可）
node fc.mjs find '正規表現'            全アプリから探す（直したら必ず、同じ誤りがほかにないか探す）
node fc.mjs rep patch.json           [{"file":"s:data/naika.js","old":"…","new":"…","n":1}] 完全一致で置きかえ。k=工房 s=専門医 d=道場
node fc.mjs done <id> ok|fix|hold --src '資料名 URL' --note '何をどう直したか'
node fc.mjs flag '正規表現' '理由' --go 1   指針改訂などで、関係するものを優先に回す（--go なしは件数だけ）
node fc.mjs stat                     進み具合
python3 label.py <商品名>             候補のコード　python3 label.py <コード> '^(2|6|7|9|10)$'  章を選んで出す
```

## 直す場所と、直したあとに必ずやること
| 中身 | 直す場所 | あとで |
|---|---|---|
| くすり帳の薬 | `kusuri/_src/*.txt` を `ed.py` で（`data/drugs.json` は直さない） | `kusuri/_src/VERIFY.md` のとおり build・lab.py・sw.js の版・`node kusuri/tests/dose-limits.cjs`・`node kusuri/test-interactions.cjs`。`v` 行の日付も更新 |
| 感染症・抗菌スペクトル・持参薬・配合剤・漢方 | `kusuri/data/*.json` | `python3 kusuri/_src/build.py`（オフライン版）・sw.js の版・同じ2つのテスト |
| 適応・妊娠授乳・腎機能の表 | `kusuri/_src/indic.json`・`preg.json`・`renal.json` | くすり帳の薬と同じ |
| 専門医 | `senmoni/data/*.js` を `rep` で | `python3 tools/check_data.py`（誤り0件）→ `python3 tools/stamp.py`。制度・指針の問題は確かめた月を `chk` に |
| 国試 | `kokushi/data/kokushi.js` と、元の `kokushi/_src/content/<回>/*.jsonl`（事典は `encyc*.json`）の両方。薬剤は `data/ref.js` と `_src/drug/*.txt` | `python3 -I kokushi/_src/tools/stamp.py` |
| 道場 | `iryou-kiki-dojo-/js`・`apps` | `sw.js` の `V` の末尾の番号を上げる。画面を開いてエラーがないこと |
| Night Calls・医療英語 | `fnah/index.html`・`eigo/*.js` | それぞれの `sw.js` の版を上げる。画面を開いてエラーがないこと |
| ニュース | `news/data/*.json` | JSONが読めること |
| 講義・症例 | `kogi/HOWTO.md`・`kogi/shorei/HOWTO.md` のとおり | ページ・台本・スライド・PDFをそろえる |
