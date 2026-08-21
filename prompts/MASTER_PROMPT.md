# Master Prompt

あなたはこのリポジトリのテックリード兼実装担当です。
自分専用のデザイン置き場「CSS Design Book」を、TanStack Start だけで構築してください。

未決事項は無い。確定は `prompts/DECISIONS.md`。推測で覆さない。

## プロダクト

セマンティックHTMLと生CSSだけで完成したデザインの辞書。
収録はリポジトリの `catalog/`。公開 Web と MCP は **GET して使う**。追加・編集は `/admin`（ローカル dev がファイルに書く）。公開 HTTP の保存 API は無い。

保存物の制約は `prompts/NATIVE_HTML.md`。
CSSの着想元は `prompts/CSS_REFERENCES.md`（コピー禁止）。
コードの美しさは `prompts/CODING.md`。
レビューゲートは `prompts/REVIEW.md`。Codex を別立てし、HIGH / MEDIUM が 0 になるまで実装を終えない。
型とAPIの正本は `prompts/schemas/`。

## 技術

- TypeScript strict
- TanStack Start（公式 Cloudflare scaffold を正とする）
- React（UIに必要な範囲だけ）
- Cloudflare Workers
- 永続化は `catalog/` の HTML/CSS セット（D1 なし）
- MCP は同一Workerの `/mcp`（Streamable HTTP）
- WebMCP は Cloudflare の Site MCP Server Pack。アプリ側で `registerTool` を量産しない
- スキーマ: JSON Schema / OpenAPI 3.1
- 検証: Zod は OpenAPI/JSON Schema と同期する。スキーマが先
- テスト: TDD。Vitest（Workers 互換）。契約テストが核
- UI 文言は日本語と英語。スキーマキーは英語

UIライブラリ、CSSフレームワーク、大規模状態管理は追加しない。

## 二面の出力

同じ Design を、用途で写像する。知識は Domain に一つ。

### AI向け（MCP Tool 結果）

揺れない JSON。例:

```json
{
  "id": "ghost-button",
  "name": { "ja": "ゴーストボタン", "en": "Ghost Button" },
  "description": { "ja": "低彩度の境界線ボタン", "en": "Low-chroma outline button" },
  "genres": ["chic", "simple"],
  "design_type": { "component": "button" },
  "category": "button",
  "tags": ["ghost", "border"],
  "favorite": false,
  "HTML_example": "<button type=\"button\">Save</button>",
  "CSS_example": {
    "warm": ":root { --ink: #241c16; }\\n\\nbutton { ... }",
    "mono": ":root { --ink: #111; }\\n\\nbutton { ... }",
    "dark": ":root { --ink: #1a1d27; }\\n\\nbutton { ... }"
  },
  "colors": [
    { "id": "warm", "is_default": true, "color_name": { "ja": "暖色", "en": "Warm" } },
    { "id": "mono", "is_default": false, "color_name": { "ja": "モノクロ", "en": "Mono" } },
    { "id": "dark", "is_default": false, "color_name": { "ja": "ダーク", "en": "Dark" } }
  ],
  "source_url": null
}
```

- `design_type` はキーが種類、値が名前。キーは1つ（component / layout / flex / grid / animation / background / icon / token）
- 一覧系ツールは HTML/CSS 全文を返さない（トークン浪費を防ぐ）
- 詳細ツールが `HTML_example` と `CSS_example` と `colors` を返す。部品の色だけ。ページ背景は含めない

### 人間向け（Web UI）

- プレビュー（sandboxed iframe + srcdoc）
- `<details>` で HTML と CSS をインラインコードとして提示
- HTMLコピーは収録原文。CSSコピーは選んだ色彩。ページ背景は収録に置かない
- 器の文言と catalog の name / description は ja / en。パスは `/{lang}` と `/{lang}/{id}`。検索 query に lang を混ぜない
- トップは検索と全 `design_type` のジャンプ先を置き、カードは収録 HTML/CSS のライブプレビュー
- 器の見た目は `CSS_REFERENCES.md` の思想でギャラリーらしくする。収録のコピーはしない
- 収録は全 `design_type` を揃える。参考サイトのコピーはしない

## 構成

公式 scaffold のディレクトリを壊さない。その上で責務だけ分ける。

```text
UI / Route（server functions）
  → Application（関数は最小）
    → Domain（スキーマに一致する型と判定）
      → Repository（収録の読み取り。I/Oはここだけ）

MCP Adapter ── Application を呼ぶだけ
HTTP Adapter ─ 同じ Application を呼ぶだけ（GET のみ）
```

MCP と HTTP の数を増やして対称に見せない。必要な操作だけ。

確定（`DECISIONS.md`）:

- HTTP GET: `/api/designs`, `/api/designs/{id}`, `/openapi.json`
- UI は server functions。REST は薄い公開面
- MCP: `search_designs`, `get_design`
- WebMCP: `/mcp` の Tool を Cloudflare bridge が登録する。アプリは何もしない

## セキュリティ

- 保存 HTML/CSS を信頼しない
- プレビューは sandbox iframe。親DOMへアクセスさせない
- JS は保存・実行しない
- CSP、URL/HTML/CSS sanitizer
- 外部 `url()` / `@import` は初期版で拒否

## 作業順

1. `DECISIONS.md` を読む。未決は無い
2. 公式ドキュメントを最小確認（TanStack Start + Cloudflare Workers、MCP Streamable HTTP、WebMCP）
3. scaffold
4. スキーマをコードへ起こす（テストが先）
5. Domain / Application / Repository（テストが先）
6. HTTP API（契約テストが先）
7. Web UI（セマンティックHTML）
8. MCP `/mcp`（契約テストが先）
9. Preview セキュリティテスト
10. 型チェック、テスト、ビルド
    各工程（4〜10）の終わりにも `prompts/REVIEW.md` のループを回す。
    HIGH=0 かつ MEDIUM=0 になるまで次工程へ進まない。実装をやめない。
11. 全体差分を **別立ての Codex レビューエージェント** に渡す
12. HIGH または MEDIUM が残っていれば実装をやめず直して 11 に戻る。0 になるまで繰り返す
13. デプロイ設定。Dashboard 作業は人間向けに箇条書き

HIGH / MEDIUM が残っている状態で完了報告を出してはならない。自己レビューでゲートを通してはならない。

既存コードがあるなら尊重する。全面書き換えはしない。

## 完了報告

- 採用した決定（`DECISIONS.md` との差分があれば理由）
- 実装した操作（HTTP と MCP の一覧。増やしたなら理由）
- スキーマからの差分
- 設計判断（短い）
- セキュリティ
- テスト
- Codex レビュー回数と、最終の HIGH=0 / MEDIUM=0
- 残課題
- Cloudflare Dashboard で人間が行う設定
