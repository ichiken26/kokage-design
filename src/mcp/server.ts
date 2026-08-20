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
import { toMcpDesign } from '../contracts/mappers'
import { validateSearchQuery } from '../contracts/schemas'

function jsonContent(value: object) {
  return [{ type: 'text' as const, text: JSON.stringify(value) }]
}

function buildMcpServer(): McpServer {
  const server = new McpServer({ name: 'css-design-book', version: '1.0.0' })

  server.registerTool(
    'search_designs',
    {
      description:
        'Search the design catalog without source code. Call get_design when code is needed. The single design_type key identifies whether a result is a component, layout, grid, or another kind.',
      inputSchema: fromJsonSchema(mcpSchemas.searchQuery),
      outputSchema: fromJsonSchema(mcpSchemas.mcpSearchResult),
    },
    (input) => {
      if (!validateSearchQuery(input)) throw new Error('Invalid search query')
      const output = searchDesigns(input)
      return { content: jsonContent(output), structuredContent: output }
    },
  )

  server.registerTool(
    'get_design',
    {
      description:
        'Return one complete design with HTML_example and CSS_example. Inspect the single design_type key to distinguish components from layouts and other kinds.',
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
      const output = toMcpDesign(design)
      return { content: jsonContent(output), structuredContent: output }
    },
  )

  return server
}

const handler = createMcpHandler(buildMcpServer, {
  legacy: 'stateless',
  responseMode: 'json',
})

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
  return rejected ? Promise.resolve(rejected) : handler.fetch(request)
}
