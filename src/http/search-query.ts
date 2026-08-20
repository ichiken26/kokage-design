import type { SearchQuery } from '../contracts/generated/search-query'
import { validateSearchQuery } from '../contracts/schemas'

function convertedValue(key: string, value: string): unknown {
  if (key === 'favorite') {
    if (value === 'true') return true
    if (value === 'false') return false
  }
  if (key === 'limit' || key === 'offset') {
    if (/^\d+$/.test(value)) return Number(value)
  }
  return value
}

export function parseSearchQuery(url: URL): SearchQuery | undefined {
  const query: Record<string, unknown> = {}
  for (const [key, value] of url.searchParams) {
    if (key in query) return undefined
    query[key] = convertedValue(key, value)
  }
  return validateSearchQuery(query) ? query : undefined
}
