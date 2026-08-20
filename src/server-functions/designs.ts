import { createServerFn } from '@tanstack/react-start'

import type { SearchQuery } from '../contracts/generated/search-query'
import { validateSearchQuery } from '../contracts/schemas'
import { getDesign, searchDesigns } from '../application/designs'

export const searchDesignsServer = createServerFn({ method: 'GET' })
  .validator((input: SearchQuery) => {
    if (!validateSearchQuery(input)) throw new Error('Invalid search query')
    return input
  })
  .handler(({ data }) => searchDesigns(data))

export const getDesignServer = createServerFn({ method: 'GET' })
  .validator((id: unknown) =>
    typeof id === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(id) ? id : undefined,
  )
  .handler(({ data }) => (data ? getDesign(data) : undefined))
