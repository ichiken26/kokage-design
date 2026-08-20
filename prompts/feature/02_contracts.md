# 02 — Contracts（TDDの起点）

スキーマをコードとテストの正本にする。実装の都合で緩めない。

読むもの: `prompts/schemas/` 全部、`CODING.md`。

## 目標

JSON Schema と OpenAPI が、実行時検証と契約テストに落ちている。

## 手順（この順）

1. 失敗する契約テストを書く
   - Design / CatalogEntry / McpDesign / SearchQuery / ErrorBody を fixture で検証
   - CatalogEntry に id が無いこと、created_at / updated_at があること
   - ErrorBody の code は bad_request | not_found | internal だけ
   - 不正 `design_type`（キー2つ、空オブジェクト）を拒否
   - `icon` / `token` は正当
   - 不正 genre を拒否
   - category / tags / favorite を含む
   - MCP 写像: `html` → `HTML_example`, `css` → `CSS_example`
2. スキーマをリポジトリへコピーまたは生成物として固定
3. Zod（または同等）をスキーマから同期。手書き Zod を別仕様にしない
4. OpenAPI を `/openapi.json` で返す準備（この工程で stub でもよいがテストは先）

GET `/api/designs` と GET `/api/designs/{id}` の契約テストは 03（catalog があるあと）。この工程では書かない。

## 固定する写像

```ts
toMcpDesign(design) → McpDesign
```

この関数以外でフィールド名を変えない。
`get_design_code` のような第三の形を足さない。

## 一覧の形

HTTP 一覧も MCP 検索も `mcp-design-summary.schema.json`。
コード全文を載せない。

## やらないこと

- DB
- UI
- 保存 API。script を含む html の拒否テストは 03 の収録ロードで書く

## 完了

- スキーマ fixture のテストが全て Green
- 写像テスト Green
- `additionalProperties: false` がテストで担保されている
- 別立て Codex レビューで HIGH=0 かつ MEDIUM=0（`prompts/REVIEW.md`）
