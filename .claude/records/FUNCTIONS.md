# Application / Persistence

| 関数名                 | 機能概要                           | 入力                            | 出力                  | 定義ファイルパス                        | 親関数                                               |
| ---------------------- | ---------------------------------- | ------------------------------- | --------------------- | --------------------------------------- | ---------------------------------------------------- |
| `searchDesigns`        | カタログ検索・絞り込み・ページング | `SearchQuery`                   | `DesignSearchResult`  | `src/application/designs.ts`            | API GET、`searchDesignsServer`、MCP `search_designs` |
| `getDesign`            | IDによるデザイン取得               | `id: string`                    | `Design \| undefined` | `src/application/designs.ts`            | API GET、`getDesignServer`、MCP `get_design`         |
| `composeCatalogDesign` | メタデータとHTML/CSSの検証・合成   | `id`, `metadata`, `html`, `css` | `Design`              | `src/persistence/catalog-repository.ts` | `loadDesign`                                         |
| `readAllDesigns`       | 検証済み全デザイン取得             | なし                            | `readonly Design[]`   | `src/persistence/catalog-repository.ts` | `searchDesigns`                                      |
| `readDesignById`       | 検証済みデザインのID検索           | `id: string`                    | `Design \| undefined` | `src/persistence/catalog-repository.ts` | `getDesign`                                          |

# Contracts / Safety

| 関数名                 | 機能概要                             | 入力                          | 出力                       | 定義ファイルパス                 | 親関数                                         |
| ---------------------- | ------------------------------------ | ----------------------------- | -------------------------- | -------------------------------- | ---------------------------------------------- |
| `toDesignSummary`      | デザインからコードを除いた要約へ変換 | `Design`                      | `McpDesignSummary`         | `src/contracts/mappers.ts`       | `searchDesigns`、`toMcpDesign`                 |
| `toMcpDesign`          | HTML/CSS名をMCP契約へ変換            | `Design`                      | `McpDesign`                | `src/contracts/mappers.ts`       | MCP `get_design`                               |
| `validateCatalogEntry` | カタログメタデータのJSON Schema検証  | `unknown`                     | 型ガード                   | `src/contracts/schemas.ts`       | `parseMetadata`、`composeCatalogDesign`        |
| `validateDesign`       | 完成デザインのJSON Schema検証        | `unknown`                     | 型ガード                   | `src/contracts/schemas.ts`       | `composeCatalogDesign`                         |
| `validateSearchQuery`  | 検索条件のJSON Schema検証            | `unknown`                     | 型ガード                   | `src/contracts/schemas.ts`       | HTTP/UI/MCP入力処理                            |
| `assertSafeMarkup`     | 危険なHTMLパターンの拒否             | `html: string`                | `void`                     | `src/domain/catalog-safety.ts`   | `composeCatalogDesign`、`buildPreviewDocument` |
| `assertSafeCss`        | 外部通信CSSの拒否                    | `css: string`                 | `void`                     | `src/domain/catalog-safety.ts`   | `composeCatalogDesign`、`buildPreviewDocument` |
| `buildPreviewDocument` | CSP付きiframe用HTML文書生成          | `html`, `css`                 | `string`                   | `src/domain/preview-document.ts` | `Preview`                                      |
| `buildDesignSources`   | 原文とsanitize済みpreview文書を分離  | `originalHtml`, `originalCss` | 原文2件と`previewDocument` | `src/domain/preview-document.ts` | デザイン詳細Route                              |

# HTTP / Server

| 関数名                | 機能概要                                 | 入力                  | 出力                       | 定義ファイルパス                  | 親関数               |
| --------------------- | ---------------------------------------- | --------------------- | -------------------------- | --------------------------------- | -------------------- |
| `parseSearchQuery`    | URL検索パラメータの変換・検証            | `URL`                 | `SearchQuery \| undefined` | `src/http/search-query.ts`        | `GET /api/designs`   |
| `jsonResponse`        | キャッシュヘッダー付きJSONレスポンス生成 | `body`, `status`      | `Response`                 | `src/http/responses.ts`           | 各HTTP GETハンドラー |
| `errorResponse`       | 契約準拠エラーレスポンス生成             | `ErrorBody`, `status` | `Response`                 | `src/http/responses.ts`           | API GETハンドラー    |
| `searchDesignsServer` | UI用サーバー検索関数                     | `SearchQuery`         | `DesignSearchResult`       | `src/server-functions/designs.ts` | デザイン一覧loader   |
| `getDesignServer`     | UI用サーバー詳細取得関数                 | `id`                  | `Design \| undefined`      | `src/server-functions/designs.ts` | デザイン詳細loader   |
| `handleMcpRequest`    | MCP Streamable HTTP処理                  | `Request`             | `Promise<Response>`        | `src/mcp/server.ts`               | `POST /mcp`          |
| `getRouter`           | TanStack Router生成                      | なし                  | Router                     | `src/router.tsx`                  | TanStack Start       |

# UI

| 関数名             | 機能概要                     | 入力                      | 出力          | 定義ファイルパス        | 親関数                     |
| ------------------ | ---------------------------- | ------------------------- | ------------- | ----------------------- | -------------------------- |
| `validateUiSearch` | UI検索条件の変換・検証       | `Record<string, unknown>` | `SearchQuery` | `src/ui/search.ts`      | 一覧Route `validateSearch` |
| `isLanguage`       | 対応言語判定                 | `string`                  | 型ガード      | `src/ui/language.ts`    | 言語Route・各ページ        |
| `Preview`          | sandbox iframeプレビュー表示 | `PreviewProps`            | React要素     | `src/ui/Preview.tsx`    | `DesignPage`               |
| `CopyButton`       | HTML/CSSのClipboardコピー    | `CopyButtonProps`         | React要素     | `src/ui/CopyButton.tsx` | `DesignPage`               |
