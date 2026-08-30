import type { Design } from '../contracts/generated/design'
import type { McpDesignSummary } from '../contracts/generated/mcp-design-summary'
import type { SearchQuery } from '../contracts/generated/search-query'
import { toDesignSummary } from '../contracts/mappers'
import {
  readAllDesigns,
  readDesignById,
} from '../persistence/catalog-repository'

export interface DesignSearchResult {
  items: McpDesignSummary[]
  total: number
}

function includesQuery(design: Design, q: string | undefined): boolean {
  if (!q) return true
  const needle = q.toLocaleLowerCase()
  return [
    design.name.ja,
    design.name.en,
    design.description.ja,
    design.description.en,
  ]
    .join('\n')
    .toLocaleLowerCase()
    .includes(needle)
}

function matchesDesignType(design: Design, query: SearchQuery): boolean {
  const [kind, name] = Object.entries(design.design_type)[0]
  if (query.design_type_kind && kind !== query.design_type_kind) return false
  if (query.design_type_name && name !== query.design_type_name) return false
  return true
}

function matchesQuery(design: Design, query: SearchQuery): boolean {
  if (!includesQuery(design, query.q)) return false
  if (query.genre && !design.genres.some((genre) => genre === query.genre))
    return false
  if (query.category && design.category !== query.category) return false
  if (query.tag && !design.tags.some((tag) => tag === query.tag)) return false
  if (query.favorite !== undefined && design.favorite !== query.favorite)
    return false
  return matchesDesignType(design, query)
}

export function searchDesigns(
  query: SearchQuery = {},
  origin?: string,
): DesignSearchResult {
  const matches = readAllDesigns().filter((design) =>
    matchesQuery(design, query),
  )
  const offset = query.offset ?? 0
  const limit = query.limit ?? 20
  return {
    items: matches
      .slice(offset, offset + limit)
      .map((design) => toDesignSummary(design, origin)),
    total: matches.length,
  }
}

export function getDesign(id: string): Design | undefined {
  return readDesignById(id)
}
