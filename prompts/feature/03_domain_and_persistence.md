# 03 — Domain と収録データ

Application と読み取り Repository だけ。書き込み関数は作らない。

読むもの: `schemas/`, `NATIVE_HTML.md`, `CODING.md`, `DECISIONS.md`。永続化は `catalog/`。

## ディスク上の1件

```text
catalog/
  components/button/ghost-button/
    meta.json           # CatalogEntry。id と design_type は置かない
    example.html
    example.css         # 形・レイアウト。ページ背景は置かない
    warm/example.css    # 部品の色トークン。同一内容なら省略可（palette-tokens を使う）
    warm/example.json   # is_default と color_name
    mono/example.css
    mono/example.json
    dark/example.css
    dark/example.json
  layouts/cover/cover-hero/
    ...
```

合成は `prompts/schemas/README.md` どおり。`created_at` / `updated_at` は meta の手書き。
Workers では `import.meta.glob`（または同等のバンドル）で読む。Node `fs` に依存しない。

## TDD

先にテスト。

- Worker 互換 Vitest から実ファイル `catalog/components/button/ghost-button` を読み、`getDesign("ghost-button")` が1件返る
- 正当なセットが Design になる（tags / favorite / created_at / updated_at を含む）
- 拒否（収録ロード。保存 API は無い）: `<script>`、onclick、`javascript:`、`@import` のネットワーク URL、`url(https://...)`、`url(//...)`
- 拒否: 空 name、不正 genre、design_type キー複数、html/css 欠落、meta に id がある
- 検索: q / genre / category / tag / favorite / design_type_kind+name / limit+offset
- 無い id
- Application の公開関数が読み取りだけであること
- HTTP: `GET /api/designs` が summary 一覧（html/css なし）
- HTTP: `GET /api/designs/{id}` が Design（html/css あり）
- HTTP: 無い id は 404 で ErrorBody `{ code: "not_found" }`
- HTTP: 不正 query は 400 で ErrorBody `{ code: "bad_request" }`

ネストが3を超える検証は関数に分ける。例:

```text
assertCatalogEntry
  → assertIdentity
  → assertClassification
  → assertMarkup
  → assertCss
```

機械検証は `NATIVE_HTML.md` の「機械検証」だけ。セマンティック方針は自動拒否しない。

## Application 公開関数（これ以上増やさない）

```text
searchDesigns(query)
getDesign(id)
```

`createDesign` `updateDesign` `removeDesign` `listCategories` `listTags` `getSimilarDesigns` `getDesignCode` は Application に作らない。`/admin` の保存は Vite が `catalog/` に書く。

## Seed

収録は全 `design_type` を揃えて `catalog/` に置く。ネイティブHTMLを優先する。

- component: `<details>` `<dialog>` ボタン など
- layout / flex / grid
- animation / background / icon / token

追加したいときはディレクトリを足してデプロイする。実行時の投稿画面は無い。

## 完了

- 収録の置き方が再現できる
- Worker 互換の読み取りテスト Green
- HTTP GET 契約テスト Green
- 検索・取得のテスト Green
- 不正セットを載せるとテストが落ちる
- 公開関数が2つのまま
- 別立て Codex レビューで HIGH=0 かつ MEDIUM=0（`prompts/REVIEW.md`）
