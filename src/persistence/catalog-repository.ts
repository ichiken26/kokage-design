import type { CatalogEntry } from '../contracts/generated/catalog-entry'
import type { ColorEntry } from '../contracts/generated/color-entry'
import type { Design } from '../contracts/generated/design'
import {
  validateCatalogEntry,
  validateColorEntry,
  validateDesign,
} from '../contracts/schemas'
import { parseCatalogMetaPath } from '../domain/catalog-path'
import { assertSafeCss, assertSafeMarkup } from '../domain/catalog-safety'
import { defaultColorId } from '../domain/colorway'
import catalogCssSources from 'virtual:catalog-css'

interface RawModule {
  default: string
}

function rawSources(
  modules: Record<string, RawModule>,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(modules).map(([path, module]) => [path, module.default]),
  )
}

const metadataModules = rawSources(
  import.meta.glob('../../catalog/*/*/*/meta.json', {
    eager: true,
    query: '?raw',
  }),
)

const htmlModules = rawSources(
  import.meta.glob('../../catalog/*/*/*/example.html', {
    eager: true,
    query: '?raw',
  }),
)

const cssModules = catalogCssSources

const colorJsonModules = rawSources(
  import.meta.glob('../../catalog/*/*/*/*/example.json', {
    eager: true,
    query: '?raw',
  }),
)

// Index color metadata once instead of scanning every color for every design.
const colorPathsByDirectory = new Map<string, string[]>()
for (const path of Object.keys(colorJsonModules)) {
  const colorDirectory = path.lastIndexOf('/', path.lastIndexOf('/') - 1)
  const directory = path.slice(0, colorDirectory + 1)
  const paths = colorPathsByDirectory.get(directory) ?? []
  paths.push(path)
  colorPathsByDirectory.set(directory, paths)
}
for (const paths of colorPathsByDirectory.values()) paths.sort()

export class CatalogValidationError extends Error {
  constructor(id: string, reason: string) {
    super(`Invalid catalog entry "${id}": ${reason}`)
    this.name = 'CatalogValidationError'
  }
}

function catalogIdentityFromPath(path: string): {
  id: string
  design_type: Design['design_type']
} {
  try {
    const parsed = parseCatalogMetaPath(path)
    return {
      id: parsed.id,
      design_type: parsed.design_type as Design['design_type'],
    }
  } catch (error) {
    throw new CatalogValidationError(
      path,
      error instanceof Error ? error.message : 'invalid catalog path',
    )
  }
}

function parseMetadata(id: string, source: string): CatalogEntry {
  let parsed: unknown
  try {
    parsed = JSON.parse(source)
  } catch {
    throw new CatalogValidationError(id, 'meta.json is not valid JSON')
  }
  if (!validateCatalogEntry(parsed)) {
    throw new CatalogValidationError(
      id,
      'meta.json does not match CatalogEntry',
    )
  }
  return parsed
}

function parseColorEntry(
  id: string,
  colorId: string,
  source: string,
): ColorEntry {
  let parsed: unknown
  try {
    parsed = JSON.parse(source)
  } catch {
    throw new CatalogValidationError(
      id,
      `${colorId}/example.json is not valid JSON`,
    )
  }
  if (!validateColorEntry(parsed)) {
    throw new CatalogValidationError(
      id,
      `${colorId}/example.json does not match ColorEntry`,
    )
  }
  return parsed
}

function requiredSource(
  modules: Record<string, string>,
  path: string,
  id: string,
): string {
  const source = modules[path]
  if (!source)
    throw new CatalogValidationError(id, `missing ${path.split('/').at(-1)}`)
  return source
}

const sharedPaletteDirectory = '../../catalog/tokens/palette/palette-tokens/'

function joinColorCss(structure: string, colorCss: string): string {
  return `${colorCss.trim()}\n\n${structure.trim()}\n`
}

function colorCssSource(
  directory: string,
  colorId: string,
  id: string,
): string {
  const local = cssModules[`${directory}${colorId}/example.css`]
  if (local) return local
  const shared = cssModules[`${sharedPaletteDirectory}${colorId}/example.css`]
  if (shared) return shared
  throw new CatalogValidationError(id, `missing ${colorId}/example.css`)
}

function colorIdFromPath(path: string, directory: string): string {
  const relative = path.slice(directory.length)
  const match = relative.match(/^([^/]+)\/example\.(?:css|json)$/)
  if (!match?.[1]) {
    throw new CatalogValidationError(path, 'invalid color path')
  }
  return match[1]
}

export function composeCatalogDesign(input: {
  id: string
  design_type: Design['design_type']
  metadata: unknown
  html: string
  css: Design['css']
  colors: Design['colors']
}): Design {
  if (!validateCatalogEntry(input.metadata)) {
    throw new CatalogValidationError(
      input.id,
      'metadata does not match CatalogEntry',
    )
  }
  assertSafeMarkup(input.html)
  for (const css of Object.values(input.css)) {
    assertSafeCss(css)
  }
  try {
    defaultColorId(input.colors)
  } catch {
    throw new CatalogValidationError(
      input.id,
      'exactly one color must be is_default',
    )
  }
  const colorIds = input.colors.map((color) => color.id).sort()
  const cssIds = Object.keys(input.css).sort()
  if (colorIds.join() !== cssIds.join()) {
    throw new CatalogValidationError(input.id, 'colors and css ids must match')
  }
  const design = {
    id: input.id,
    ...input.metadata,
    design_type: input.design_type,
    html: input.html,
    css: input.css,
    colors: input.colors,
  }
  if (!validateDesign(design)) {
    throw new CatalogValidationError(input.id, 'composed Design is invalid')
  }
  return design
}

function loadColors(
  directory: string,
  id: string,
): { css: Design['css']; colors: Design['colors'] } {
  const structure = cssModules[`${directory}example.css`] ?? ''
  if (structure) assertSafeCss(structure)
  const jsonPaths = colorPathsByDirectory.get(directory) ?? []
  if (jsonPaths.length === 0) {
    throw new CatalogValidationError(id, 'missing color folders')
  }
  const css: Design['css'] = {}
  const colors: Array<Design['colors'][number]> = []
  for (const jsonPath of jsonPaths) {
    const colorId = colorIdFromPath(jsonPath, directory)
    const entry = parseColorEntry(id, colorId, colorJsonModules[jsonPath] ?? '')
    const colorCss = colorCssSource(directory, colorId, id)
    assertSafeCss(colorCss)
    css[colorId] = joinColorCss(structure, colorCss)
    colors.push({
      id: colorId,
      is_default: entry.is_default,
      color_name: entry.color_name,
    })
  }
  return { css, colors: colors as Design['colors'] }
}

function loadDesign(metadataPath: string, metadataSource: string): Design {
  const { id, design_type } = catalogIdentityFromPath(metadataPath)
  const directory = metadataPath.slice(0, -'meta.json'.length)
  const metadata = parseMetadata(id, metadataSource)
  const html = requiredSource(htmlModules, `${directory}example.html`, id)
  const { css, colors } = loadColors(directory, id)
  return composeCatalogDesign({ id, design_type, metadata, html, css, colors })
}

function assertUniqueIds(designs: Design[]): void {
  const seen = new Set<string>()
  for (const design of designs) {
    if (seen.has(design.id)) {
      throw new CatalogValidationError(design.id, 'duplicate catalog id')
    }
    seen.add(design.id)
  }
}

const designs = Object.entries(metadataModules)
  .map(([path, source]) => loadDesign(path, source))
  .sort((left, right) => left.id.localeCompare(right.id))

assertUniqueIds(designs)
const designsById = new Map(designs.map((design) => [design.id, design]))

export function readAllDesigns(): readonly Design[] {
  return designs
}

export function readDesignById(id: string): Design | undefined {
  return designsById.get(id)
}
