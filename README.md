# 心をほぐす・心のヨガ

自然のめぐみ（Meg）の「心のヨガ」の読み物サイト。Astro で作り、Cloudflare Workers で公開する（博物館 kurashi-museum と同じ作り方）。

## しくみ
- `src/content/classes/` … クラスの日（講義）1回 ＝ 1ファイル。ファイル名は日付（`2020-12-01.md`）。題を書く
- `src/content/talks/` … お話1つ ＝ 1ファイル。`class:` にクラスの日付、`part:` に何話目かを書くと、その日のまとめページに自動で並ぶ。`class:` がなければ単独のお話としてトップに並ぶ
- 本文はめぐみの言葉のまま。強調したい一文（塊）は `<p class="kata">…</p>`

## ページ
- `/` … クラスの日ごとの塊と単独のお話（新しい順）
- `/class/<日付>/` … その日のお話の一覧
- `/talk/<id>/` … お話。上の「日付・心のヨガクラス」から、その日の一覧へ

## 書かないこと
- 元パートナーに関することは書かない
- 友だちの名前は頭文字にし、住んでいる地名は出さない

## 公開（Cloudflare Workers）
- ビルドコマンド：`npm run build`
- デプロイコマンド：`npx wrangler deploy`（設定は `wrangler.jsonc`）

## 英単語のイメージ（図解）
- ことば：`src/data/words.json`、図：`public/images/words/<id>.svg`（200×130）
- カードに出すとき：`cards.json`（出番待ちは `cards-queue.json`）のカードに `"words": [{ "id": "on", "here": "このカードの英文ではどうなるか" }]`
- カードの英文になく、例文にだけ出てくる単語は `"from": "ex"` を付ける（図が例文の下に出る）
- 博物館（kurashi-museum）では、English TIP の中に `<div class="iw">` で同じ図と文を書く
