import { describe, expect, it } from 'vitest'

import * as application from '../application/designs'
import { getDesign, searchDesigns } from '../application/designs'
import { UnsafeCatalogContentError } from '../domain/catalog-safety'
import { composeCatalogDesign } from '../persistence/catalog-repository'

const metadata = {
  name: 'Test Button',
  description: 'A small button',
  genres: ['simple'],
  design_type: { component: 'button' },
  category: 'button',
  tags: ['test'],
  favorite: false,
  source_url: null,
  created_at: '2026-08-21T00:00:00Z',
  updated_at: '2026-08-21T00:00:00Z',
}

const validInput = {
  id: 'test-button',
  metadata,
  html: '<button type="button">Test</button>',
  css: 'button { color: #222; }',
}

describe('catalog repository', () => {
  it('loads a real catalog entry without Node fs', () => {
    const design = getDesign('ghost-button')

    expect(design?.html).toContain('<button type="button">')
    expect(design?.tags).toContain('ghost')
    expect(design?.created_at).toBe('2026-08-21T00:00:00Z')
  })

  it('composes a valid catalog set', () => {
    expect(composeCatalogDesign(validInput)).toMatchObject({
      id: 'test-button',
      category: 'button',
      favorite: false,
    })
  })

  it.each([
    '<script>alert(1)</script>',
    '<button type="button" onclick="alert(1)">x</button>',
    '<a href="javascript:alert(1)">x</a>',
    '<iframe src="/elsewhere"></iframe>',
    '<object data="/elsewhere"></object>',
    '<embed src="/elsewhere">',
    '<meta http-equiv="refresh" content="0;url=/">',
  ])('rejects unsafe markup: %s', (html) => {
    expect(() => composeCatalogDesign({ ...validInput, html })).toThrow(
      UnsafeCatalogContentError,
    )
  })

  it.each([
    '@import "https://example.com/x.css";',
    '@import url("//example.com/x.css");',
    '.x { background: url(https://example.com/tracker); }',
    '.x { background: url("//example.com/tracker"); }',
  ])('rejects network CSS: %s', (css) => {
    expect(() => composeCatalogDesign({ ...validInput, css })).toThrow(
      UnsafeCatalogContentError,
    )
  })

  it('allows fragment and data URLs in CSS', () => {
    const css =
      '.a{mask:url("#shape")}.b{background:url(data:image/png;base64,AA)}'
    expect(composeCatalogDesign({ ...validInput, css }).css).toBe(css)
  })

  it.each([
    { ...metadata, name: '' },
    { ...metadata, genres: ['unknown'] },
    { ...metadata, design_type: { component: 'button', grid: 'cards' } },
    { ...metadata, id: 'must-not-be-here' },
  ])('rejects invalid metadata', (invalidMetadata) => {
    expect(() =>
      composeCatalogDesign({ ...validInput, metadata: invalidMetadata }),
    ).toThrow(/Invalid catalog entry/)
  })

  it('rejects missing HTML and CSS content', () => {
    expect(() => composeCatalogDesign({ ...validInput, html: '' })).toThrow(
      /composed Design is invalid/,
    )
    expect(() => composeCatalogDesign({ ...validInput, css: '' })).toThrow(
      /composed Design is invalid/,
    )
  })
})

describe('application searches', () => {
  it('exports only the two read operations', () => {
    expect(Object.keys(application).sort()).toEqual([
      'getDesign',
      'searchDesigns',
    ])
  })

  it('filters by every SearchQuery classification', () => {
    expect(searchDesigns({ q: 'ghost' }).items[0]?.id).toBe('ghost-button')
    expect(searchDesigns({ genre: 'soft' }).items[0]?.id).toBe('native-details')
    expect(searchDesigns({ category: 'overlay' }).items[0]?.id).toBe(
      'open-dialog',
    )
    expect(searchDesigns({ tag: 'sidebar' }).items[0]?.id).toBe('minimal-grid')
    expect(searchDesigns({ favorite: true }).total).toBe(2)
    expect(searchDesigns({ design_type_kind: 'grid' }).items[0]?.id).toBe(
      'minimal-grid',
    )
    expect(
      searchDesigns({
        design_type_kind: 'component',
        design_type_name: 'dialog',
      }).items[0]?.id,
    ).toBe('open-dialog')
  })

  it('applies offset and limit after computing total', () => {
    const result = searchDesigns({ limit: 1, offset: 1 })
    expect(result.items).toHaveLength(1)
    expect(result.total).toBe(4)
  })

  it('returns undefined for an absent id', () => {
    expect(getDesign('not-here')).toBeUndefined()
  })
})
