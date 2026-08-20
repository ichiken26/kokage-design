import type { CatalogEntry } from '../contracts/generated/catalog-entry'
import type { Design } from '../contracts/generated/design'
import { validateCatalogEntry, validateDesign } from '../contracts/schemas'
import { assertSafeCss, assertSafeMarkup } from '../domain/catalog-safety'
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
  import.meta.glob('../../catalog/*/meta.json', {
    eager: true,
    query: '?raw',
  }),
)

const htmlModules = rawSources(
  import.meta.glob('../../catalog/*/example.html', {
    eager: true,
    query: '?raw',
  }),
)

const cssModules = catalogCssSources

export class CatalogValidationError extends Error {
  constructor(id: string, reason: string) {
    super(`Invalid catalog entry "${id}": ${reason}`)
    this.name = 'CatalogValidationError'
  }
}

function catalogIdFromPath(path: string): string {
  const match = path.match(/\/catalog\/([^/]+)\/meta\.json$/)
  if (!match?.[1])
    throw new CatalogValidationError(path, 'invalid metadata path')
  return match[1]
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

export function composeCatalogDesign(input: {
  id: string
  metadata: unknown
  html: string
  css: string
}): Design {
  if (!validateCatalogEntry(input.metadata)) {
    throw new CatalogValidationError(
      input.id,
      'metadata does not match CatalogEntry',
    )
  }
  assertSafeMarkup(input.html)
  assertSafeCss(input.css)
  const design = {
    id: input.id,
    ...input.metadata,
    html: input.html,
    css: input.css,
  }
  if (!validateDesign(design)) {
    throw new CatalogValidationError(input.id, 'composed Design is invalid')
  }
  return design
}

function loadDesign(metadataPath: string, metadataSource: string): Design {
  const id = catalogIdFromPath(metadataPath)
  const directory = metadataPath.slice(0, -'meta.json'.length)
  const metadata = parseMetadata(id, metadataSource)
  const html = requiredSource(htmlModules, `${directory}example.html`, id)
  const css = requiredSource(cssModules, `${directory}example.css`, id)
  return composeCatalogDesign({ id, metadata, html, css })
}

const designs = Object.entries(metadataModules)
  .map(([path, source]) => loadDesign(path, source))
  .sort((left, right) => left.id.localeCompare(right.id))

export function readAllDesigns(): readonly Design[] {
  return designs
}

export function readDesignById(id: string): Design | undefined {
  return designs.find((design) => design.id === id)
}
