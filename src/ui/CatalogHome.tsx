import type { Design } from '../contracts/generated/design'
import type { SearchQuery } from '../contracts/generated/search-query'
import { DesignCard } from './DesignCard'
import { SearchForm } from './SearchForm'
import { DesignTypeSection } from './DesignTypeSection'
import { copy } from './copy'
import {
  designTypeKinds,
  designTypeLabel,
  type DesignTypeKind,
} from './design-types'
import type { Language } from './language'
import { referenceLinks } from './references'

export function CatalogHome({
  language,
  search,
  grouped,
  items,
  total,
  filtered,
}: {
  language: Language
  search: SearchQuery
  grouped: Record<DesignTypeKind, Design[]>
  items: Design[]
  total: number
  filtered: boolean
}) {
  return (
    <main className={filtered ? undefined : 'landing'}>
      <p className="result-count" aria-live="polite">
        {total} {copy('resultCount', language)}
      </p>
      <SearchForm language={language} query={search} />
      {filtered ? (
        items.length === 0 ? (
          <p className="empty-state">{copy('noResults', language)}</p>
        ) : (
          <ol className="design-list">
            {items.map((design) => (
              <li key={design.id}>
                <DesignCard
                  design={design}
                  language={language}
                  search={search}
                />
              </li>
            ))}
          </ol>
        )
      ) : (
        <>
          <nav className="type-jump" aria-label={copy('browseByType', language)}>
            {designTypeKinds.map((kind) => (
              <a key={kind} href={`#type-${kind}`}>
                {designTypeLabel(kind, language)}
                <span>{grouped[kind].length}</span>
              </a>
            ))}
          </nav>
          {designTypeKinds.map((kind) => (
            <DesignTypeSection
              key={kind}
              kind={kind}
              items={grouped[kind]}
              language={language}
              search={search}
            />
          ))}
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
