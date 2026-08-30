import { readdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'

const publicId = 'virtual:catalog-css'
const resolvedId = '\0virtual:catalog-css'

async function entryDirectories(root: URL): Promise<string[]> {
  const found: string[] = []
  const pending = ['']
  while (pending.length > 0) {
    const relative = pending.pop() ?? ''
    const directory = relative ? new URL(`${relative}/`, root) : root
    const entries = await readdir(directory, { withFileTypes: true })
    if (entries.some((entry) => entry.isFile() && entry.name === 'meta.json')) {
      found.push(relative)
      continue
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) continue
      pending.push(relative ? `${relative}/${entry.name}` : entry.name)
    }
  }
  return found
}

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
      const directories = await entryDirectories(catalogUrl)
      const sources: Record<string, string> = {}
      for (const relative of directories) {
        const entryUrl = new URL(`${relative}/`, catalogUrl)
        try {
          const structureUrl = new URL('example.css', entryUrl)
          sources[`../../catalog/${relative}/example.css`] = await readFile(
            structureUrl,
            'utf8',
          )
          this.addWatchFile(fileURLToPath(structureUrl))
        } catch {
          // Missing files fail later against the metadata anchor.
        }
        const children = await readdir(entryUrl, { withFileTypes: true })
        for (const child of children) {
          if (!child.isDirectory()) continue
          try {
            const colorCssUrl = new URL(`${child.name}/example.css`, entryUrl)
            sources[`../../catalog/${relative}/${child.name}/example.css`] =
              await readFile(colorCssUrl, 'utf8')
            this.addWatchFile(fileURLToPath(colorCssUrl))
          } catch {
            // Missing files fail later against the metadata anchor.
          }
        }
      }
      return `export default ${JSON.stringify(sources)}`
    },
  }
}
