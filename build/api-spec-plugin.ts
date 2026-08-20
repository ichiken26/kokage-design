import { readFile } from 'node:fs/promises'
import type { Plugin } from 'vite'
import { parse } from 'yaml'

type JsonObject = { [key: string]: JsonValue }
type JsonValue = JsonObject | JsonValue[] | boolean | null | number | string

const publicId = 'virtual:api-specs'
const resolvedId = '\0virtual:api-specs'
const documentCache = new Map<string, JsonValue>()

function isObject(value: JsonValue): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

async function loadDocument(url: URL): Promise<JsonValue> {
  const key = url.href
  const cached = documentCache.get(key)
  if (cached) return cached
  const source = await readFile(url, 'utf8')
  const parsed = parse(source) as JsonValue
  documentCache.set(key, parsed)
  return parsed
}

function pointerValue(document: JsonValue, fragment: string): JsonValue {
  if (!fragment || fragment === '#') return document
  const segments = fragment
    .replace(/^#\/?/, '')
    .split('/')
    .map((segment) =>
      decodeURIComponent(segment).replaceAll('~1', '/').replaceAll('~0', '~'),
    )
  let current: JsonValue | undefined = document
  for (const segment of segments) {
    if (Array.isArray(current)) current = current[Number(segment)]
    else if (isObject(current)) current = current[segment]
    else current = undefined
    if (current === undefined)
      throw new Error(`Unresolved schema pointer ${fragment}`)
  }
  return current
}

async function resolvedReference(
  reference: string,
  document: JsonValue,
  documentUrl: URL,
): Promise<JsonValue> {
  const hashIndex = reference.indexOf('#')
  const filename = hashIndex === -1 ? reference : reference.slice(0, hashIndex)
  const fragment = hashIndex === -1 ? '' : reference.slice(hashIndex)
  if (!filename) return pointerValue(document, fragment)
  const referencedUrl = new URL(filename, documentUrl)
  const referencedDocument = await loadDocument(referencedUrl)
  return bundleValue(pointerValue(referencedDocument, fragment), {
    document: referencedDocument,
    documentUrl: referencedUrl,
    preserveInternalReferences: false,
  })
}

interface BundleContext {
  document: JsonValue
  documentUrl: URL
  preserveInternalReferences: boolean
}

async function bundleObject(
  value: JsonObject,
  context: BundleContext,
): Promise<JsonValue> {
  const reference = value.$ref
  if (typeof reference === 'string') {
    if (reference.startsWith('#') && context.preserveInternalReferences)
      return value
    return resolvedReference(reference, context.document, context.documentUrl)
  }
  const entries = await Promise.all(
    Object.entries(value).map(async ([key, item]) => [
      key,
      await bundleValue(item, context),
    ]),
  )
  return Object.fromEntries(entries) as JsonObject
}

async function bundleValue(
  value: JsonValue,
  context: BundleContext,
): Promise<JsonValue> {
  if (Array.isArray(value)) {
    return Promise.all(value.map((item) => bundleValue(item, context)))
  }
  if (isObject(value)) return bundleObject(value, context)
  return value
}

async function bundledSpec(filename: string): Promise<JsonValue> {
  const documentUrl = new URL(`../prompts/schemas/${filename}`, import.meta.url)
  const document = await loadDocument(documentUrl)
  return bundleValue(document, {
    document,
    documentUrl,
    preserveInternalReferences: true,
  })
}

export function apiSpecPlugin(): Plugin {
  return {
    name: 'api-specs',
    resolveId: (source) => (source === publicId ? resolvedId : undefined),
    async load(id) {
      if (id !== resolvedId) return undefined
      const openApi = await bundledSpec('openapi.yaml')
      const webMcp = await bundledSpec('webmcp.openapi.yaml')
      const schemaAt = (pointer: string) => pointerValue(webMcp, pointer)
      const jsonSchemaPointer = 'content/application~1json/schema'
      const searchPath = '#/paths/~1mcp~1tools~1search_designs/post'
      const getPath = '#/paths/~1mcp~1tools~1get_design/post'
      const searchQuery = schemaAt(
        `${searchPath}/requestBody/${jsonSchemaPointer}`,
      )
      const mcpSearchResult = schemaAt(
        `${searchPath}/responses/200/${jsonSchemaPointer}`,
      )
      const getDesignInput = schemaAt(
        `${getPath}/requestBody/${jsonSchemaPointer}`,
      )
      const mcpDesign = schemaAt(
        `${getPath}/responses/200/${jsonSchemaPointer}`,
      )
      return [
        `export const openApi = ${JSON.stringify(openApi)}`,
        `export const webMcp = ${JSON.stringify(webMcp)}`,
        `export const mcpSchemas = ${JSON.stringify({
          getDesignInput,
          mcpDesign,
          mcpSearchResult,
          searchQuery,
        })}`,
      ].join(';')
    },
  }
}
