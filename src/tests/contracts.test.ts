import { describe, expect, it } from 'vitest'

import { toDesignSummary, toMcpDesign } from '../contracts/mappers'
import {
  inspectCatalogEntry,
  inspectDesign,
  inspectSearchQuery,
  validateErrorBody,
  validateMcpDesign,
  validateMcpDesignSummary,
} from '../contracts/schemas'
import type { Design } from '../contracts/generated/design'

const design: Design = {
  id: 'ghost-button',
  name: 'Ghost Button',
  description: '低彩度の境界線ボタン',
  genres: ['chic', 'simple'],
  design_type: { component: 'button' },
  category: 'button',
  tags: ['ghost', 'border'],
  favorite: false,
  html: '<button type="button">Save</button>',
  css: 'button { border: 1px solid currentColor; }',
  source_url: null,
  created_at: '2026-08-21T00:00:00Z',
  updated_at: '2026-08-21T00:00:00Z',
}

const catalogEntry = {
  name: design.name,
  description: design.description,
  genres: design.genres,
  design_type: design.design_type,
  category: design.category,
  tags: design.tags,
  favorite: design.favorite,
  source_url: design.source_url,
  created_at: design.created_at,
  updated_at: design.updated_at,
}

function withoutKey(record: object, omittedKey: string): object {
  return Object.fromEntries(
    Object.entries(record).filter(([key]) => key !== omittedKey),
  )
}

describe('JSON Schema contracts', () => {
  it('accepts complete Design and CatalogEntry fixtures', () => {
    expect(inspectDesign(design).valid).toBe(true)
    expect(inspectCatalogEntry(catalogEntry).valid).toBe(true)
  })

  it('rejects additional properties and id in CatalogEntry', () => {
    expect(inspectDesign({ ...design, extra: true }).valid).toBe(false)
    expect(inspectCatalogEntry({ ...catalogEntry, id: design.id }).valid).toBe(
      false,
    )
  })

  it('requires CatalogEntry timestamps and classification metadata', () => {
    for (const key of [
      'created_at',
      'updated_at',
      'category',
      'tags',
      'favorite',
    ]) {
      expect(inspectCatalogEntry(withoutKey(catalogEntry, key)).valid).toBe(
        false,
      )
    }
  })

  it('rejects empty and multi-key design types', () => {
    expect(inspectDesign({ ...design, design_type: {} }).valid).toBe(false)
    expect(
      inspectDesign({
        ...design,
        design_type: { component: 'button', layout: 'stack' },
      }).valid,
    ).toBe(false)
  })

  it('accepts icon and token design types', () => {
    expect(
      inspectDesign({ ...design, design_type: { icon: 'arrow' } }).valid,
    ).toBe(true)
    expect(
      inspectDesign({ ...design, design_type: { token: 'color' } }).valid,
    ).toBe(true)
  })

  it('rejects unknown genres and invalid timestamps', () => {
    expect(inspectDesign({ ...design, genres: ['loud'] }).valid).toBe(false)
    expect(
      inspectCatalogEntry({ ...catalogEntry, created_at: '2026-08-21' }).valid,
    ).toBe(false)
  })

  it('keeps SearchQuery closed and bounded', () => {
    expect(
      inspectSearchQuery({ q: 'button', favorite: true, limit: 20 }).valid,
    ).toBe(true)
    expect(inspectSearchQuery({ lang: 'ja' }).valid).toBe(false)
    expect(inspectSearchQuery({ limit: 51 }).valid).toBe(false)
  })

  it('restricts public error codes', () => {
    expect(validateErrorBody({ error: 'Missing', code: 'not_found' })).toBe(
      true,
    )
    expect(validateErrorBody({ error: 'No', code: 'unsupported_markup' })).toBe(
      false,
    )
    expect(
      validateErrorBody({
        error: 'Missing',
        code: 'not_found',
        stack: 'secret',
      }),
    ).toBe(false)
  })
})

describe('MCP mappings', () => {
  it('maps html/css once and omits timestamps from the MCP detail', () => {
    const mapped = toMcpDesign(design)

    expect(validateMcpDesign(mapped)).toBe(true)
    expect(mapped.HTML_example).toBe(design.html)
    expect(mapped.CSS_example).toBe(design.css)
    expect(mapped).not.toHaveProperty('html')
    expect(mapped).not.toHaveProperty('css')
    expect(mapped).not.toHaveProperty('created_at')
    expect(mapped).not.toHaveProperty('updated_at')
    expect(validateMcpDesign({ ...mapped, extra: true })).toBe(false)
  })

  it('creates code-free summaries', () => {
    const summary = toDesignSummary(design)

    expect(validateMcpDesignSummary(summary)).toBe(true)
    expect(summary).not.toHaveProperty('html')
    expect(summary).not.toHaveProperty('css')
    expect(summary).not.toHaveProperty('HTML_example')
    expect(summary).not.toHaveProperty('CSS_example')
    expect(validateMcpDesignSummary({ ...summary, extra: true })).toBe(false)
  })
})
