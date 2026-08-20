# HTTP API

| API名                   | 機能概要                      | 入力                                                                                                          | 出力                                                        | 定義ファイルパス                |
| ----------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------- |
| `GET /api/designs`      | デザインの検索付き一覧        | Query: `q`, `genre`, `category`, `tag`, `favorite`, `design_type_kind`, `design_type_name`, `limit`, `offset` | `{ items: DesignSummary[], total: number }` / 不正条件は400 | `src/routes/api.designs.ts`     |
| `GET /api/designs/{id}` | HTML/CSS原文を含むデザイン1件 | Path: `id`                                                                                                    | `Design` / 未検出は404                                      | `src/routes/api.designs.$id.ts` |
| `GET /openapi.json`     | HTTP APIのOpenAPI 3.1仕様     | なし                                                                                                          | OpenAPI JSON                                                | `src/routes/openapi[.]json.ts`  |

# MCP API

| API名            | 機能概要                                    | 入力                                                       | 出力                                                                | 定義ファイルパス                         |
| ---------------- | ------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------- | ---------------------------------------- |
| `POST /mcp`      | Stateless Streamable HTTPのMCP JSON-RPC窓口 | JSON-RPC: `initialize`, `tools/list`, `tools/call`, `ping` | JSON-RPC result                                                     | `src/routes/mcp.ts`, `src/mcp/server.ts` |
| `search_designs` | ソースコードを含まないデザイン検索          | `SearchQuery`                                              | `{ items: McpDesignSummary[], total: number }`                      | `src/mcp/server.ts`                      |
| `get_design`     | AI再利用用の構造化デザイン1件               | `{ id: string }`                                           | `McpDesign` (`HTML_example`, `CSS_example`含む) / 未検出は`isError` | `src/mcp/server.ts`                      |
