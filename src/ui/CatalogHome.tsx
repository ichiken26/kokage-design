import type { CatalogView } from '../application/catalog-view'
import type { SearchQuery } from '../contracts/generated/search-query'
import { DesignCard } from './DesignCard'
import { SearchForm } from './SearchForm'
import { DesignTypeSection } from './DesignTypeSection'
import { copy } from './copy'
import { designTypeKinds, designTypeLabel } from './design-types'
import type { Language } from './language'
import { referenceLinks } from './references'
import { catalogHref } from './search'

export function CatalogHome({
  language,
  search,
  catalog,
}: {
  language: Language
  search: SearchQuery
  catalog: CatalogView
}) {
  const filtered = catalog.mode === 'results'
  return (
    <main className={filtered ? undefined : 'landing'}>
      <p className="result-count" aria-live="polite">
        {catalog.total} {copy('resultCount', language)}
      </p>
      <SearchForm language={language} query={search} />
      {catalog.mode === 'results' ? (
        catalog.items.length === 0 ? (
          <p className="empty-state">{copy('noResults', language)}</p>
        ) : (
          <>
            <ol className="design-list">
              {catalog.items.map((design) => (
                <li key={design.id}>
                  <DesignCard
                    design={design}
                    language={language}
                    search={search}
                  />
                </li>
              ))}
            </ol>
            <nav className="cluster" aria-label={copy('pagination', language)}>
              {catalog.offset > 0 ? (
                <a
                  rel="prev"
                  href={catalogHref(language, {
                    ...search,
                    limit: catalog.limit,
                    offset: Math.max(0, catalog.offset - catalog.limit),
                  })}
                >
                  {copy('previousPage', language)}
                </a>
              ) : null}
              <span>
                {catalog.offset + 1}–
                {catalog.offset + catalog.items.length} / {catalog.total}
              </span>
              {catalog.offset + catalog.items.length < catalog.total ? (
                <a
                  rel="next"
                  href={catalogHref(language, {
                    ...search,
                    limit: catalog.limit,
                    offset: catalog.offset + catalog.limit,
                  })}
                >
                  {copy('nextPage', language)}
                </a>
              ) : null}
            </nav>
          </>
        )
      ) : (
        <>
          <nav className="type-jump" aria-label={copy('browseByType', language)}>
            {designTypeKinds.map((kind) => (
              <a key={kind} href={`#type-${kind}`}>
                {designTypeLabel(kind, language)}
                <span>
                  {catalog.groups.find((group) => group.kind === kind)?.total ??
                    0}
                </span>
              </a>
            ))}
          </nav>
          {designTypeKinds.map((kind) => {
            const group = catalog.groups.find((entry) => entry.kind === kind)
            return group ? (
              <DesignTypeSection
                key={kind}
                kind={kind}
                group={group}
                language={language}
              />
            ) : null
          })}
          <footer className="references">
            <h2>{copy('references', language)}</h2>
            <ul className="cluster">
              {referenceLinks.map((site) => (
                <li key={site.href}>
                  <a href={site.href} rel="noreferrer">
                    {site.label}
                  </a>
                </li>
              ))}
            </ul>
          </footer>
        </>
      )}
    </main>
  )
}
