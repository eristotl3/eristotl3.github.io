# eristotl3.github.io

岩田真幸のポートフォリオ。素の HTML / CSS / JavaScript のみで、ビルド工程も依存パッケージもありません。

## 構成

| ファイル | 中身 |
|---|---|
| `index.html` | 本文すべて。文言を直すのはここ |
| `style.css` | 配色・書体・レイアウト・動き。色は先頭の `:root` にまとまっている |
| `main.js` | 現れる動き、日英の切り替え、ハムスター、行数のカウントアップ |
| `theme-video.js` | デモ動画のライト／ダーク切り替えと、見えている間だけの再生 |
| `check-theme-video.cjs` | `theme-video.js` のテスト（`node check-theme-video.cjs`） |
| `assets/` | 画像と動画 |

## 画面の構成

キネティック・タイポグラフィ。文字そのものが画面の主役です。

| 位置 | 中身 |
|---|---|
| 上部固定バー | ハンドル名、ページ内リンク、JP / EN |
| 表題 | 画面いっぱいの氏名、一文、所属 |
| 私について | 本文と、大きな数字で組んだ主な実績 |
| 技術の帯 | 使ってきた技術名が、スクロールに合わせて横へ流れる |
| 制作物 | Aegis・口座ノート・Pengulist。作品名を大きな活字で |
| 実績・資格 | 年表 |
| リンク | 一語ずつ大きな活字で |
| 下部固定バー | ハムスターの床。本文はこの上に乗らない |

書体は3系統です。見出し＝明朝（Shippori Mincho 800）、本文＝OS標準のゴシック、数字と符号＝等幅（JetBrains Mono）。

## 動きの設計

**動くのは「区切りの瞬間」だけで、読んでいる本文は動かしません。**

| 何が | いつ | どう |
|---|---|---|
| 表題の名前 | 読み込み時に一度 | 一字ずつ、行の窓の下から上がる。間隔は後ろほど詰める |
| 一文・所属 | 名前の終わりに重ねて | ふわっと上がる |
| 見出し・作品名 | スクロールに連動 | 窓の下から上がる。作品名は少し横にも流れる |
| 技術の帯 | スクロールに連動 | 横へ流れる。自動では動かない |
| 本文・画面写真・一覧 | 画面に入ったとき一度 | 本文は上がる、写真は上から開く、一覧は順に |
| リンク | 触れたとき | 語が少し進み、矢印が出る |

スクロール連動の動きは CSS の `animation-timeline` だけで組んでいて、スクロール監視の JS はありません。
**非対応のブラウザでは、文字は最初から見えている状態になります**（動かないだけで、隠れはしません）。

OS の「視差効果を減らす」が有効なら、位置の動きはすべて止め、短いフェードだけを残します。

言語を切り替えると、表題の名前がその言語で短く組み直されます。

## CSS や JS を直したら（重要）

`index.html` は `style.css?v=12` `main.js?v=6` の形で読み込んでいます。
**中身を書き換えたら、この数字を必ず上げてください。**

```bash
sed -i '' 's/style.css?v=12/style.css?v=13/' index.html
```

上げ忘れると、ブラウザが古い CSS を使い続けます。HTML だけ新しくて CSS が古い状態になるので、
レイアウトが半分だけ崩れた、原因の分かりにくい壊れ方をします。一度これで詰まりました。

GitHub Pages 自体も HTML を10分ほどキャッシュします。push 直後に古いままなら、少し待つか
`Cmd+Shift+R`（強制再読み込み）で確認してください。

## 日本語と英語

日本語が正本で、英語は各要素の `data-en` 属性に HTML で入っています。**ファイルは分けていません。**
分けると構造を直したときに片方だけ古くなり、どちらが正しいのか分からなくなるためです。

文章を直すときは、要素の中身と `data-en` の両方を直してください。隣り合っているので忘れにくいはずです。

```html
<h2 class="title" id="about-h"><span class="title__in" data-en="About">私について</span></h2>
```

- `data-en` には HTML を書けます（`<br>` や `<b>` が使えます）
- 英語に訳す必要がないもの（GitHub、TOEFL、Rust など）には `data-en` を付けていません
- 表題の名前は、読み上げ用（`.sr-only`）と見た目用（`.line` が2つ）に分かれています。**名前を変えるなら3か所とも直してください**
- 切り替えた言語はブラウザに記憶されます
- **`?lang=en` を付けた URL は、開いた瞬間から英語です。** 英語話者にリンクを渡すときはこちらを使ってください

```
https://eristotl3.github.io/?lang=en
```

狭い画面（600px 未満）ではページ内リンクを隠しています。4項目が収まらず、横スクロールしないと
半分見えない状態になるためです。言語トグルと名前は常に出ます。

## 作品を追加する

`index.html` の `<article class="project">` から `</article>` までを丸ごと複製し、中身を書き換えます。

- 作品名は `<h3 class="project__name"><span class="project__in">名前</span></h3>` の形を保ってください。`span` が動く部分です
- 動画や画面写真の `<figure>` に `data-reveal="clip"` を付けると、上から開く動きになります
- 画像には実寸の `width` と `height` を書いてください（読み込み時のガタつき防止）
- Aegis の画面を撮るときは、監視銘柄と保有数をダミーに差し替えてから撮ること。実際の保有が公開されます

## 画面写真の比率

枠は `index.html` の `style="--ratio: 幅 / 高さ"` で決まります。実寸は次で調べられます。

```bash
sips -g pixelWidth -g pixelHeight assets/*.png
```

口座ノートの3枚は 1080×2424（`object-fit: contain`、ずれても地の色に溶けるだけ）、
Aegis の保有状況は 2874×1556 です。横 2100px 以上あれば高解像度画面でも粗は出ません。

## 色を変える

`style.css` 先頭の `:root` と、その下の `@media (prefers-color-scheme: dark)` の2箇所。
ライトとダークは別々に定義してあるので、両方直す必要があります。
`--bg` を変えたら、`index.html` の `<meta name="theme-color">` も同じ値に揃えてください。

## ハムスター

床の左端に立つマスコットです。**左右には動かず、本文の上にも乗りません。** 画面下端に高さ 44px の
床（`.floor`）を固定し、`body` に同じ分の `padding-bottom` を入れてあります。

- スクロールしている間だけ、その場で走る
- 止まると待機し、ときどき瞬き。4秒で毛づくろい、14秒で就寝
- 押すと跳ねて起きる（ボタンなのでキーボードでも押せる）
- 「視差効果を減らす」が有効なら跳ねずに瞬きだけ

`main.js` のドット絵は文字列の配列（`TORSO` / `FEET`）で、1文字が1ドットです。
`PALETTE` の記号と色が対応しています。走る速さは `STRIDE_MS`。

## 手元で確認する

```bash
python3 -m http.server 8000
```

## Pengulist demo

The Pengulist section includes English and Japanese descriptions and two matching 25-second videos in `assets/pengulist-light.mp4` and `assets/pengulist-dark.mp4`, with PNG posters. `theme-video.js` follows the same `prefers-color-scheme` preference as the stylesheet and updates when it changes. The player preserves playback position, speed, and whether playback was paused. Native controls remain available. Videos autoplay muted when at least 35% visible, pause offscreen or in a hidden tab, respect manual pauses and reduced-motion preferences, and do not automatically restart after completion.

Run `node check-theme-video.cjs` from this directory to verify theme selection and switching. Editable Remotion sources are in `/Volumes/AppDev/pengulist_promo`.

## Aegis demo

The main Aegis preview is an 18-second English demo in matching light and dark themes. Responses are scripted; no model API is called. A single Portfolio screenshot remains in an expandable section. Sources live in `/Volumes/AppDev/aegis_portfolio/aegis-demo`. Both demos share `theme-video.js` for viewport playback and theme selection.
