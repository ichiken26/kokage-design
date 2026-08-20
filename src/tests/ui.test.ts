import { exports as workerExports } from 'cloudflare:workers'
import { describe, expect, it } from 'vitest'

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
  it('renders Japanese and English landing copy from the path', async () => {
    const japanese = await page('/ja')
    const english = await page('/en')

    expect(japanese.response.status).toBe(200)
    expect(japanese.html).toContain('<html lang="ja">')
    expect(japanese.html).toContain('HTML と CSS のデザイン辞書')
    expect(english.response.status).toBe(200)
    expect(english.html).toContain('<html lang="en">')
    expect(english.html).toContain('A design dictionary for HTML and CSS')
  })

  it('keeps language in the path and SearchQuery in the query string', async () => {
    const result = await page('/en/designs?q=ghost&favorite=true')

    expect(result.response.status).toBe(200)
    expect(result.html).toContain('action="/en/designs"')
    expect(result.html).toContain('name="q"')
    expect(result.html).toContain('value="ghost"')
    expect(result.html).not.toContain('name="lang"')
    expect(result.html).toContain('/en/designs/ghost-button')
  })

  it('renders an empty result state', async () => {
    const result = await page('/ja/designs?q=not-present-anywhere')

    expect(result.response.status).toBe(200)
    expect(result.html).toContain('該当するデザインはありません。')
  })

  it('renders preview and two original-source details blocks', async () => {
    const result = await page('/ja/designs/ghost-button')

    expect(result.response.status).toBe(200)
    expect(result.html.match(/<details/g)).toHaveLength(2)
    expect(result.html).toContain('<summary>HTML</summary>')
    expect(result.html).toContain('<summary>CSS</summary>')
    expect(result.html).toContain(
      '&lt;button type=&quot;button&quot;&gt;Save design&lt;/button&gt;',
    )
    expect(result.html).toContain('sandbox=""')
    expect(result.html).toContain('srcDoc=')
    expect(result.html).not.toContain('allow-scripts')
    expect(result.html).not.toContain('allow-same-origin')
    expect(result.html).toContain('HTMLをコピー')
    expect(result.html).toContain('CSSをコピー')
  })

  it.each([
    '/fr',
    '/ja/designs/not-here',
    '/ja/designs/not_here',
    '/ja/designs/new',
    '/ja/designs/ghost-button/edit',
  ])('returns 404 for unsupported UI path %s', async (path) => {
    expect((await page(path)).response.status).toBe(404)
  })

  it('rejects lang as a SearchQuery key before calling the server function', () => {
    expect(() => validateUiSearch({ lang: 'en' })).toThrow(
      'Invalid search query',
    )
  })
})
