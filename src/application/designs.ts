import type { Design } from '../contracts/generated/design'
import type { McpDesignSummary } from '../contracts/generated/mcp-design-summary'
import type { SearchQuery } from '../contracts/generated/search-query'
import { toDesignSummary } from '../contracts/mappers'
import { filterDesigns } from './design-selection'
import {
  readAllDesigns,
  readDesignById,
} from '../persistence/catalog-repository'

export interface DesignSearchResult {
  items: McpDesignSummary[]
  total: number
}

export function searchDesigns(
  query: SearchQuery = {},
  origin?: string,
): DesignSearchResult {
  const matches = filterDesigns(readAllDesigns(), query)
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
