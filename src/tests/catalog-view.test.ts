import { describe, expect, it } from 'vitest'

import { selectCatalogView } from '../application/catalog-view'
import { readAllDesigns } from '../persistence/catalog-repository'
import { catalogHref, hasUiFilters } from '../ui/search'

const designs = readAllDesigns()

describe('bounded catalog view', () => {
  it('keeps accurate navigation counts with only two samples per kind', () => {
    const view = selectCatalogView(designs, {}, false)
    if (view.mode !== 'overview') throw new Error('Expected overview')
    expect(view.total).toBe(designs.length)
    expect(view.groups.reduce((sum, group) => sum + group.total, 0)).toBe(
      designs.length,
    )
    expect(view.groups.every((group) => group.items.length <= 2)).toBe(true)
    const components = view.groups.find((group) => group.kind === 'component')
    expect(
      components?.families.reduce((sum, family) => sum + family.total, 0),
    ).toBe(components?.total)
    expect(
      components?.families.find((family) => family.name === 'button')?.total,
    ).toBeGreaterThan(0)
  })

  it('keeps all results reachable, without overlap, in bounded pages', () => {
    const query = { design_type_kind: 'component' as const, limit: 50 }
    const allIds: string[] = []
    let total = 0
    let offset = 0
    do {
      const view = selectCatalogView(designs, { ...query, offset }, true)
      if (view.mode !== 'results') throw new Error('Expected results')
      expect(view.items.length).toBeLessThanOrEqual(12)
      expect(view.offset).toBe(offset)
      total = view.total
      allIds.push(...view.items.map((item) => item.id))
      offset += view.items.length
    } while (offset < total)
    expect(allIds).toHaveLength(total)
    expect(new Set(allIds).size).toBe(total)
    expect(allIds).toContain('ghost-button')
  })

  it('clamps out-of-range offsets and keeps an empty result empty', () => {
    const view = selectCatalogView(designs, { offset: 100000 }, true)
    if (view.mode !== 'results') throw new Error('Expected results')
    expect(view.offset + view.items.length).toBe(view.total)
    const empty = selectCatalogView(designs, { q: 'not-present-anywhere' }, true)
    expect(empty).toMatchObject({ mode: 'results', total: 0, offset: 0, items: [] })
  })

  it('retains pagination and filters for detail and back links', () => {
    const query = { q: 'ghost', favorite: false, limit: 12, offset: 24 }
    const href = catalogHref('en', query, 'ghost-button')
    const url = new URL(href, 'https://example.test')
    expect(url.pathname).toBe('/en/ghost-button')
    expect(Object.fromEntries(url.searchParams)).toEqual({
      q: 'ghost',
      favorite: 'false',
      limit: '12',
      offset: '24',
    })
    expect(hasUiFilters({ offset: 24 })).toBe(true)
    expect(hasUiFilters({ limit: 12 })).toBe(true)
    expect(hasUiFilters({})).toBe(false)
  })
})
