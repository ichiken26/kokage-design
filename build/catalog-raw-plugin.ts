import { readdir, readFile } from 'node:fs/promises'
import type { Plugin } from 'vite'

const publicId = 'virtual:catalog-css'
const resolvedId = '\0virtual:catalog-css'

export function catalogRawPlugin(): Plugin {
  return {
    name: 'catalog-raw',
    enforce: 'pre',
    resolveId(source) {
      return source === publicId ? resolvedId : undefined
    },
    async load(id) {
      if (id !== resolvedId) return undefined
      const catalogUrl = new URL('../catalog/', import.meta.url)
      const entries = await readdir(catalogUrl, { withFileTypes: true })
      const sources: Record<string, string> = {}
      for (const entry of entries) {
        if (!entry.isDirectory()) continue
        const fileUrl = new URL(`${entry.name}/example.css`, catalogUrl)
        try {
          sources[`../../catalog/${entry.name}/example.css`] = await readFile(
            fileUrl,
            'utf8',
          )
        } catch {
          // The repository reports a missing file against the metadata anchor.
        }
      }
      return `export default ${JSON.stringify(sources)}`
    },
  }
}
