# 05 — MCP と WebMCP

`/mcp` を同一 Worker に置く。Tool は増やさない。

読むもの: `schemas/webmcp.openapi.yaml`, `mcp-design.schema.json`, `CODING.md`。

## 原則

```text
Tool → Application → Repository
```

Tool 内に SQL も sanitize 詳細も書かない。
`toMcpDesign` は contracts の関数を使う。

## Tool

2つだけ。増やさない。

### `search_designs`

入力: `search-query.schema.json`
出力: `{ items: McpDesignSummary[], total }`
HTML/CSS を含めない。各 item に公開詳細の `url`（例: `http://localhost:3000/ja/arrow-pair`）。

description に書くこと:

- コードが要るときは `get_design`
- 部品かレイアウトかは `design_type` のキーで分かる

### `get_design`

入力: `{ id }`
出力: `mcp-design.schema.json`（`HTML_example`, `CSS_example`, `url`）

存在しなければ `tools/call` の result を `{ isError: true, content: [{ type: "text", text: "not found" }] }` にする。
JSON-RPC の `error` オブジェクト（プロトコルエラー）にはしない。HTTP 404 / ErrorBody にはしない。
stack は出さない。

## Transport

Streamable HTTP。実装時点の Cloudflare / MCP SDK 公式。
Node 専用 stdio に依存しない。
`/mcp` をブラウザで開いてもサイトにはしない。

## WebMCP

アプリは bridge を自前挿入しない（Cloudflare が HTMLRewriter で入れる）。
`document.modelContext.registerTool` を書かない。
Dashboard 作業は 07 の報告に回す。

確認（コード側）:

- `tools/list` が2件
- 入力スキーマが OpenAPI と一致
- WebMCP 用の別実装が無い

## TDD

1. `tools/list` 契約
2. search が summary のみ
3. get が example JSON と同形（genres, design_type, HTML_example, CSS_example）
4. 無い id は tools/call の isError（HTTP 404 を叩かない）
5. 不正入力

## 完了

- `/mcp` 応答
- 契約テスト Green
- Workers 互換
- Tool 数が仕様より多くない
- 別立て Codex レビューで HIGH=0 かつ MEDIUM=0（`prompts/REVIEW.md`）
