import { createFileRoute } from '@tanstack/react-router'

import { openApiDocument } from '../contracts/openapi'
import { jsonResponse, rejectWriteMethods } from '../http/responses'

export const Route = createFileRoute('/openapi.json')({
  server: {
    handlers: {
      ...rejectWriteMethods,
      GET: () => jsonResponse(openApiDocument),
    },
  },
})
