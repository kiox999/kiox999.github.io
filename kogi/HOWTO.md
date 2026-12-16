# きょうの講義：毎日の講義の作り方

カシオレ工房の「きょうの講義」（https://kiox999.github.io/kogi/）に、その日の講義を1本足す手順です。
定期タスクは科ごとに分かれていて、それぞれが自分の科の1本だけを作ります。

- 科と dept の対応：内科 `naika`、救急 `kyukyu`、外科 `geka`、小児科 `shoni`、ほかの科（日替わり）`other`
- 変更してよいのは `kogi/l/`・`kogi/pdf/`・`kogi/data/index.json` だけ。ほかのファイルは触らない。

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
- 対象は初期研修医（小児科は小児科を目指す研修医〜専攻医）。明日の病棟・外来・当直で使える知識を中心に、少し「へぇ」と思える知識や試験に出そうな点も入れる。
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
- 1段落 100〜200字、全体で 8〜16段落。各段落に、対応する section の id を `at` に書く。
- 記号や略語は読める形にする（例：「SpO2」→「サチュレーション」、「mg/kg」→「キログラムあたりミリグラム」、「≧」→「以上」）。表の中身を全部読むのではなく、要点を言葉で言う。
- JSON として正しく読めること（ダブルクオートのエスケープに注意）。

## 4. PDF を作る

Playwright（Chromium）で講義ページを A4 で印刷する。印刷用の見た目は `kogi.css` に入っている。

```python
from playwright.sync_api import sync_playwright
import http.server, threading, functools
# リポジトリのルートを http で配ってから開く（../kogi.css を読むため）
```

- `page.pdf(path='kogi/pdf/YYYY-MM-DD-<dept>.pdf', format='A4', print_background=True)`
- Web フォントが読めない環境でも、日本語が豆腐（□）にならないこと。全ページを画像にして目で確かめ、はみ出し・重なり・文字化けがあれば直す。
- `kogi/pdf/` の中で、日付が今日から30日より前の PDF は消し、`index.json` の該当する `pdf` を `null` にする。

## 5. 一覧に足す

`kogi/data/index.json` の `items` の先頭に足す：

```json
{"date":"YYYY-MM-DD","dept":"naika","deptName":"内科","title":"…","summary":"60字前後の要約","mins":8,"url":"l/YYYY-MM-DD-naika.html","pdf":"pdf/YYYY-MM-DD-naika.pdf"}
```

`sitemap.xml` は触らない。

## 6. 公開する

- JSON が正しく読めること、講義ページの `k-say` が JSON として読めることを確かめる。
- ほかの科の定期タスクも同じリポジトリに書き込むので、push の前に `git fetch` して rebase する。push が拒否されたら、fetch・rebase して最大3回までやり直す。`index.json` が衝突したら、両方の items を残して日付の新しい順に並べ直す。
- コミットメッセージ例「きょうの講義 YYYY-MM-DD 内科」。
