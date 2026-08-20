# CSS Design Book — プロンプト群

HTML と CSS のセットを収録した辞書を、TanStack Start + Cloudflare Workers で作るための指示書。

置くもの: セマンティックHTML + 生CSS で完成したデザインだけ。収録はリポジトリ。
読者は GET するだけ。人間は Web UI、AI は MCP / WebMCP。

## ファイル

| ファイル | 役割 |
|---|---|
| `MASTER_PROMPT.md` | 全体方針 |
| `CODING.md` | TDD、ネスト、DRY/SOLID/YAGNI |
| `NATIVE_HTML.md` | 保存デザインとアプリUIのHTML制約 |
| `CSS_REFERENCES.md` | CSS着想元。コピー禁止 |
| `REVIEW.md` | Codex を別立て。HIGH/MEDIUM が 0 まで実装を終えない |
| `DECISIONS.md` | 確定。覆さない |
| `schemas/` | 型・HTTP・MCP/WebMCP の正本 |
| `questions/` | 未決が出たときだけ。今は空 |
| `feature/` | 工程別の実装プロンプト |

## 実行前

1. `DECISIONS.md` を読む。未決は無い
2. 実装AIに `MASTER_PROMPT.md` を読ませる
3. `feature/` を番号順に渡す。前工程の成果物を壊さない
4. 各工程の終わりに Codex を別エージェントでレビューさせる。HIGH/MEDIUM が 0 になるまで実装担当は止めない

未決は今は無い。新しい未決だけ `questions/` に足す。

## 工程

1. `feature/01_architecture_and_scaffold.md`
2. `feature/02_contracts.md`
3. `feature/03_domain_and_persistence.md`
4. `feature/04_web_ui.md`
5. `feature/05_mcp_and_webmcp.md`
6. `feature/06_preview_security.md`
7. `feature/07_deploy_and_review.md`

## 仕様の優先順位

衝突したら上に従う。

1. `DECISIONS.md`
2. `schemas/`（JSON Schema / OpenAPI）
3. `MASTER_PROMPT.md` / `CODING.md` / `NATIVE_HTML.md` / `REVIEW.md`
4. `feature/` の当該ファイル
5. 公式ドキュメント（実装時点の最新）

ChatGPT が以前書いた feature 草案は破棄済み。本ディレクトリが正。

## データが二面ある理由

| 面 | 形 |
|---|---|
| Domain / HTTP | `html`, `css`, `genres`, `design_type`, `category`, `tags`, `favorite` |
| MCP | 同じ実体を `HTML_example`, `CSS_example` に写す |

写像は Adapter 1箇所。ツールを増やして別形を返さない。
