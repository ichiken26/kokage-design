import { createServerFn } from '@tanstack/react-start'

import type { SearchQuery } from '../contracts/generated/search-query'
import { validateSearchQuery } from '../contracts/schemas'
import { getDesign, searchDesigns } from '../application/designs'
import { getWebCatalog } from '../application/web-catalog'
import { hasUiFilters } from '../ui/search'

export const loadCatalogView = createServerFn({ method: 'GET' })
  .validator((query: SearchQuery) => {
    if (!validateSearchQuery(query)) throw new Error('Invalid search query')
    return query
  })
  .handler(({ data }) => getWebCatalog(data, hasUiFilters(data)))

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
