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

export function hasUiFilters(query: SearchQuery): boolean {
  return Boolean(
    query.q ||
      query.genre ||
      query.category ||
      query.tag ||
      query.favorite !== undefined ||
      query.design_type_kind ||
      query.design_type_name ||
      query.limit !== undefined ||
      (query.offset ?? 0) > 0,
  )
}

export function catalogHref(
  language: string,
  query: SearchQuery = {},
  id?: string,
): string {
  const path = id ? `/${language}/${id}` : `/${language}`
  const params = new URLSearchParams()
  if (query.q) params.set('q', query.q)
  if (query.genre) params.set('genre', query.genre)
  if (query.category) params.set('category', query.category)
  if (query.tag) params.set('tag', query.tag)
  if (query.design_type_kind) params.set('design_type_kind', query.design_type_kind)
  if (query.design_type_name) params.set('design_type_name', query.design_type_name)
  if (query.favorite !== undefined) {
    params.set('favorite', String(query.favorite))
  }
  if (query.limit !== undefined) params.set('limit', String(query.limit))
  if (query.offset) params.set('offset', String(query.offset))
  const qs = params.toString()
  return qs ? `${path}?${qs}` : path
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

