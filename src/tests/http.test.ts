import { exports as workerExports } from 'cloudflare:workers'
import { describe, expect, it } from 'vitest'

describe('HTTP contracts', () => {
  it('returns a code-free summary list', async () => {
    const response = await workerExports.default.fetch(
      'https://example.test/api/designs?genre=chic&limit=50',
    )
    const body = await response.json<{
      items: Array<Record<string, unknown>>
      total: number
    }>()

    expect(response.status).toBe(200)
    expect(body.total).toBeGreaterThanOrEqual(1)
    expect(body.items.map((item) => item.id)).toContain('ghost-button')
    const ghost = body.items.find((item) => item.id === 'ghost-button')
    expect(ghost?.url).toBe('https://example.test/ja/ghost-button')
    expect(body.items[0]).not.toHaveProperty('html')
    expect(body.items[0]).not.toHaveProperty('css')
  })

  it('returns a complete Design detail', async () => {
    const response = await workerExports.default.fetch(
      'https://example.test/api/designs/ghost-button',
    )
    const body = await response.json<Record<string, unknown>>()

    expect(response.status).toBe(200)
    expect(body.html).toContain('<button type="button">')
    expect(body.css).toEqual(
      expect.objectContaining({
        warm: expect.stringContaining('border: 1px solid currentColor'),
        mono: expect.any(String),
        dark: expect.any(String),
      }),
    )
  })

  it('returns a closed ErrorBody for a missing id', async () => {
    const response = await workerExports.default.fetch(
      'https://example.test/api/designs/not-here',
    )

    expect(response.status).toBe(404)
    expect(await response.json()).toEqual({
      error: 'Design not found',
      code: 'not_found',
    })
  })

  it.each(['limit=0', 'favorite=yes', 'genre=unknown', 'lang=ja', 'q=a&q=b'])(
    'returns bad_request for invalid query %s',
    async (query) => {
      const response = await workerExports.default.fetch(
        `https://example.test/api/designs?${query}`,
      )

      expect(response.status).toBe(400)
      expect(await response.json()).toEqual({
        error: 'Invalid search query',
        code: 'bad_request',
      })
    },
  )

  it('serves the OpenAPI 3.1 document', async () => {
    const response = await workerExports.default.fetch(
      'https://example.test/openapi.json',
    )
    const body = await response.json<{
      openapi: string
      paths: Record<string, unknown>
    }>()

    expect(response.status).toBe(200)
    expect(body.openapi).toBe('3.1.0')
    expect(JSON.stringify(body)).not.toMatch(/\.\/[^"#]+\.schema\.json/)
    expect(body.paths).toHaveProperty('/api/designs')
  })

  it.each([
    ['POST', '/api/designs'],
    ['PUT', '/api/designs/ghost-button'],
    ['PATCH', '/api/designs/ghost-button'],
    ['DELETE', '/api/designs/ghost-button'],
    ['POST', '/openapi.json'],
  ])('does not expose %s %s', async (method, path) => {
    const response = await workerExports.default.fetch(
      new Request(`https://example.test${path}`, { method }),
    )

    expect(response.status).toBe(405)
  })

  it('documents only GET operations on the public HTTP paths', async () => {
    const response = await workerExports.default.fetch(
      'https://example.test/openapi.json',
    )
    const body = await response.json<{
      paths: Record<string, Record<string, unknown>>
    }>()

    const methodNames = new Set(['get', 'post', 'put', 'patch', 'delete'])
    for (const pathItem of Object.values(body.paths)) {
      const operations = Object.keys(pathItem).filter((key) =>
        methodNames.has(key),
      )
      expect(operations).toEqual(['get'])
    }
  })
})
