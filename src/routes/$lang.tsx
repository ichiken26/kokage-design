import { Outlet, createFileRoute, notFound } from '@tanstack/react-router'

import type { Design } from '../contracts/generated/design'
import { loadMatchingDesigns } from '../server-functions/designs'
import { CatalogHome } from '../ui/CatalogHome'
import { SiteHeader } from '../ui/SiteHeader'
import {
  designTypeKindOf,
  designTypeKinds,
} from '../ui/design-types'
import { isLanguage } from '../ui/language'
import { hasUiFilters, validateUiSearch } from '../ui/search'

export const Route = createFileRoute('/$lang')({
  beforeLoad: ({ params }) => {
    if (!isLanguage(params.lang)) throw notFound()
  },
  validateSearch: validateUiSearch,
  loaderDeps: ({ search }) => ({ search }),
  loader: async ({ deps }) => {
    const { items, total } = await loadMatchingDesigns(deps.search)
    const grouped = Object.fromEntries(
      designTypeKinds.map((kind) => [kind, [] as Design[]]),
    ) as Record<(typeof designTypeKinds)[number], Design[]>
    for (const design of items) {
      grouped[designTypeKindOf(design)].push(design)
    }
    return { grouped, items, total, filtered: hasUiFilters(deps.search) }
  },
  component: LanguageLayout,
})

function LanguageLayout() {
  const { lang } = Route.useParams()
  const search = Route.useSearch()
  const { grouped, items, total, filtered } = Route.useLoaderData()
  if (!isLanguage(lang)) return null
  return (
    <>
      <SiteHeader language={lang} />
      <CatalogHome
        language={lang}
        search={search}
        grouped={grouped}
        items={items}
        total={total}
        filtered={filtered}
      />
      <Outlet />
    </>
  )
}
