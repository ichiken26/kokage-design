import { createFileRoute } from '@tanstack/react-router'

import { searchDesigns } from '../application/designs'
import {
  errorResponse,
  jsonResponse,
  rejectWriteMethods,
} from '../http/responses'
import { parseSearchQuery } from '../http/search-query'

export const Route = createFileRoute('/api/designs')({
  server: {
    handlers: {
      ...rejectWriteMethods,
      GET: ({ request }) => {
        const query = parseSearchQuery(new URL(request.url))
        if (!query) {
          return errorResponse(
            { error: 'Invalid search query', code: 'bad_request' },
            400,
          )
        }
        return jsonResponse(
          searchDesigns(query, new URL(request.url).origin),
        )
      },
    },
  },
})
