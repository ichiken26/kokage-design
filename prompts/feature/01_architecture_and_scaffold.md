# 01 — Scaffold

基盤だけ作る。機能を作り込まない。

読むもの: `prompts/MASTER_PROMPT.md`, `CODING.md`, `DECISIONS.md`。

## 目標

TanStack Start が Cloudflare Workers で起動する。
後から Domain / HTTP / MCP を足せる配置だけ決める。

## Scaffold

実装時点の公式を使う。

- Cloudflare: `npm create cloudflare@latest` の TanStack Start
- または TanStack CLI の Cloudflare deployment

ChatGPT 由来の `src/routes` 固定は捨てる。生成されたツリーが正。
その中に責務の置き場だけ作る。

```text
(app or src)/
  routes/          UI と HTTP route
  domain/          型と判定。I/Oなし
  application/     関数は少なく。UIとMCPの共有入口
  persistence/     収録の読み取り。catalog/ 。I/Oはここ
  http/            OpenAPI に沿う adapter。薄く
  mcp/             /mcp adapter。薄く
```

名前は scaffold に合わせてよい。層の意味は変えない。

## この工程でやること

- TypeScript strict
- Wrangler。D1 は使わない
- トップページはセマンティックHTMLの殻だけ（`<main>` `<h1>`）
- 生CSS 1枚。フレームワークなし
- テストランナー（Vitest）。Workers 互換の公式手段
- 「`/` または `/{lang}` が成功する」テストを先に書いてから殻を実装する（TDD）。04 で `/` を `/ja` へ寄せたあとは 302/307 でもよい

## やらないこと

- 一覧・MCP・Preview の作り込み
- 追加・編集画面
- UIライブラリ
- `registerTool`
- 将来用の抽象

## 完了

- `dev` 起動
- typecheck 通過
- 煙テスト通過（`/` は 200 または `/{lang}` へのリダイレクト）
- ディレクトリの責務が README 1画面で説明できる
- 別立て Codex レビューで HIGH=0 かつ MEDIUM=0（`prompts/REVIEW.md`）
