import { createFileRoute, getRouteApi, notFound } from '@tanstack/react-router'

import { getDesignServer } from '../server-functions/designs'
import { DesignDrawer } from '../ui/DesignDrawer'
import { isLanguage } from '../ui/language'
import { catalogHref } from '../ui/search'

const langRoute = getRouteApi('/$lang')

export const Route = createFileRoute('/$lang/$id')({
  loader: async ({ params }) => {
    const design = await getDesignServer({ data: params.id })
    if (!design) throw notFound()
    return design
  },
  component: DesignPage,
})

function DesignPage() {
  const { lang } = Route.useParams()
  const design = Route.useLoaderData()
  const search = langRoute.useSearch()
  if (!isLanguage(lang)) return null
  return (
    <DesignDrawer
      key={design.id}
      design={design}
      language={lang}
      listHref={catalogHref(lang, search)}
    />
  )
}
