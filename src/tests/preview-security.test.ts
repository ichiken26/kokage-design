import { describe, expect, it } from 'vitest'

import {
  buildDesignSources,
  buildPreviewDocument,
} from '../domain/preview-document'
import { UnsafeCatalogContentError } from '../domain/catalog-safety'
import { composeCatalogDesign } from '../persistence/catalog-repository'

const metadata = {
  name: 'Fixture',
  description: 'Security fixture',
  genres: ['simple'],
  design_type: { component: 'fixture' },
  category: 'fixture',
  tags: ['fixture'],
  favorite: false,
  source_url: null,
  created_at: '2026-08-21T00:00:00Z',
  updated_at: '2026-08-21T00:00:00Z',
}

const maliciousHtml = [
  '<script>alert(1)</script>',
  '<img src=x onerror="alert(1)">',
  '<a href="javascript:alert(1)">x</a>',
  '<iframe src="https://example.com"></iframe>',
  '<img src="https://example.com/tracker">',
  '<img srcset="data:image/gif;base64,AA 1x, https://example.com/x.png 2x">',
  '<a href="/network-request">leave</a>',
  '<style>@import url("https://example.com/x.css")</style>',
]

const maliciousCss = [
  '@import url("https://example.com/x.css");',
  '@import url("//example.com/x.css");',
  '.x { background: url("https://example.com/tracker"); }',
  '.y { background: url("//example.com/tracker"); }',
  '.escaped { background: url(\\68\\74\\74\\70\\73://example.com/x); }',
  '@\\69mport url(\\68\\74\\74\\70\\73://example.com/x.css);',
]

const validInput = {
  id: 'security-fixture',
  metadata,
  html: '<details open><summary>More</summary><p>Visible</p></details>',
  css: 'details { color: rebeccapurple; }',
}

describe('preview security', () => {
  it.each(maliciousHtml)('makes malicious HTML inert: %s', (html) => {
    const document = buildPreviewDocument(html, validInput.css)

    expect(document).not.toContain(html)
    expect(document).not.toMatch(/alert\(1\)|example\.com|network-request/)
    expect(document).toContain("script-src 'none'")
    expect(document).toContain("connect-src 'none'")
    expect(document).toContain("frame-src 'none'")
  })

  it.each(maliciousCss)('makes network CSS inert: %s', (css) => {
    const document = buildPreviewDocument(validInput.html, css)

    expect(document).not.toContain(css)
    expect(document).not.toContain('example.com')
  })

  it.each(maliciousHtml)(
    'rejects the same HTML at catalog load: %s',
    (html) => {
      expect(() => composeCatalogDesign({ ...validInput, html })).toThrow(
        UnsafeCatalogContentError,
      )
    },
  )

  it.each(maliciousCss)('rejects the same CSS at catalog load: %s', (css) => {
    expect(() => composeCatalogDesign({ ...validInput, css })).toThrow(
      UnsafeCatalogContentError,
    )
  })

  it('keeps valid native details visible in the preview document', () => {
    const document = buildPreviewDocument(validInput.html, validInput.css)

    expect(document).toContain(validInput.html)
    expect(document).toContain(validInput.css)
  })

  it('allows a network URL when it is only visible text', () => {
    const html = '<p>Reference: https://example.com</p>'

    expect(buildPreviewDocument(html, validInput.css)).toContain(html)
    expect(composeCatalogDesign({ ...validInput, html }).html).toBe(html)
  })

  it('separates sanitized preview from original details and copy sources', () => {
    const originalHtml = maliciousHtml[1]
    const originalCss = maliciousCss[0]
    const sources = buildDesignSources(originalHtml, originalCss)

    expect(sources.originalHtml).toBe(originalHtml)
    expect(sources.originalCss).toBe(originalCss)
    expect(sources.previewDocument).not.toContain(originalHtml)
    expect(sources.previewDocument).not.toContain(originalCss)
  })
})
