import { createFileRoute } from '@tanstack/react-router'

import { handleMcpRequest } from '../mcp/server'

export const Route = createFileRoute('/mcp')({
  server: {
    handlers: {
      GET: () => new Response('Method not allowed.', { status: 405 }),
      POST: ({ request }) => handleMcpRequest(request),
    },
  },
})
