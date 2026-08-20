import { createFileRoute } from '@tanstack/react-router'

import { getDesign } from '../application/designs'
import {
  errorResponse,
  jsonResponse,
  rejectWriteMethods,
} from '../http/responses'

export const Route = createFileRoute('/api/designs/$id')({
  server: {
    handlers: {
      ...rejectWriteMethods,
      GET: ({ params }) => {
        const design = getDesign(params.id)
        if (!design) {
          return errorResponse(
            { error: 'Design not found', code: 'not_found' },
            404,
          )
        }
        return jsonResponse(design)
      },
    },
  },
})
