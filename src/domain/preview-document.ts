import { assertSafeCss, assertSafeMarkup } from './catalog-safety'

const previewCsp = [
  "default-src 'none'",
  "script-src 'none'",
  "connect-src 'none'",
  "style-src 'unsafe-inline'",
  'img-src data:',
  'font-src data:',
  "frame-src 'none'",
  "media-src 'none'",
  "form-action 'none'",
  "base-uri 'none'",
  "object-src 'none'",
].join('; ')

function previewMarkup(html: string): string {
  try {
    assertSafeMarkup(html)
    return html
  } catch {
    return ''
  }
}

function previewCss(css: string): string {
  try {
    assertSafeCss(css)
    return css.replaceAll('</style', '<\\/style')
  } catch {
    return ''
  }
}

const previewHostCss =
  'html,body{margin:0;height:100%;overflow:hidden}body{display:grid;place-items:center;padding:1.25rem;box-sizing:border-box;background:#f7f3ea;color:var(--ink,#171411);font:500 1rem/1.45 "Segoe UI",sans-serif}body>*{max-width:100%;min-width:0}'

export function buildPreviewDocument(html: string, css: string): string {
  const sanitizedHtml = previewMarkup(html)
  const sanitizedCss = previewCss(css)
  return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${previewCsp}"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${previewHostCss}</style><style>${sanitizedCss}</style></head><body>${sanitizedHtml}</body></html>`
}

export function buildDesignSources(originalHtml: string, originalCss: string) {
  return {
    originalHtml,
    originalCss,
    previewDocument: buildPreviewDocument(originalHtml, originalCss),
  }
}
