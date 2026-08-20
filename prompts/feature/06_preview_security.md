# 06 — Preview とセキュリティ

保存物は信頼しない。プレビュー専用の組み立て以外に HTML を流さない。

読むもの: `NATIVE_HTML.md`, `MASTER_PROMPT.md` のセキュリティ。

## 絶対

- 本体 DOM へ HTML 文字列を注入しない
- sandboxed iframe
- JS を実行しない
- 親へのアクセス、top navigation、popup を許さない

## TDD（先に壊す）

投入してプレビューし、実行も外部通信も起きないこと。

```html
<script>alert(1)</script>
<img src=x onerror="alert(1)">
<a href="javascript:alert(1)">x</a>
<iframe src="https://example.com"></iframe>
```

```css
@import url("https://example.com/x.css");
@import url("//example.com/x.css");
.x { background: url("https://example.com/tracker"); }
.y { background: url("//example.com/tracker"); }
```

加えて、同じ fixture を収録ロード（03 の assertMarkup / assertCss）が拒否すること。
保存 API は作らない。`unsupported_markup` という HTTP コードも使わない。
プレビュー組み立ては防御として同じ文字列を実行も外部通信もしない。
プレビュー用に sanitize したものと、details に出す原文を取り違えるテストも書く。

## iframe

- sandbox は最小
- CSP は必要なものだけ。例: `default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:`
- 外部ネットワーク参照は初期版禁止

組み立ては1モジュール。Route にインラインで書かない。

## コピー

コピーは原文。プレビューは sanitize 後。変数名で混ぜない。

## 完了

- 上記 fixture が全て遮断
- 正当な details アコーディオン等は見える
- 方針を短い README 節に書く
- 別立て Codex レビューで HIGH=0 かつ MEDIUM=0（`prompts/REVIEW.md`）
