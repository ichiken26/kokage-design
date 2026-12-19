# CSS Design Book

TanStack Start と Cloudflare Workers で動く、セマンティック HTML と生 CSS のカタログです。公開面は読み取り専用です。収録の追加・編集は `/admin`（ローカル `npm run dev` で `catalog/` に保存）です。

## 責務

- `src/routes`: Web UI、公開 HTTP route、TanStack server functions
- `src/domain`: JSON Schema に一致する型と純粋な判定
- `src/application`: UI・HTTP・MCP が共有する `searchDesigns` / `getDesign`
- `src/persistence`: `catalog/` の Worker 互換読み取り
- `src/http`: OpenAPI に沿う薄い HTTP adapter
- `src/mcp`: `/mcp` の薄い Streamable HTTP adapter
- `catalog`: Git 管理する HTML/CSS セット

D1 は使いません。公開 HTTP に書き込み API はありません。`/admin` の保存は開発サーバだけが `catalog/` に書きます。

呼び出し方向は `UI / HTTP / MCP → Application → Repository` です。UI は REST を経由せず TanStack server functions から Application を呼びます。HTTP と MCP は同じ `searchDesigns` / `getDesign` を薄く公開します。

## Catalog

1件は `catalog/<kind>/<name>/<slug>/` に置きます。

```text
catalog/components/button/ghost-button/
  meta.json
  example.html
  example.css
  warm/example.json
  mono/example.json
  dark/example.json
```

`kind` は `components` / `layouts` / `flex` / `grids` / `animations` / `backgrounds` / `icons` / `tokens`。`name` は `design_type` の値（コンポーネントなら `button`）。`id` は葉ディレクトリ名です。`design_type` はパスから合成し、`meta.json` には書きません。

`example.css` は形とレイアウトです。各色彩フォルダの `example.css` は部品自身の色（文字・塗り・枠）だけです。共通パレットと同じなら省略し、`tokens/palette/palette-tokens` の同名色を使います。`example.json` が `is_default` と `color_name` を持ちます。ページ背景は置きません。公開される `css` は構造 CSS と選んだ色彩の結合です。

`meta.json` は `prompts/schemas/catalog-entry.schema.json` に従い、`id` は書きません。`id` はディレクトリ名です。`created_at` と `updated_at` は RFC 3339 date-time を手で記録します。HTML/CSS はビルド時に Worker bundle へ収録され、ファイル不足、スキーマ違反、JavaScript、イベント属性、通信を発生させる URL があればテストまたは起動が失敗します。

## Web UI の負荷対策

未絞り込みの一覧は種別ごとに最大2件のプレビューと全件数・部品別リンクを表示します。
絞り込み結果は最大12件ずつ表示し、`limit` / `offset` で次のページに移動します。
一覧から詳細を開いて閉じても検索条件とページ位置が保持されます。
HTTP / MCP の検索件数制限は従来通りです。

`public/robots.txt` で Anthropic の自動収集用 ClaudeBot と Claude-SearchBot を拒否します。
Claude-User と MCP の利用は拒否しません。robots.txt は準拠するクローラーへの指示であり、アクセス制御ではありません。
デプロイ後は `GET /robots.txt` の応答と Workers の CPU time / exceededCpu を確認してください。

## Public interfaces

HTTP は読み取り専用です。

- `GET /api/designs`: コード全文を含まない検索結果
- `GET /api/designs/{id}`: Domain 形式の1件
- `GET /openapi.json`: OpenAPI 3.1

MCP は同一 Worker の `POST /mcp` にある stateless Streamable HTTP です。

- `search_designs`: `SearchQuery` によるコードなし検索。`search_url` と各 `items[].detail_url` にカタログの絶対URLを返す
- `get_design`: `HTML_example` / `CSS_example` を含む1件

入力・出力の正本は `prompts/schemas/` です。型は `npm run generate-contracts`、MCP schema は `webmcp.openapi.yaml` から build 時に生成します。

```sh
curl -sS -X POST https://your-site.example/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  --data '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

## Preview security

保存 HTML/CSS は非信頼入力として扱います。catalog load で script、イベント属性、危険または通信を発生させる URL、iframe 等、外部 CSS を拒否します。preview 組み立てでも同じ検証を行い、不正な側のソースを空にします。表示先は権限を付与しない sandbox iframe と、外部通信・script・frame・form を拒否する CSP です。details 表示と copy は preview 用文字列ではなく、検証済み catalog の収録原文を使用します。

`/mcp` は MCP SDK 公式の Host / Origin 検証を前段に置きます。`localhost`、テスト origin、`kokage-design.<subdomain>.workers.dev` は組み込み許可です。Custom Domain を使う場合は Worker の runtime variable `MCP_ALLOWED_HOSTS` に、port を含まない hostname をカンマ区切りで設定します。

## Commands

```sh
npm run dev
npm run generate-contracts
npm run generate-routes
npm run cf-typegen
npm run format
npm run check
npm run lint
npm run typecheck
npm test
npm run build
```

## Deploy

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm run deploy
```

`wrangler.jsonc` は TanStack Start の Worker entry `src/server.ts` を使用します。D1 や他の永続化 binding は不要です。Custom Domain の場合は deploy 前に `MCP_ALLOWED_HOSTS` を設定し、`https://<origin>/mcp` が同じ本番 origin で応答することを確認します。

## Cloudflare Dashboard

WebMCP は developer preview のため人間による有効化が必要です。

1. Cloudflare Dashboard → **Agent Readiness** → **Labs**
2. 対象 domain の **WebMCP** を有効化
3. **Site MCP Server** pack を有効化
4. MCP URL を同一 origin の `/mcp` に設定
5. `curl -s https://your-site.example/ja | grep webmcp` で edge 注入を確認
6. 上記 `tools/list` リクエストで2 toolを確認

bridge script と `document.modelContext.registerTool` は Cloudflare が edge で提供するため、アプリ側には追加しません。
