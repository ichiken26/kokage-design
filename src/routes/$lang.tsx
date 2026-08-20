import { Outlet, createFileRoute, notFound } from '@tanstack/react-router'

import { isLanguage } from '../ui/language'

export const Route = createFileRoute('/$lang')({
  beforeLoad: ({ params }) => {
    if (!isLanguage(params.lang)) throw notFound()
  },
  component: () => <Outlet />,
})
