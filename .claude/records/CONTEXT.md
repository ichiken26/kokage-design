# CONTEXT

決定 ->

- CSS Design Book: TanStack Start + Cloudflare Workers、catalog ファイル永続化、D1 なし
- 公開 HTTP: `GET /api/designs`、`GET /api/designs/{id}`、`GET /openapi.json`
- MCP: 同一 Worker の `POST /mcp`、`search_designs` と `get_design` の2件のみ
- UI: `/{ja|en}`、`/{ja|en}/designs`、`/{ja|en}/designs/{id}`
- Preview: sandboxed iframe + srcdoc + CSP、保存 HTML/CSS は非信頼

進捗 ->

- Feature 01〜04: 実装・独立レビュー完了、最終 HIGH=0 / MEDIUM=0
- Feature 05: 公式 MCP SDK v2 実装、独立レビュー HIGH=0 / MEDIUM=0
- Feature 06: preview 防御強化、独立レビュー HIGH=0 / MEDIUM=0
- Feature 07: README / Dashboard 手順、Wrangler dry-run、production preview、最終独立レビュー HIGH=0 / MEDIUM=0
- 全体検証: format、check、lint、typecheck、build、audit、101 tests Green

制約 ->

- `prompts/DECISIONS.md` と `prompts/schemas/` が正本
- UI ライブラリ、CSS framework、大規模状態管理、保存 JS、書込 API の追加禁止
- 各 Feature と最終差分: 別エージェント review で HIGH=0 / MEDIUM=0 必須
- ブラウザ visual QA: 連携層の `sandboxCwd is not a local file URI` により未実施。HTTP/SSR/tests で代替

次 ->

- 人間による Cloudflare deploy、Custom Domain allowlist、WebMCP Dashboard 有効化
