import { createFileRoute } from '@tanstack/react-router'

import { searchDesignsServer } from '../server-functions/designs'
import { copy } from '../ui/copy'
import { isLanguage } from '../ui/language'
import { SearchForm } from '../ui/SearchForm'
import { validateUiSearch } from '../ui/search'

export const Route = createFileRoute('/$lang/designs/')({
  validateSearch: validateUiSearch,
  loaderDeps: ({ search }) => ({ search }),
  loader: ({ deps }) => searchDesignsServer({ data: deps.search }),
  component: DesignsPage,
})

function DesignsPage() {
  const { lang } = Route.useParams()
  const search = Route.useSearch()
  const result = Route.useLoaderData()
  if (!isLanguage(lang)) return null

  return (
    <main>
      <header className="page-header">
        <p className="eyebrow">{copy('siteName', lang)}</p>
        <h1>{copy('designs', lang)}</h1>
      </header>
      <SearchForm language={lang} query={search} />
      <p aria-live="polite">
        {result.total} {copy('resultCount', lang)}
      </p>
      {result.items.length === 0 ? (
        <p className="empty-state">{copy('noResults', lang)}</p>
      ) : (
        <ol className="design-list">
          {result.items.map((design) => (
            <li key={design.id}>
              <article>
                <h2>
                  <a href={`/${lang}/designs/${design.id}`}>{design.name}</a>
                </h2>
                <p>{design.description}</p>
                <p>
                  {design.category} ·{' '}
                  {Object.entries(design.design_type)[0].join(': ')}
                </p>
              </article>
            </li>
          ))}
        </ol>
      )}
    </main>
  )
}
