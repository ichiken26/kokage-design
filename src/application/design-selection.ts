import type { Design } from '../contracts/generated/design'
import type { SearchQuery } from '../contracts/generated/search-query'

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

export function filterDesigns(
  designs: readonly Design[],
  query: SearchQuery,
): Design[] {
  return designs.filter((design) => matchesQuery(design, query))
}
