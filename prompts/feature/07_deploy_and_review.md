# 07 — デプロイと仕上げ

実装を増やさない。通す、削る、手順を残す。
この工程も、**別立て Codex の HIGH/MEDIUM が 0 になるまで実装担当は終えてはならない。**

読むもの: `prompts/REVIEW.md`。

## デプロイ

- 公式の TanStack Start + Workers 手順
- Wrangler。D1 は使わない
- `/mcp` が本番 origin で同一

Cloudflare の bridge をアプリに二重登録しない。

## Dashboard（人間作業として報告）

実装時点の公式名で書き直す。想定:

```text
Cloudflare Dashboard
→ Agent Readiness
→ WebMCP を有効
→ Site MCP Server Pack
→ MCP URL = /mcp
```

名称が変わっていたらドキュメント準拠で修正し、報告する。

## コマンド

プロジェクトにあるものを全て。失敗したら直して再実行。

- format / lint / typecheck / test / build

## Codex レビュー（必須・別エージェント）

実装担当が自分でレビューして終わらせてはならない。

1. 全体差分を Codex レビューエージェントへ渡す（読み取り専用）
2. HIGH / MEDIUM を直す（TDD）。実装をやめない
3. 別立て Codex をもう一度走らせる
4. HIGH=0 かつ MEDIUM=0 になるまで 2〜3 を繰り返す

LOW は残して報告してよい。HIGH/MEDIUM を Low に読み替えて閉じることは禁止。

見る観点（レビュー側へのヒント。指摘の列挙は Codex が行う）:

- HTTP と MCP が同じ Application を呼ぶか
- Tool / API が増殖していないか
- ネスト3超が残っていないか
- スキーマと Zod が乖離していないか
- `registerTool` が無いか
- 一覧が html/css 全文を引いていないか

## 報告

HIGH=0 かつ MEDIUM=0 を確認したあとに出す。

- 採用した決定（`DECISIONS.md` との差分があれば理由）
- HTTP 操作一覧
- MCP Tool 一覧（2以外なら理由）
- スキーマからの差分
- セキュリティ
- テスト
- Codex を別立てした回数と、最終 HIGH=0 / MEDIUM=0
- 潰した HIGH / MEDIUM
- 残した LOW
- Dashboard 作業
- 残課題（Vectorize 等は「今はやらない」と明記してよい）
