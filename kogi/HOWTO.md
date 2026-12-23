# きょうの講義：毎日の講義の作り方

カシオレ工房の「きょうの講義」（https://kiox999.github.io/kogi/）に、その日の講義を1本足す手順です。
定期タスクは科ごとに分かれていて、それぞれが自分の科の1本だけを作ります。

- 科と dept の対応：内科 `naika`、救急 `kyukyu`、外科 `geka`、小児科 `shoni`、ほかの科（日替わり）`other`
- 変更してよいのは `kogi/l/`・`kogi/s/`・`kogi/pdf/`・`kogi/data/index.json` だけ。ほかのファイルは触らない。

## 1. 今日のテーマを決める

`kogi/themes.json` を読み、日本時間の今日の日付で決める（`start` からの日数を N とする）。

```python
import json, datetime, zoneinfo
T = json.load(open('kogi/themes.json', encoding='utf-8'))
today = datetime.datetime.now(zoneinfo.ZoneInfo('Asia/Tokyo')).date()
N = (today - datetime.date.fromisoformat(T['start'])).days
dept = 'naika'  # 自分の科
if dept == 'other':
    R = T['other']['rotation']; r = R[N % len(R)]
    dept_name, topic = r['name'], r['topics'][(N // len(R)) % len(r['topics'])]
else:
    d = T['depts'][dept]; dept_name, topic = d['name'], d['list'][N % len(d['list'])]
```

- 切り口は自由に絞ってよい（例：「肺炎」→「肺炎の抗菌薬 3つのパターン」）。
- `kogi/data/index.json` を見て、同じ科で最近と同じ内容にならないようにする。
- 同じ日付・同じ科の講義がもうあれば、何もせずに終える（二重に作らない）。

## 2. 調べる（いちばん大事）

- 数値・推奨・薬用量・感度特異度・LR は、WebSearch と PubMed で最新のガイドラインや論文を確かめてから書く。確かめられない数値は載せない。存在しない文献を作らない。
- 日本の診療に合わせる（国内のガイドライン、国内で使える薬の名前・剤形・用量、日本の制度）。
- 対象は初期研修医と専攻医。初期研修医が明日から使える基本を土台に、専攻医にも読みごたえのある一歩踏み込んだ内容（ガイドラインの根拠、議論のある点、専門医試験で問われる点）を入れる。明日の病棟・外来・当直で使える知識を中心に、少し「へぇ」と思える知識や試験に出そうな点も入れる。
- 誰でも読める公開ページなので、患者さんが自己判断に使って危なくなる書き方（自己中断・自己増量を勧めるなど）はしない。

## 3. 講義ページを書く

`kogi/_template.html` をコピーして `kogi/l/YYYY-MM-DD-<dept>.html` を作り、`{{…}}` をすべて埋める（ほかの科は dept が `other`、科名はその日の科名）。

- 長さ：読んで 5〜10分。section は 4〜7個。各 section に id を付ける。
- 形はテーマに合わせて毎回選んでよい（要点まとめ、症例から考える、フローチャート中心、比較表中心、クイズ形式など）。
- 部品：`.k-lead`（導入）、`.k-point`（要点）、`.k-warn`（注意）、`.k-tbl`（表。`.k-scroll` で包む）、`.k-flow`（フローチャート）、`figure.k-fig`（図）、`details.k-quiz`（クイズ）、`.k-take`（Take home message 3つ）、`.k-src`（出典）。
- 図はインラインの SVG を自分で描く。Web 上の写真・イラスト・書籍の図は使わない。実在の人や子どもの写真は使わない。
- カードや囲みの左側に太い縦線（アクセントの線）は入れない。
- 文はふつうの医学書の文体で。画面の文言（ボタン・見出し）は短く自然に。説明くさい言い回しは避ける。
- 本文は自分の言葉で書く。元の文献の文を写さない。
- 一番下の注意書き（AI が作成）は消さない。

### 読み上げの台本（`<script id="k-say">`）

- 本文を読み上げるのではなく、講師が話すような話し言葉の台本にする（です・ます）。
- 書き出しは必ず「本日の〈科名〉の講義は、〈テーマ〉についてです。」とする（例：「本日の内科の講義は、肝硬変の合併症についてです。」）。ほかの科は、その日の科名を入れる。「おはようございます」「今日は〜です」では始めない。そのあとに症例や場面を続ける。
- 1段落 100〜200字、全体で 8〜16段落。各段落に、対応する section の id を `at` に書く。
- 記号や略語は読める形にする（例：「SpO2」→「サチュレーション」、「mg/kg」→「キログラムあたりミリグラム」、「≧」→「以上」）。表の中身を全部読むのではなく、要点を言葉で言う。
- JSON として正しく読めること（ダブルクオートのエスケープに注意）。

## 4. PDF を作る（講義ページの印刷ではなく、スライドで）

PDF は講義ページをそのまま印刷したものではなく、**横長（16:9）の講義スライド**として別に作る。講義ページは読み物、PDF はスライド、と役割を分ける（カシの希望。ページの印刷版は読みにくい）。

1. `kogi/_slides.html` をコピーして `kogi/s/YYYY-MM-DD-<dept>.html` を作る。見た目は `kogi/slides.css`（1枚 1280×720）。見本：`kogi/s/2026-12-17-kyukyu.html`。
2. 中身は講義ページと同じ内容・同じ出典で、スライド向けに組み直す。
   - 12〜18枚。表紙 →「今日の内容」→ 本文 → 確認クイズ（答えも載せる）→ Take home message → 参考文献。
   - **1枚1メッセージ**。文は短く、本文は大きな文字のまま（`.sm` より小さくしない）。長い説明は講義ページに任せる。
   - 表・フローチャート・大きな数字・自分で描いた SVG の図を多めに。強調は `.r`（赤）。
   - 文字は Noto Sans JP（`slides.css` で指定済み）。カシオレゴシックは使わない。
   - 各スライドの下に小さく出典（`.src`）とページ番号（`.pg`）。
   - カードや囲みの左側に太い縦線は入れない（`slides.css` の部品をそのまま使う）。
3. Playwright（Chromium）で PDF にする。リポジトリのルートを http で配ってから開く（`../slides.css` を読むため）。

```python
from playwright.sync_api import sync_playwright
import http.server, threading, functools
# root を http://127.0.0.1:PORT/ で配る
pg.goto(f'http://127.0.0.1:{PORT}/kogi/s/{name}.html'); pg.wait_for_load_state('networkidle'); pg.wait_for_timeout(800)
# はみ出しチェック：各 .s の中の要素がスライドの外に出ていないこと
pg.emulate_media(media='print')
pg.pdf(path=f'kogi/pdf/{name}.pdf', width='1280px', height='720px', print_background=True, prefer_css_page_size=True)
```

- 全ページを画像にして目で確かめ、はみ出し・重なり・文字化け（□）・SVG の文字が枠からはみ出していないかを直す。
- `kogi/pdf/` の中で、日付が今日から30日より前の PDF は消し、`index.json` の該当する `pdf` を `null` にする（`kogi/s/` の HTML は残してよい）。

## 5. 一覧に足す

`kogi/data/index.json` の `items` の先頭に足す：

```json
{"date":"YYYY-MM-DD","dept":"naika","deptName":"内科","title":"…","summary":"60字前後の要約","mins":8,"url":"l/YYYY-MM-DD-naika.html","pdf":"pdf/YYYY-MM-DD-naika.pdf"}
```

`sitemap.xml` は触らない。

## 6. 公開する

- JSON が正しく読めること、講義ページの `k-say` が JSON として読めることを確かめる。`kogi/s/` のスライドも一緒にコミットする。
- ほかの科の定期タスクも同じリポジトリに書き込むので、push の前に `git fetch` して rebase する。push が拒否されたら、fetch・rebase して最大3回までやり直す。`index.json` が衝突したら、両方の items を残して日付の新しい順に並べ直す。
- コミットメッセージ例「きょうの講義 YYYY-MM-DD 内科」。
