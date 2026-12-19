import { describe, expect, it } from 'vitest'

import * as application from '../application/designs'
import type { Design } from '../contracts/generated/design'
import { getDesign, searchDesigns } from '../application/designs'
import {
  parseCatalogMetaPath,
  catalogFolderFromDesignType,
} from '../domain/catalog-path'
import { UnsafeCatalogContentError } from '../domain/catalog-safety'
import { composeCatalogDesign } from '../persistence/catalog-repository'
import { componentFamilyOrder } from '../ui/design-types'

const metadata = {
  name: { ja: 'テストボタン', en: 'Test Button' },
  description: { ja: '小さなボタン', en: 'A small button' },
  genres: ['simple'],
  category: 'button',
  tags: ['test'],
  favorite: false,
  created_at: '2026-08-21T00:00:00Z',
  updated_at: '2026-08-21T00:00:00Z',
}

const sheet = 'button { color: #222; }'
const colors: Design['colors'] = [
  { id: 'warm', is_default: true, color_name: { ja: '暖色', en: 'Warm' } },
  { id: 'mono', is_default: false, color_name: { ja: 'モノクロ', en: 'Mono' } },
  { id: 'dark', is_default: false, color_name: { ja: 'ダーク', en: 'Dark' } },
]
const validInput = {
  id: 'test-button',
  design_type: { component: 'button' as const },
  metadata,
  html: '<button type="button">Test</button>',
  css: { warm: sheet, mono: sheet, dark: sheet },
  colors,
}

describe('catalog repository', () => {
  it('loads a real catalog entry without Node fs', () => {
    const design = getDesign('ghost-button')

    expect(design?.html).toContain('<button type="button">')
    expect(design?.tags).toContain('ghost')
    expect(design?.design_type).toEqual({ component: 'button' })
    expect(design?.colors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'warm',
          is_default: true,
          color_name: { ja: '暖色', en: 'Warm' },
        }),
      ]),
    )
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
    expect(() =>
      composeCatalogDesign({
        ...validInput,
        css: { warm: css, mono: css, dark: css },
      }),
    ).toThrow(UnsafeCatalogContentError)
  })

  it('allows fragment and data URLs in CSS', () => {
    const css =
      '.a{mask:url("#shape")}.b{background:url(data:image/png;base64,AA)}'
    const embeddedColors = { warm: css, mono: css, dark: css }
    expect(composeCatalogDesign({ ...validInput, css: embeddedColors }).css).toEqual(
      embeddedColors,
    )
  })

  it.each([
    { ...metadata, name: '' },
    { ...metadata, genres: ['unknown'] },
    { ...metadata, design_type: { component: 'button' } },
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
    expect(() =>
      composeCatalogDesign({
        ...validInput,
        css: { ...validInput.css, warm: '' },
      }),
    ).toThrow(/composed Design is invalid/)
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
    expect(searchDesigns({ q: '低彩度' }).items[0]?.id).toBe('ghost-button')
    expect(searchDesigns({ q: 'Low-chroma' }).items[0]?.id).toBe('ghost-button')
    expect(
      searchDesigns({ genre: 'soft', limit: 50 }).items.map((item) => item.id),
    ).toContain('native-details')
    expect(searchDesigns({ category: 'overlay' }).items[0]?.id).toBe(
      'open-dialog',
    )
    expect(searchDesigns({ tag: 'sidebar' }).items[0]?.id).toBe('minimal-grid')
    expect(searchDesigns({ favorite: true }).total).toBeGreaterThanOrEqual(2)
    expect(
      searchDesigns({ favorite: true }).items.map((item) => item.id),
    ).toContain('ghost-button')
    expect(
      searchDesigns({ design_type_kind: 'grid', limit: 50 }).items.map(
        (item) => item.id,
      ),
    ).toContain('minimal-grid')
    expect(
      searchDesigns({
        design_type_kind: 'component',
        design_type_name: 'dialog',
      }).items[0]?.id,
    ).toBe('open-dialog')
  })

  it('applies offset and limit after computing total', () => {
    const all = searchDesigns({ limit: 50 })
    const result = searchDesigns({ limit: 1, offset: 1 })
    expect(result.items).toHaveLength(1)
    expect(result.total).toBe(all.total)
    expect(result.total).toBeGreaterThan(4)
    expect(result.items[0]?.id).not.toBe(all.items[0]?.id)
  })

  it('covers every design_type kind', () => {
    for (const kind of [
      'animation',
      'background',
      'component',
      'flex',
      'grid',
      'icon',
      'layout',
      'token',
    ] as const) {
      expect(searchDesigns({ design_type_kind: kind }).total).toBeGreaterThan(0)
    }
  })

  it('covers every component family', () => {
    for (const family of componentFamilyOrder) {
      expect(
        searchDesigns({
          design_type_kind: 'component',
          design_type_name: family,
        }).total,
      ).toBeGreaterThan(0)
    }
  })

  it('returns undefined for an absent id', () => {
    expect(getDesign('not-here')).toBeUndefined()
  })

  it('loads component color files without a page stage', () => {
    const design = getDesign('ghost-button')

    expect(design?.html.trim()).toBe(
      '<button type="button">Save design</button>',
    )
    expect(design?.html).not.toContain('data-colorway')
    expect(design?.css.mono).toContain('--ink: #111;')
    expect(design?.css.mono).toContain('button {')
    expect(design?.css.mono).not.toContain('.colorways')
    expect(design?.css.warm).toContain('--ink: #241c16;')
    expect(design?.css.dark).not.toContain('background:#f7f3ea')
    expect(design?.css.mono).not.toMatch(/\b(html|body)\b/)
  })
})

describe('catalog path', () => {
  it('reads design_type from the nested catalog folders', () => {
    expect(
      parseCatalogMetaPath(
        '../../catalog/components/button/ghost-button/meta.json',
      ),
    ).toEqual({
      id: 'ghost-button',
      design_type: { component: 'button' },
    })
    expect(
      parseCatalogMetaPath('/abs/catalog/layouts/cover/cover-hero/meta.json'),
    ).toEqual({
      id: 'cover-hero',
      design_type: { layout: 'cover' },
    })
    expect(catalogFolderFromDesignType({ component: 'button' })).toBe(
      'components',
    )
  })

  it('rejects a flat catalog path', () => {
    expect(() =>
      parseCatalogMetaPath('../../catalog/ghost-button/meta.json'),
    ).toThrow(/catalog\/<kind>\/<name>\/<id>/)
  })
})
