# コード原則

実装AIは本ファイルを MASTER_PROMPT と同等の拘束力で守ること。

## 美しさの定義

このリポジトリの「美しさ」は見た目のCSSより、コード構成を指す。

- 関数は少なく、1関数1責務
- API / MCP Tool は少なく、同じことを二通りで晒さない
- 呼び出し方向は一方向。循環依存なし
- 名前を読めば型と副作用が分かること
- 存在理由のない層・wrapper・util を作らない（YAGNI）

## ネスト

制御構造（if / for / catch / callback / JSX の条件ネスト）の深さが **3を超えたら関数へ切り出す**。

- 深さの数え方: 関数本体の `{` を 0 とし、内側のブロックごとに +1
- 早期 return で深さを減らしてよい
- 切り出し先は新しい抽象のためではなく、読みやすさのため

## 原則

順に適用する。衝突したら上を優先する。

1. **YAGNI** — 今使わない機能・将来用の拡張点を作らない
2. **DRY** — 同じ知識を二箇所に書かない。似たコードの安易な共通化はしない
3. **SOLID**
   - S: MCP / HTTP / UI にドメイン判定を書かない
   - O: 新しい `design_type` キーはスキーマとマッパだけ触る
   - L: Repository 実装は契約テストを満たす
   - I: 大きな service を作らず、必要な関数だけ公開する
   - D: UI と MCP は Domain/Application に依存し、永続化の中身に依存しない
4. **セマンティックHTML** — アプリUIも保存デザインも、div で役割を作らない
5. **D1 / SQL は使わない**

## 関数設計

- デフォルトは純粋関数
- I/O（Request, catalog 読み取り, sanitizer）は端に置く
- 引数は 3 つまで。4 つ以上はオブジェクト 1 つ
- 戻り値の形は `prompts/schemas/` の JSON Schema に従う
- 同じ変換を HTTP 用と MCP 用で二重実装しない。Adapter は `html`→`HTML_example`、`css`→`CSS_example` のリネーム。`created_at` / `updated_at` は MCP に出さない

## レビューゲート

各工程の終わりに、実装担当は自分で「完了」としない。
`prompts/REVIEW.md` どおり **Codex レビューエージェントを別に立てる**。
HIGH または MEDIUM があるあいだは実装をやめない。次工程へ進まない。全体を終えない。
同一エージェントの自己レビューはゲートにならない。

## TDD

機能追加・バグ修正は次の順以外禁止。

1. 失敗するテストを先に書く（Red）
2. 通す最小実装（Green）
3. 原則に沿って整理（Refactor）。ネスト・重複・責務混在をここで潰す

テストが仕様になる。仕様の正本は `prompts/schemas/`。テストはスキーマを読み、実装の都合でスキーマを緩めない。

## 禁止

- UI ライブラリ、CSS フレームワーク、大きな状態管理
- Node.js 専用 API
- D1 / SQL
- MCP Tool / Route から persistence の中を直接書くこと
- `document.modelContext.registerTool` をアプリ側で量産すること
- 保存 HTML の本体 DOM 注入（`dangerouslySetInnerHTML` 等）
- 未使用の汎用 helper、`utils.ts` の肥大化
- `any`、意味のない `unknown` キャスト
- ネスト回避のための巨大フラット関数（切り出し先にも責務が要る）
