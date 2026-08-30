# 決定事項

実装時に覆さない。未決は残っていない。

## プロダクト

HTML と CSS のセットを収録した辞書。
収録はリポジトリの `catalog/`。管理画面は `/admin`。保存は `npm run dev` 中に `catalog/` へファイル書き込みする。公開 Worker に書き込み API は無い。
人間の Web も AI の MCP も GET して使う。収録から外すときはファイルを消してデプロイする。

収録ファイルはセマンティックHTML + 生CSSのみ。JS禁止。
機械検証（script、イベント属性、javascript:、外部 CSS URL）に落ちるセットはテスト失敗で載せない。
セマンティックな書き方（details を使う等）は人間が守る。自動では落とさない。

## 分類

1件が持つもの:

- `genres`: 閉じた enum（chic, simple, brutalist, editorial, soft, dense）
- `design_type`: キー1つ。`component` | `layout` | `flex` | `grid` | `animation` | `background` | `icon` | `token`。値はその種類での名前。ディスクは `catalog/<kind>/<name>/<id>/` から合成し、`meta.json` には書かない
- `component` の値は画面部品名（button, toggle, input, dialog, modal, popover, card 等）。トップではこの名前でさらに段階分けする
- `category`: 文字列（旧MASTERのカテゴリ）
- `tags`: 文字列配列
- `favorite`: 収録メタのおすすめフラグ。git で付ける。利用者ごとの保存はしない

## ID と永続化

- `id` は葉ディレクトリの slug（例: `ghost-button`）。`meta.json` に id を書かない
- `design_type` はパス `catalog/<kind>/<name>/<id>/` から合成する。`meta.json` に書かない。例: `catalog/components/button/ghost-button` → `{ "component": "button" }`
- `created_at` / `updated_at` は RFC 3339 の date-time を `meta.json` に手で書く（例: `2026-08-21T00:00:00Z`）。日付だけ（`2026-08-21`）は不可。実行時に now() しない
- 正本はリポジトリ内 HTML/CSS セット。D1 は使わない
- 機械検証に落ちるセットはテスト失敗。公開 HTTP の保存 API は無い。`/admin` の保存はローカル Vite だけが `catalog/` に書く
- `/admin` は収録パス（kind / name / slug）、`meta.json`、色彩ごとの色名・HTML・CSS・プレビュー。公開 UI の `/{lang}/new` は作らない

## API

- Application: `searchDesigns`, `getDesign` のみ
- MCP: `search_designs`（要約）と `get_design`（`HTML_example` / `CSS_example`）
- HTTP GET: `/api/designs`, `/api/designs/{id}`, `/openapi.json`。同じ Application を薄く晒す
- UI は TanStack server functions から Application を呼ぶ。REST を UI の主経路にしない
- 認証なし

## UI

- 日本語と英語。器の文言と catalog の name / description を切替える。パスは `/{lang}/...`（`lang` は `ja` または `en`）。検索 query に `lang` を混ぜない
- スキーマのキーと id / `design_type` の値は英語。catalog の name / description は `{ ja, en }`
- Preview: sandboxed iframe + srcdoc + CSP。一覧カードも収録 HTML/CSS のライブプレビューを出す
- `/admin` 収録 CMS。`/admin/new` と `/admin/{id}`
- トップ `/{lang}` は検索 + 全 `design_type` へのジャンプ + 種別ごとのプレビュー一覧。絞り込みは同じパスの query。詳細は `/{lang}/{id}` で右半分のパネル。左半分はグレーアウトし、そこをクリックするとパネルが右へ引っ込む。パスに `designs` を置かない
- おすすめ（`favorite`）と分類メタ（genres / tags / category / design_type）はカードと詳細に出さない。検索の絞り込みには使ってよい
- HTMLコピーは収録原文。Tailwindコピーは詳細で変換した貼り付け用文字列（単純宣言はclass、リスクのある規則はstyle）。詳細プレビューとCSSコピーは色彩フォルダをラジオで選ぶ。色彩の表示名とデフォルトは `<color>/example.json`。一覧カードは `is_default` の1件だけプレビュー。ページ背景は置かない
- 器はセマンティックHTML + 生CSS。見た目は `CSS_REFERENCES.md` の思想（トークン、Every Layout、カード＋ライブプレビュー）を使う。収録CSSのコピーはしない
- 収録の各セットは1つ以上の色彩フォルダを持つ。`<color>/example.json` が `is_default` と `color_name` を持つ。デフォルトはちょうど1つ。`<color>/example.css` が無ければ `tokens/palette/palette-tokens` の同名色を使う。器自体のテーマ切替はしない。色彩は部品の色だけで、背景ステージは作らない
- 収録は `CSS_REFERENCES.md` の系統をオリジナルで置く。外部サイトのコピーはしない。全 `design_type` を揃える

## テスト

Vitest でスキーマ・Domain・Repository・HTTP/MCP契約、および route の Response / HTML 文字列断言。
Testing Library と Playwright は使わない。
catalog の実ファイルを Worker 互換の読み方（`import.meta.glob` 等）で1件以上 `getDesign` できるテストを必須とする。Node `fs` で代替しない。
