import { exports as workerExports } from 'cloudflare:workers'
import { describe, expect, it } from 'vitest'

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
  it('sets html lang from the path', async () => {
    const japanese = await page('/ja')
    const english = await page('/en')

    expect(japanese.response.status).toBe(200)
    expect(japanese.html).toContain('<html lang="ja">')
    expect(english.response.status).toBe(200)
    expect(english.html).toContain('<html lang="en">')
  })

  it('puts search and every design type on the landing page with live previews', async () => {
    const result = await page('/ja')

    expect(result.html).toContain('action="/ja"')
    expect(result.html).toContain('name="q"')
    expect(result.html).toContain('name="design_type_kind"')
    expect(result.html).toContain('name="design_type_name"')
    expect(result.html).toContain('id="component-button"')
    expect(result.html).toContain('id="component-toggle"')
    expect(result.html).toContain('id="component-input"')
    expect(result.html).toContain('id="component-dialog"')
    expect(result.html).toContain('id="component-modal"')
    expect(result.html).toContain('id="component-card"')
    expect(result.html).toContain('トグル')
    expect(result.html).not.toContain('name="lang"')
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
      expect(result.html).toContain(`id="type-${kind}"`)
    }
    expect(result.html).toContain('/ja/ghost-button')
    expect(result.html).not.toContain('おすすめ')
    expect(result.html).not.toContain('name="favorite"')
    expect(result.html).not.toContain('component:button')
    expect(result.html).not.toContain('aria-label="ジャンル"')
    expect(result.html).toContain('srcDoc=')
    expect(result.html).toContain('sandbox=""')
    expect(result.html).toContain('Save design')
    expect(result.html).not.toContain('colorway-previews')
    expect(result.html).not.toContain('design-drawer')
  })

  it('keeps language in the path and SearchQuery in the query string', async () => {
    const result = await page('/en?q=ghost')

    expect(result.response.status).toBe(200)
    expect(result.html).toContain('action="/en"')
    expect(result.html).toContain('name="q"')
    expect(result.html).toContain('value="ghost"')
    expect(result.html).not.toContain('name="lang"')
    expect(result.html).toContain('/en/ghost-button')
    expect(result.html).toContain('srcDoc=')
    expect(result.html).toContain('sandbox=""')
  })

  it('renders an empty result state', async () => {
    const result = await page('/ja?q=not-present-anywhere')

    expect(result.response.status).toBe(200)
    expect(result.html).toContain('該当するデザインはありません。')
  })

  it('renders preview and two original-source details blocks', async () => {
    const result = await page('/ja/ghost-button')

    expect(result.response.status).toBe(200)
    expect(result.html).toContain('action="/ja"')
    expect(result.html).toContain('class="design-drawer')
    expect(result.html).toContain('class="design-scrim')
    expect(result.html).toContain('<summary>HTML</summary>')
    expect(result.html).toContain('<summary>CSS</summary>')
    expect(result.html.match(/<details open/g)).toHaveLength(2)
    expect(result.html).toContain(
      '&lt;button type=&quot;button&quot;&gt;Save design&lt;/button&gt;',
    )
    expect(result.html).toContain('sandbox=""')
    expect(result.html).toContain('srcDoc=')
    expect(result.html).not.toContain('allow-scripts')
    expect(result.html).not.toContain('allow-same-origin')
    expect(result.html).toContain('HTMLをコピー')
    expect(result.html).toContain('CSSをコピー')
    expect(result.html).toContain('class="copy-control"')
    expect(result.html).toContain('class="preview-heading"')
    expect(result.html).toContain('色彩')
    expect(result.html).toContain('type="radio"')
    expect(result.html).toContain('value="warm"')
    expect(result.html).toContain('value="mono"')
    expect(result.html).toContain('value="dark"')
    expect(result.html).toContain('モノクロ')
    expect(result.html).toContain('ダーク')
    expect(result.html).toContain(':root {')
    expect(result.html).toContain('--ink: #241c16;')
    expect(result.html).toContain('ゴーストボタン')
    expect(result.html).toContain('低彩度の境界線ボタン')
    expect(result.html).not.toContain('おすすめ')
    expect(result.html).not.toContain('aria-label="genres"')
    expect(result.html).not.toContain('aria-label="tags"')
    expect(result.html).not.toContain('種類:')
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

  it('names the copy confirmation next to each copy button', () => {
    expect(copy('copiedHtml', 'ja')).toBe('HTMLをコピーしました')
    expect(copy('copiedCss', 'ja')).toBe('CSSをコピーしました')
    expect(copy('copiedHtml', 'en')).toBe('Copied HTML')
    expect(copy('copiedCss', 'en')).toBe('Copied CSS')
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
