import { exports as workerExports } from 'cloudflare:workers'
import { beforeAll, describe, expect, it } from 'vitest'

import { copy } from '../ui/copy'
import { overlayScrollKey } from '../ui/scroll-key'
import { validateUiSearch } from '../ui/search'

async function page(
  path: string,
): Promise<{ response: Response; html: string }> {
  const response = await workerExports.default.fetch(
    `https://example.test${path}`,
  )
  return { response, html: await response.text() }
}

describe('localized Web UI', () => {
  describe('ja landing', () => {
    let status = 0
    let html = ''

    beforeAll(async () => {
      const result = await page('/ja')
      status = result.response.status
      html = result.html
    })

    it('uses the path language', () => {
      expect(status).toBe(200)
      expect(html).toContain('<html lang="ja">')
    })

    it('has search without lang in the query', () => {
      expect(html).toContain('action="/ja"')
      expect(html).toContain('name="q"')
      expect(html).toContain('name="design_type_kind"')
      expect(html).toContain('name="design_type_name"')
      expect(html).not.toContain('name="lang"')
    })

    it('lists design types and button families', () => {
      expect(html).toContain('id="component-button"')
      expect(html).toContain('id="component-toggle"')
      expect(html).toContain('id="component-input"')
      expect(html).toContain('id="component-dialog"')
      expect(html).toContain('id="component-modal"')
      expect(html).toContain('id="component-card"')
      expect(html).toContain('トグル')
      for (const kind of [
        'component',
        'layout',
        'flex',
        'grid',
        'animation',
        'background',
        'icon',
        'token',
      ]) {
        expect(html).toContain(`id="type-${kind}"`)
      }
    })

    it('shows live preview cards', () => {
      expect(html).toContain('srcDoc=')
      expect(html).toContain('sandbox=""')
      expect(html.match(/<iframe\b/g)).toHaveLength(16)
      expect(html).toContain('loading="lazy"')
      expect(html).toContain('design_type_name=button')
      expect(html).not.toContain('colorway-previews')
      expect(html).not.toContain('design-drawer')
    })

    it('hides catalog meta on cards', () => {
      expect(html).not.toContain('おすすめ')
      expect(html).not.toContain('name="favorite"')
      expect(html).not.toContain('component:button')
      expect(html).not.toContain('aria-label="ジャンル"')
    })
  })

  it('keeps language in the path and SearchQuery in the query string', async () => {
    const result = await page('/en?q=ghost')

    expect(result.response.status).toBe(200)
    expect(result.html).toContain('<html lang="en">')
    expect(result.html).toContain('action="/en"')
    expect(result.html).toContain('name="q"')
    expect(result.html).toContain('value="ghost"')
    expect(result.html).not.toContain('name="lang"')
    expect(result.html).toContain('/en/ghost-button')
    expect(result.html).toContain('srcDoc=')
    expect(result.html).toContain('sandbox=""')
  })

  it('bounds filtered SSR and preserves filters in pagination and detail links', async () => {
    const result = await page('/ja?design_type_kind=component&limit=50')
    expect(result.response.status).toBe(200)
    expect(result.html.match(/<iframe\b/g)).toHaveLength(12)
    expect(result.html).toContain('rel="next"')
    expect(result.html).toContain('offset=12')
    expect(result.html).toContain('design_type_kind=component')

    const second = await page('/ja?design_type_kind=component&offset=12')
    expect(second.response.status).toBe(200)
    expect(second.html.match(/<iframe\b/g)).toHaveLength(12)
    expect(second.html).toContain('rel="prev"')
    expect(second.html).toContain('offset=24')
  })

  it('renders an empty result state', async () => {
    const result = await page('/ja?q=not-present-anywhere')

    expect(result.response.status).toBe(200)
    expect(result.html).toContain('該当するデザインはありません。')
  })

  describe('ghost-button drawer', () => {
    let status = 0
    let html = ''

    beforeAll(async () => {
      const result = await page('/ja/ghost-button')
      status = result.response.status
      html = result.html
    })

    it('opens the drawer chrome', () => {
      expect(status).toBe(200)
      expect(html).toContain('action="/ja"')
      expect(html).toContain('class="design-drawer')
      expect(html).toContain('class="design-scrim')
      expect(html).toContain('ゴーストボタン')
      expect(html).toContain('低彩度の境界線ボタン')
    })

    it('shows original HTML and CSS', () => {
      expect(html).toContain('<summary>HTML</summary>')
      expect(html).toContain('<summary>CSS</summary>')
      expect(html).toContain(
        '&lt;button type=&quot;button&quot;&gt;Save design&lt;/button&gt;',
      )
      expect(html).toContain(':root {')
      expect(html).toContain('--ink: #241c16;')
    })

    it('shows a derived Tailwind copy block', () => {
      expect(html).toContain('<summary>Tailwind</summary>')
      expect(html.match(/<details open/g)).toHaveLength(3)
      expect(html).toContain('HTMLをコピー')
      expect(html).toContain('CSSをコピー')
      expect(html).toContain('Tailwindをコピー')
      expect(html).toContain('class="copy-control"')
    })

    it('sandboxes the preview and offers colorways', () => {
      expect(html).toContain('sandbox=""')
      expect(html).toContain('srcDoc=')
      expect(html).not.toContain('allow-scripts')
      expect(html).not.toContain('allow-same-origin')
      expect(html).toContain('class="preview-heading"')
      expect(html).toContain('色彩')
      expect(html).toContain('type="radio"')
      expect(html).toContain('value="warm"')
      expect(html).toContain('value="mono"')
      expect(html).toContain('value="dark"')
      expect(html).toContain('モノクロ')
      expect(html).toContain('ダーク')
    })

    it('hides catalog meta in the drawer', () => {
      expect(html).not.toContain('おすすめ')
      expect(html).not.toContain('aria-label="genres"')
      expect(html).not.toContain('aria-label="tags"')
      expect(html).not.toContain('種類:')
    })
  })

  it.each([
    '/fr',
    '/ja/not-here',
    '/ja/not_here',
    '/ja/new',
    '/ja/ghost-button/edit',
    '/ja/designs',
    '/ja/designs/ghost-button',
  ])('returns 404 for unsupported UI path %s', async (path) => {
    expect((await page(path)).response.status).toBe(404)
  })

  it('rejects lang as a SearchQuery key before calling the server function', () => {
    expect(() => validateUiSearch({ lang: 'en' })).toThrow(
      'Invalid search query',
    )
  })

  it('names the copy confirmation as 「○○をコピーしました」', () => {
    expect(copy('copiedHtml', 'ja')).toBe('HTMLをコピーしました')
    expect(copy('copiedCss', 'ja')).toBe('CSSをコピーしました')
    expect(copy('copiedTailwind', 'ja')).toBe('Tailwindをコピーしました')
    expect(copy('copiedHtml', 'en')).toBe('Copied HTML')
    expect(copy('copiedCss', 'en')).toBe('Copied CSS')
    expect(copy('copiedTailwind', 'en')).toBe('Copied Tailwind')
  })

  it('keeps list and overlay routes on the same scroll restoration key', () => {
    expect(overlayScrollKey({ pathname: '/ja', searchStr: '' })).toBe('/ja')
    expect(
      overlayScrollKey({ pathname: '/ja/ghost-button', searchStr: '' }),
    ).toBe('/ja')
    expect(
      overlayScrollKey({ pathname: '/en/ghost-button', searchStr: '?q=ghost' }),
    ).toBe('/en?q=ghost')
  })
})
