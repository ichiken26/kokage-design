import { exports as workerExports } from 'cloudflare:workers'
import { describe, expect, it } from 'vitest'

describe('home route', () => {
  it('redirects the root to the Japanese application shell', async () => {
    const response = await workerExports.default.fetch(
      new Request('https://example.test/', { redirect: 'manual' }),
    )

    expect(response.status).toBe(307)
    expect(response.headers.get('location')).toBe('/ja')
  })
})
