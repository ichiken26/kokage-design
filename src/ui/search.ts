import type { SearchQuery } from '../contracts/generated/search-query'
import { validateSearchQuery } from '../contracts/schemas'

function convertSearchValue(key: string, value: unknown): unknown {
  if (key === 'favorite' && value === 'true') return true
  if (key === 'favorite' && value === 'false') return false
  if ((key === 'limit' || key === 'offset') && typeof value === 'string') {
    if (/^\d+$/.test(value)) return Number(value)
  }
  return value
}

export function validateUiSearch(search: Record<string, unknown>): SearchQuery {
  const converted = Object.fromEntries(
    Object.entries(search).map(([key, value]) => [
      key,
      convertSearchValue(key, value),
    ]),
  )
  if (!validateSearchQuery(converted)) throw new Error('Invalid search query')
  return converted
}
