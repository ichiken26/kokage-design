# 04 — Web UI

辞書の器。主張しない。追加・編集画面は作らない。

読むもの: `NATIVE_HTML.md`, `CODING.md`, `DECISIONS.md`。

## 画面

`lang` はパス。値は `ja` | `en`。検索の query string に混ぜない。
`/` は `/ja` へ寄せる（または `Accept-Language` で `ja`/`en` を選んでからリダイレクト）。

| パス | 内容 |
|---|---|
| `/{lang}` | 何の辞書か。収録への入口 |
| `/{lang}/designs` | 検索。SearchQuery だけを query に出す |
| `/{lang}/designs/{id}` | プレビュー + `<details>` で HTML/CSS |

`/designs/new` と edit は作らない。

## 言語

器の文言だけ切替える。catalog の name/description は単一言語のまま。
i18n ライブラリは足さない。文言テーブルは小さく1つ。

```ts
const copy = {
  preview: { ja: "プレビュー", en: "Preview" },
  copyHtml: { ja: "HTMLをコピー", en: "Copy HTML" },
  copyCss: { ja: "CSSをコピー", en: "Copy CSS" },
} as const
```

`HTML` / `CSS` という語は両言語で同じでよい。

## 詳細ページの骨格

```html
<article>
  <header>
    <h1><!-- catalog name --></h1>
    <p><!-- catalog description --></p>
    <p><!-- category --></p>
    <ul><!-- genres --></ul>
    <ul><!-- tags --></ul>
    <p><!-- design_type のキーと値 --></p>
  </header>
  <figure>
    <iframe title="preview" sandbox><!-- 06で本実装 --></iframe>
    <figcaption><!-- copy.preview[lang] --></figcaption>
  </figure>
  <details>
    <summary>HTML</summary>
    <pre><code></code></pre>
  </details>
  <details>
    <summary>CSS</summary>
    <pre><code></code></pre>
  </details>
</article>
```

コピー対象は収録原文。sanitize 済みプレビュー用文字列と混ぜない。
`favorite` は収録フラグの表示と絞り込みだけ。クリックで永続化しない。

## データ

UI は TanStack server functions から Application を呼ぶ。
REST GET は公開用。UI の主経路にしない。
`/{lang}/designs` の query は `search-query.schema.json` と一致させる。`lang` はパスのみ。

## TDD

Testing Library と Playwright は使わない。
Vitest で route の Response と HTML 文字列を断言する。

- 一覧: 検索 query が URL に反映される（`lang` はパスに残る）
- `/ja/...` と `/en/...` で器の文言が `copy.*` どおり変わる
- 詳細 HTML に details が2つある、コードが見える
- 空結果
- 不正 id は 404
- new / edit の route が無い
- SearchQuery に `lang` を渡すとスキーマ違反（UI は渡さない）

Preview は専用コンポーネント。srcdoc + sandbox（06で本実装）。

## CSS

アプリ自身も生CSS。収録デザインの参考サイトを器の見た目に移植しない。

## 完了

- Desktop/Mobile で文書構造が破綻しない
- ja / en がパスで切替わる
- 検索・詳細・コピー
- typecheck 通過
- 別立て Codex レビューで HIGH=0 かつ MEDIUM=0（`prompts/REVIEW.md`）
