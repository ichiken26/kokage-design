import { createRouter as createTanStackRouter } from '@tanstack/react-router'
import type { AnyRoute } from '@tanstack/react-router'
import { routeTree as publicRouteTree } from './routeTree.gen'
import { overlayScrollKey } from './ui/scroll-key'

const localAdmin = import.meta.glob('./admin/register.tsx', {
  eager: true,
}) as Record<string, { attachAdmin?: (tree: AnyRoute) => AnyRoute }>

function withLocalAdmin(tree: AnyRoute) {
  const attach = Object.values(localAdmin)[0]?.attachAdmin
  return attach ? attach(tree) : tree
}

export function getRouter() {
  const router = createTanStackRouter({
    routeTree: withLocalAdmin(publicRouteTree),
    scrollRestoration: true,
    getScrollRestorationKey: overlayScrollKey,
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
  })

  return router
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
