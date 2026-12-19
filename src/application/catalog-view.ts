import type { Design } from '../contracts/generated/design'
import type { SearchQuery } from '../contracts/generated/search-query'
import { defaultColorCss, defaultColorId } from '../domain/colorway'
import { filterDesigns } from './design-selection'

export const overviewPreviewLimit = 2
export const catalogPageSize = 12

export interface CatalogCard {
  id: string
  name: Design['name']
  description: Design['description']
  html: string
  css: string
}

export interface CatalogGroup {
  kind: string
  total: number
  items: CatalogCard[]
  families: { name: string; total: number }[]
}

export type CatalogView =
  | { mode: 'overview'; total: number; groups: CatalogGroup[] }
  | {
      mode: 'results'
      total: number
      offset: number
      limit: number
      items: CatalogCard[]
    }

function toCard(design: Design): CatalogCard {
  return {
    id: design.id,
    name: design.name,
    description: design.description,
    html: design.html,
    css: defaultColorCss(design.css, defaultColorId(design.colors)),
  }
}

export function selectCatalogView(
  designs: readonly Design[],
  query: SearchQuery,
  filtered: boolean,
): CatalogView {
  if (filtered) {
    const matches = filterDesigns(designs, query)
    const limit = Math.min(query.limit ?? catalogPageSize, catalogPageSize)
    const lastOffset = Math.max(
      0,
      Math.floor((matches.length - 1) / limit) * limit,
    )
    const requestedOffset = query.offset ?? 0
    const offset = requestedOffset >= matches.length ? lastOffset : requestedOffset
    return {
      mode: 'results',
      total: matches.length,
      offset,
      limit,
      items: matches.slice(offset, offset + limit).map(toCard),
    }
  }

  // Keep the full counts and navigation without sending the full catalog to SSR.
  const groups = new Map<string, CatalogGroup>()
  const familyCounts = new Map<string, number>()
  for (const design of designs) {
    const [kind, name] = Object.entries(design.design_type)[0]
    let group = groups.get(kind)
    if (!group) {
      group = { kind, total: 0, items: [], families: [] }
      groups.set(kind, group)
    }
    group.total++
    if (group.items.length < overviewPreviewLimit) {
      group.items.push(toCard(design))
    }
    if (kind === 'component') {
      familyCounts.set(name, (familyCounts.get(name) ?? 0) + 1)
    }
  }
  const components = groups.get('component')
  if (components) {
    components.families = Array.from(familyCounts, ([name, total]) => ({
      name,
      total,
    }))
  }
  return {
    mode: 'overview',
    total: designs.length,
    groups: [...groups.values()],
  }
}
