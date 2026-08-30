import { exports as workerExports } from 'cloudflare:workers'
import { describe, expect, it } from 'vitest'

interface JsonRpcResponse {
  error?: { code: number; message: string }
  result?: Record<string, unknown>
}

async function callMcp(
  method: string,
  params?: object,
): Promise<{
  body: JsonRpcResponse
  response: Response
}> {
  const response = await workerExports.default.fetch(
    new Request('https://example.test/mcp', {
      method: 'POST',
      headers: {
        accept: 'application/json, text/event-stream',
        'content-type': 'application/json',
        host: 'example.test',
      },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    }),
  )
  const text = await response.text()
  const dataLine = text.split('\n').find((line) => line.startsWith('data:'))
  const body = JSON.parse(
    dataLine ? dataLine.slice(5).trim() : text,
  ) as JsonRpcResponse
  return { body, response }
}

function structuredContent(response: JsonRpcResponse): Record<string, unknown> {
  return response.result?.structuredContent as Record<string, unknown>
}

describe('MCP Streamable HTTP contracts', () => {
  it('lists exactly the two documented tools with closed input schemas', async () => {
    const { body, response } = await callMcp('tools/list')
    const tools = body.result?.tools as Array<Record<string, unknown>>

    expect(response.status).toBe(200)
    expect(tools.map((tool) => tool.name)).toEqual([
      'search_designs',
      'get_design',
    ])
    expect(tools[0]?.description).toContain('get_design')
    expect(tools[0]?.description).toContain('design_type')
    expect(tools[0]?.inputSchema).toMatchObject({
      type: 'object',
      additionalProperties: false,
    })
    expect(tools[1]?.inputSchema).toMatchObject({
      type: 'object',
      additionalProperties: false,
      required: ['id'],
    })
    expect(JSON.stringify(tools[1]?.inputSchema)).not.toContain('pattern')
  })

  it('returns code-free summaries from search_designs', async () => {
    const { body } = await callMcp('tools/call', {
      name: 'search_designs',
      arguments: { genre: 'chic', limit: 50 },
    })
    const output = structuredContent(body) as {
      items: Array<Record<string, unknown>>
      total: number
      search_url: string
    }

    expect(output.total).toBeGreaterThanOrEqual(1)
    expect(output.items.map((item) => item.id)).toContain('ghost-button')
    expect(output.search_url).toBe('https://example.test/ja?genre=chic')
    expect(
      output.items.find((item) => item.id === 'ghost-button')?.detail_url,
    ).toBe('https://example.test/ja/ghost-button?genre=chic')
    expect(JSON.stringify(output)).not.toMatch(
      /HTML_example|CSS_example|"html"|"css"/,
    )
  })

  it('returns the schema-shaped source pair from get_design', async () => {
    const { body } = await callMcp('tools/call', {
      name: 'get_design',
      arguments: { id: 'ghost-button' },
    })
    const output = structuredContent(body)

    expect(output.id).toBe('ghost-button')
    expect(output.url).toBe('https://example.test/ja/ghost-button')
    expect(output.design_type).toEqual({ component: 'button' })
    expect(output.HTML_example).toContain('<button type="button">')
    expect(output.CSS_example).toEqual(
      expect.objectContaining({
        warm: expect.stringContaining('border: 1px solid currentColor'),
      }),
    )
    expect(output.colors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: 'warm', is_default: true }),
      ]),
    )
    expect(output).not.toHaveProperty('html')
    expect(output).not.toHaveProperty('created_at')
  })

  it('uses a tool result error rather than a protocol error for a missing id', async () => {
    const { body, response } = await callMcp('tools/call', {
      name: 'get_design',
      arguments: { id: 'not-here' },
    })

    expect(response.status).toBe(200)
    expect(body).not.toHaveProperty('error')
    expect(body.result).toMatchObject({
      isError: true,
      content: [{ type: 'text', text: 'not found' }],
    })
  })

  it.each([
    { name: 'search_designs', arguments: { lang: 'ja' } },
    { name: 'search_designs', arguments: { limit: 0 } },
    { name: 'get_design', arguments: {} },
    { name: 'get_design', arguments: { id: 'ghost-button', extra: true } },
  ])('returns a closed tool error for invalid tool input', async (params) => {
    const { body } = await callMcp('tools/call', params)

    expect(body).not.toHaveProperty('error')
    expect(body.result).toMatchObject({ isError: true })
    expect(JSON.stringify(body.result)).not.toContain('stack')
  })

  it('does not expose the MCP endpoint as a browser page', async () => {
    const response = await workerExports.default.fetch(
      'https://example.test/mcp',
    )

    expect(response.status).toBe(405)
  })

  it.each([
    { headers: { host: 'attacker.example' }, label: 'untrusted Host' },
    {
      headers: { host: 'example.test', origin: 'https://attacker.example' },
      label: 'cross-site Origin',
    },
  ])('rejects $label before MCP dispatch', async ({ headers }) => {
    const requestHeaders = new Headers({
      accept: 'application/json, text/event-stream',
      'content-type': 'application/json',
    })
    for (const [name, value] of Object.entries(headers)) {
      if (value) requestHeaders.set(name, value)
    }
    const response = await workerExports.default.fetch(
      new Request('https://example.test/mcp', {
        method: 'POST',
        headers: requestHeaders,
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
      }),
    )

    expect(response.status).toBeGreaterThanOrEqual(400)
  })
})
