import type { SearchQuery } from '../contracts/generated/search-query'
import { readAllDesigns } from '../persistence/catalog-repository'
import { selectCatalogView } from './catalog-view'

export function getWebCatalog(query: SearchQuery, filtered: boolean) {
  return selectCatalogView(readAllDesigns(), query, filtered)
}
