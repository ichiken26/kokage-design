import {
  createMcpHandler,
  fromJsonSchema,
  hostHeaderValidationResponse,
  McpServer,
  originValidationResponse,
} from '@modelcontextprotocol/server'
import { env } from 'cloudflare:workers'
import { mcpSchemas } from 'virtual:api-specs'

import { getDesign, searchDesigns } from '../application/designs'
import type { SearchQuery } from '../contracts/generated/search-query'
import { toMcpDesign } from '../contracts/mappers'
import { validateSearchQuery } from '../contracts/schemas'

const publicLanguage = 'ja'
const publicFilterKeys = [
  'q',
  'genre',
  'category',
  'tag',
  'design_type_kind',
  'design_type_name',
] as const satisfies ReadonlyArray<keyof SearchQuery>

function jsonContent(value: object) {
  return [{ type: 'text' as const, text: JSON.stringify(value) }]
}

function publicCatalogUrl(
  origin: string,
  query: SearchQuery,
  id?: string,
): string {
  const path = id
    ? `/${publicLanguage}/${encodeURIComponent(id)}`
    : `/${publicLanguage}`
  const url = new URL(path, origin)
  for (const key of publicFilterKeys) {
    const value = query[key]
    if (typeof value === 'string' && value) url.searchParams.set(key, value)
  }
  if (query.favorite !== undefined) {
    url.searchParams.set('favorite', String(query.favorite))
  }
  return url.href
}

function buildMcpServer(origin: string): McpServer {
  const server = new McpServer({ name: 'css-design-book', version: '1.0.0' })

  server.registerTool(
    'search_designs',
    {
      description:
        'Search the design catalog without source code. Returns a search_url plus a detail_url for every result. Call get_design when code is needed. The single design_type key identifies whether a result is a component, layout, grid, or another kind.',
      inputSchema: fromJsonSchema(mcpSchemas.searchQuery),
      outputSchema: fromJsonSchema(mcpSchemas.mcpSearchResult),
    },
    (input) => {
      if (!validateSearchQuery(input)) throw new Error('Invalid search query')
      const result = searchDesigns(input, origin)
      const output = {
        items: result.items.map(({ url: _url, ...item }) => ({
          ...item,
          detail_url: publicCatalogUrl(origin, input, item.id),
        })),
        total: result.total,
        search_url: publicCatalogUrl(origin, input),
      }
      return { content: jsonContent(output), structuredContent: output }
    },
  )

  server.registerTool(
    'get_design',
    {
      description:
        'Return one complete design with HTML_example, CSS_example, and url for the public detail page (/{lang}/{id}, Japanese). Inspect the single design_type key to distinguish components from layouts and other kinds.',
      inputSchema: fromJsonSchema(mcpSchemas.getDesignInput),
      outputSchema: fromJsonSchema(mcpSchemas.mcpDesign),
    },
    (input) => {
      const id = (input as { id: string }).id
      const design = getDesign(id)
      if (!design) {
        return {
          isError: true,
          content: [{ type: 'text', text: 'not found' }],
        }
      }
      const output = toMcpDesign(design, origin)
      return { content: jsonContent(output), structuredContent: output }
    },
  )

  return server
}

function allowedHostnames(request: Request): string[] {
  const configured = (env.MCP_ALLOWED_HOSTS ?? '')
    .split(',')
    .map((hostname) => hostname.trim().toLocaleLowerCase())
    .filter(Boolean)
  const requestHostname = new URL(request.url).hostname.toLocaleLowerCase()
  const workersDevHostname = /^kokage-design\.[a-z0-9-]+\.workers\.dev$/.test(
    requestHostname,
  )
    ? [requestHostname]
    : []
  return [
    'localhost',
    '127.0.0.1',
    '[::1]',
    'example.test',
    ...workersDevHostname,
    ...configured,
  ]
}

export function handleMcpRequest(request: Request): Promise<Response> {
  const allowed = allowedHostnames(request)
  const rejected =
    hostHeaderValidationResponse(request, allowed) ??
    originValidationResponse(request, allowed)
  if (rejected) return Promise.resolve(rejected)
  const origin = new URL(request.url).origin
  return createMcpHandler(() => buildMcpServer(origin), {
    legacy: 'stateless',
    responseMode: 'json',
  }).fetch(request)
}
