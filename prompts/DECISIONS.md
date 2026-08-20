# 決定事項

実装時に覆さない。未決は残っていない。

## プロダクト

HTML と CSS のセットを収録した辞書。
収録はリポジトリの `catalog/`。`/admin` も CMS も投稿画面も無い。
人間の Web も AI の MCP も GET して使うだけ。
収録から外すときはファイルを消してデプロイする。

収録ファイルはセマンティックHTML + 生CSSのみ。JS禁止。
機械検証（script、イベント属性、javascript:、外部 CSS URL）に落ちるセットはテスト失敗で載せない。
セマンティックな書き方（details を使う等）は人間が守る。自動では落とさない。

## 分類

1件が持つもの:

- `genres`: 閉じた enum（chic, simple, brutalist, editorial, soft, dense）
- `design_type`: キー1つ。`component` | `layout` | `flex` | `grid` | `animation` | `background` | `icon` | `token`
- `category`: 文字列（旧MASTERのカテゴリ）
- `tags`: 文字列配列
- `favorite`: 収録メタのおすすめフラグ。git で付ける。利用者ごとの保存はしない

## ID と永続化

- `id` はディレクトリ名の slug（例: `ghost-button`）。`meta.json` に id を書かない
- `created_at` / `updated_at` は RFC 3339 の date-time を `meta.json` に手で書く（例: `2026-08-21T00:00:00Z`）。日付だけ（`2026-08-21`）は不可。実行時に now() しない
- 正本はリポジトリ内 HTML/CSS セット。D1 は使わない
- 機械検証に落ちるセットはテスト失敗。HTTP で拒否する保存 API は無い

## API

- Application: `searchDesigns`, `getDesign` のみ
- MCP: `search_designs`（要約）と `get_design`（`HTML_example` / `CSS_example`）
- HTTP GET: `/api/designs`, `/api/designs/{id}`, `/openapi.json`。同じ Application を薄く晒す
- UI は TanStack server functions から Application を呼ぶ。REST を UI の主経路にしない
- 認証なし

## UI

- 日本語と英語。器の文言だけ切替える。パスは `/{lang}/...`（`lang` は `ja` または `en`）。検索 query に `lang` を混ぜない
- スキーマのキーと id / `design_type` の値は英語。catalog の name/description は単一言語のまま
- Preview: sandboxed iframe + srcdoc + CSP
- コピーは収録原文
- 器はセマンティックHTML + 最小の生CSS
- 初期収録はネイティブHTMLの少数（details, dialog, button, 最小grid）

## テスト

Vitest でスキーマ・Domain・Repository・HTTP/MCP契約、および route の Response / HTML 文字列断言。
Testing Library と Playwright は使わない。
catalog の実ファイルを Worker 互換の読み方（`import.meta.glob` 等）で1件以上 `getDesign` できるテストを必須とする。Node `fs` で代替しない。
