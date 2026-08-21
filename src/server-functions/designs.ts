import { createServerFn } from '@tanstack/react-start'

import type { Design } from '../contracts/generated/design'
import type { SearchQuery } from '../contracts/generated/search-query'
import { validateSearchQuery } from '../contracts/schemas'
import { getDesign, searchDesigns } from '../application/designs'

const pageSize = 50

export async function loadMatchingDesigns(query: SearchQuery = {}) {
  if (!validateSearchQuery(query)) throw new Error('Invalid search query')
  const { limit: _limit, offset: _offset, ...filters } = query
  const first = searchDesigns({ ...filters, limit: pageSize, offset: 0 })
  const summaries = [...first.items]
  for (let offset = pageSize; offset < first.total; offset += pageSize) {
    summaries.push(
      ...searchDesigns({ ...filters, limit: pageSize, offset }).items,
    )
  }
  const items = summaries
    .map((item) => getDesign(item.id))
    .filter((item): item is Design => item !== undefined)
  return { total: first.total, items }
}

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
