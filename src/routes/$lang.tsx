import { Outlet, createFileRoute, notFound } from '@tanstack/react-router'

import { loadCatalogView } from '../server-functions/designs'
import { CatalogHome } from '../ui/CatalogHome'
import { SiteHeader } from '../ui/SiteHeader'
import { isLanguage } from '../ui/language'
import { validateUiSearch } from '../ui/search'

export const Route = createFileRoute('/$lang')({
  beforeLoad: ({ params }) => {
    if (!isLanguage(params.lang)) throw notFound()
  },
  validateSearch: validateUiSearch,
  loaderDeps: ({ search }) => ({ search }),
  loader: ({ deps }) => loadCatalogView({ data: deps.search }),
  component: LanguageLayout,
})

function LanguageLayout() {
  const { lang } = Route.useParams()
  const search = Route.useSearch()
  const catalog = Route.useLoaderData()
  if (!isLanguage(lang)) return null
  return (
    <>
      <SiteHeader language={lang} />
      <CatalogHome language={lang} search={search} catalog={catalog} />
      <Outlet />
    </>
  )
}
