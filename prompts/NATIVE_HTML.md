# 保存デザインの制約 — セマンティックHTMLと生CSS

このアプリに置くデザインは、完成した UI であり、かつ **HTML + 生CSS のみ** で動くこと。
JavaScript で動きを足したものは収録しない。Web標準を使い切る。

参考サイトは `prompts/CSS_REFERENCES.md`。着想元にしてよい。コピーは禁止。

## 機械検証（契約テストで拒否）

収録ロード時に次があればそのセットを載せない。テストが落ちる。HTTP の保存 API は無い。

- `<script>`
- インラインイベント属性（`onclick` 等）
- `javascript:` URL
- `<iframe>` `<object>` `<embed>` `<meta http-equiv>`
- CSS の `@import` にネットワーク URL があるもの（`http:`, `https:`, `//`）
- CSS の `url(...)` がネットワーク参照になるもの。次を拒否する: `http:`, `https:`, `//` で始まる値
- `url("#id")` と `url("data:...")` は許可

## 方針（人間が収録時に守る。自動では落とさない）

- 意味のある要素を使う。見た目のためだけの `<div>` / `<span>` の入れ子を避ける
- インタラクションは標準機能で完結させる
- プリプロセッサ、CSS-in-JS、ユーティリティクラスフレームワークを置かない
- 未完成や JS 前提の断片を置かない
- アコーディオンは `<details>`。自前の div 開閉にしない

## 標準機能の優先表

使えるならこれを使う。自前実装しない。

| やりたいこと | 使うもの |
|---|---|
| アコーディオン | `<details>` / `<summary>` |
| 排他アコーディオン | `<details name="...">` |
| モーダル | `<dialog>` + `::backdrop` |
| ポップオーバー | `popover` / `popovertarget` |
| 開閉ボタン | `<button type="button">` |
| フォーム | `<form>` `<label>` `<fieldset>` `<legend>` |
| タブに近い切替 | ラジオ + CSS、または `<details>` |
| ツールチップ | `title` ではなく CSS、または popover |
| レイアウト | Flex / Grid / `subgrid` / container queries |
| テーマ | `light-dark()` / `color-scheme` / `color-mix()` |
| アイコン | インラインSVG。アイコンフォントに依存しない |

## アプリUIにも同じ思想を適用する

図鑑アプリ自身もセマンティックHTML + 生CSS。
コード提示は `<details>`。文言は ja/en テーブルから出す（HTML/CSS という語は言語をまたいで同じでよい）。

プレビューはサンドボックス iframe。アプリ本体へ HTML 文字列を注入しない。
