# スキーマ正本

実装はここを緩めて都合に合わせない。型は JSON、API は OpenAPI。

| ファイル | 対象 |
|---|---|
| `design.schema.json` | 実行時1件（HTTP詳細の形） |
| `catalog-entry.schema.json` | `catalog/<kind>/<name>/<id>/meta.json`。id と design_type は書かない |
| `color-entry.schema.json` | `catalog/<kind>/<name>/<id>/<color>/example.json` |
| `search-query.schema.json` | 検索条件。HTTP と MCP で共有。`lang` は含めない |
| `mcp-design.schema.json` | MCP 詳細。`HTML_example` / `CSS_example` |
| `mcp-design-summary.schema.json` | 一覧・検索。コードなし |
| `error.schema.json` | 公開 HTTP エラー |
| `openapi.yaml` | HTTP API |
| `webmcp.openapi.yaml` | `/mcp` と WebMCP の Tool |

## 収録から Design への合成

```text
id         = 葉ディレクトリ名（meta.json に id を置いたらスキーマ違反）
html       = example.html
css        = 各 <color>/example.css（無ければ tokens/palette/palette-tokens/<color>） + example.css（構造）
colors     = 各 <color>/example.json（id はフォルダ名。is_default はちょうど1つ）
design_type = パス catalog/<kind>/<name>/<id>/（meta.json に置いたらスキーマ違反）
その他     = meta.json（created_at / updated_at を含む）
```

色彩ファイルは部品の色だけ。ページ／ステージ背景は置かない。

`created_at` / `updated_at` は RFC 3339 date-time（例: `2026-08-21T00:00:00Z`）を meta に手で書く。日付だけは不可。`new Date()` で埋めない。
不正な HTML/CSS のセットは HTTP 400 にしない。テストを落とす。マージしない。

## 写像

```text
Design.html   →  McpDesign.HTML_example
Design.css    →  McpDesign.CSS_example
Design.colors →  McpDesign.colors
```

写像関数は1つ。HTTP と MCP で別実装しない。

## WebMCP

`webmcp.openapi.yaml` の paths `/mcp/tools/*` は HTTP として公開しない。
MCP の `tools/call` 名と入出力を OpenAPI で固定するための記述。

Cloudflare Dashboard で Site MCP Server Pack を付け、`data-mcp-url=/mcp` にする。
アプリコードから `document.modelContext.registerTool` しない。
