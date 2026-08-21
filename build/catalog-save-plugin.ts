import type { IncomingMessage, ServerResponse } from 'node:http'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createJiti } from 'jiti'
import type { Plugin } from 'vite'

const repoRoot = process.cwd()
const savePath = '/__catalog/save'
const saveHandler = fileURLToPath(
  new URL('../src/admin/save-handler.ts', import.meta.url),
)
const jiti = createJiti(import.meta.url)

export function catalogSavePlugin(): Plugin {
  return {
    name: 'catalog-save',
    apply: 'serve',
    enforce: 'pre',
    configureServer(server) {
      server.watcher.unwatch(join(repoRoot, 'catalog'))
      const catalogSaveMiddleware = createSaveMiddleware()
      server.middlewares.use(catalogSaveMiddleware)
      return () => {
        const stack = server.middlewares.stack
        const ours = stack.findIndex(
          (layer) => layer.handle === catalogSaveMiddleware,
        )
        if (ours !== -1) stack.splice(ours, 1)
        const cloudflarePre = stack.findIndex(
          (layer) =>
            typeof layer.handle === 'function' &&
            layer.handle.name === 'cloudflarePreMiddleware',
        )
        const layer = { route: '', handle: catalogSaveMiddleware }
        if (cloudflarePre === -1) stack.unshift(layer)
        else stack.splice(cloudflarePre, 0, layer)
      }
    },
  }
}

function createSaveMiddleware() {
  return function catalogSaveMiddleware(
    req: IncomingMessage,
    res: ServerResponse,
    next: () => void,
  ) {
    if (req.method !== 'POST' || requestPath(req) !== savePath) {
      next()
      return
    }
    void jiti
      .import(saveHandler)
      .then(
        (mod: { saveCatalogRequest: (req: IncomingMessage) => Promise<{ ok: true }> }) =>
          mod.saveCatalogRequest(req),
      )
      .then((body) => sendJson(res, 200, body))
      .catch((error: unknown) => {
        if (isMissingAdmin(error)) {
          next()
          return
        }
        sendJson(res, 400, {
          error: error instanceof Error ? error.message : 'invalid draft',
        })
      })
  }
}

function isMissingAdmin(error: unknown) {
  const message = error instanceof Error ? error.message : String(error)
  return (
    message.includes('save-handler') ||
    message.includes('ENOENT') ||
    message.includes('Cannot find module')
  )
}

function sendJson(res: ServerResponse, status: number, body: object) {
  if (res.writableEnded) return
  const payload = JSON.stringify(body)
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('content-length', Buffer.byteLength(payload))
  res.end(payload)
}

function requestPath(req: IncomingMessage): string {
  const raw = req.url ?? ''
  if (raw.startsWith('http://') || raw.startsWith('https://')) {
    try {
      return new URL(raw).pathname
    } catch {
      // Fall through to the query-stripped path.
    }
  }
  return raw.split('?')[0] ?? ''
}
