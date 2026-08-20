import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  server: {
    handlers: {
      GET: () =>
        new Response(null, { status: 307, headers: { location: '/ja' } }),
    },
  },
  beforeLoad: () => {
    throw redirect({ to: '/$lang', params: { lang: 'ja' } })
  },
})
