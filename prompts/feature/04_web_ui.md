# 04 — Web UI

辞書の器。公開面に追加・編集は置かない。管理は `/admin`。見た目はギャラリーとして成立させる。

読むもの: `NATIVE_HTML.md`, `CODING.md`, `DECISIONS.md`。

## 画面

`lang` はパス。値は `ja` | `en`。検索の query string に混ぜない。
`/` は `/ja` へ寄せる（または `Accept-Language` で `ja`/`en` を選んでからリダイレクト）。

| パス | 内容 |
|---|---|
| `/{lang}` | 検索 + 全 `design_type` ジャンプ + 種別ごとのライブプレビュー。絞り込みは query |
| `/{lang}/{id}` | 一覧の上に右半分の詳細パネル。プレビュー + `<details>` で HTML/CSS |
| `/admin` | 収録 CMS。パス・meta.json・色彩ごとの HTML/CSS/プレビュー |
| `/admin/new` | 新規 |
| `/admin/{id}` | 既存の編集 |

`/designs` セグメントは作らない。公開 UI の `/{lang}/new` は作らない。

## 言語

器の文言と catalog の name / description を切替える。i18n ライブラリは足さない。文言テーブルは小さく1つ。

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
  </header>
  <figure>
    <iframe title="preview" sandbox><!-- 06で本実装 --></iframe>
    <figcaption><!-- copy.preview[lang] --></figcaption>
  </figure>
  <details open>
    <summary>HTML</summary>
    <pre><code></code></pre>
  </details>
  <details open>
    <summary>CSS</summary>
    <pre><code></code></pre>
  </details>
</article>
```

コピー対象の HTML は収録原文。CSS は選んだ色彩の分。sanitize 済みプレビュー用文字列と混ぜない。
`favorite` と分類メタ（genres / tags / category / design_type）は収録に残す。UI のカードと詳細には出さない。検索の絞り込みには使ってよい。

## データ

UI は TanStack server functions から Application を呼ぶ。
REST GET は公開用。UI の主経路にしない。
`/{lang}` の query は `search-query.schema.json` と一致させる。`lang` はパスのみ。

## TDD

Testing Library と Playwright は使わない。
Vitest で route の Response と HTML 文字列を断言する。

- トップ: 検索フォームがある。全 `design_type` のジャンプ先がある。component は部品名で段階分けする。カードに srcdoc プレビューがある
- トップの query: 検索条件が URL に反映される（`lang` はパスに残る）。カードに srcdoc プレビューがある
- `/designs` セグメントの route が無い
- `/ja/...` と `/en/...` で器の文言が `copy.*` どおり変わる。カードと詳細の name / description も言語に従う
- 詳細 HTML に details が2つある、コードが見える
- 空結果
- 不正 id は 404
- new / edit の公開 route（`/{lang}/new`）が無い
- `/admin` に catalog パスと meta・色彩フォームがある
- SearchQuery に `lang` を渡すとスキーマ違反（UI は渡さない）

Preview は専用コンポーネント。srcdoc + sandbox（06で本実装）。

## CSS

アプリ自身も生CSS。`CSS_REFERENCES.md` の思想（Open Props のトークン、Every Layout の cluster/stack、カード＋ライブプレビュー）を器に使う。収録CSSのコピーはしない。

## 完了

- Desktop/Mobile で文書構造が破綻しない
- ja / en がパスで切替わる
- 検索・詳細・コピー
- typecheck 通過
- 別立て Codex レビューで HIGH=0 かつ MEDIUM=0（`prompts/REVIEW.md`）
