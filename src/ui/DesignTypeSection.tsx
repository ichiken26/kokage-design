import type { Design } from '../contracts/generated/design'
import type { SearchQuery } from '../contracts/generated/search-query'
import { DesignCard } from './DesignCard'
import { copy } from './copy'
import {
  componentFamilyLabel,
  designTypeLabel,
  groupByTypeName,
  type DesignTypeKind,
} from './design-types'
import type { Language } from './language'
import { catalogHref } from './search'

export function DesignTypeSection({
  kind,
  items,
  language,
  search = {},
}: {
  kind: DesignTypeKind
  items: Design[]
  language: Language
  search?: SearchQuery
}) {
  const families =
    kind === 'component' ? groupByTypeName(items) : [{ name: kind, items }]

  return (
    <section
      id={`type-${kind}`}
      className="type-section"
      aria-labelledby={`type-${kind}-heading`}
    >
      <header className="type-section-header">
        <h2 id={`type-${kind}-heading`}>
          {designTypeLabel(kind, language)}
          <span>
            {items.length} {copy('resultCount', language)}
          </span>
        </h2>
        <a href={catalogHref(language, { design_type_kind: kind })}>
          {copy('viewType', language)}
        </a>
      </header>
      {kind === 'component' ? (
        <nav
          className="subtype-jump"
          aria-label={copy('browseByFamily', language)}
        >
          {families.map((family) => (
            <a key={family.name} href={`#component-${family.name}`}>
              {componentFamilyLabel(family.name, language)}
              <span>{family.items.length}</span>
            </a>
          ))}
        </nav>
      ) : null}
      {kind === 'component' ? (
        families.map((family) => (
          <section
            key={family.name}
            id={`component-${family.name}`}
            className="family-section"
            aria-labelledby={`component-${family.name}-heading`}
          >
            <header className="type-section-header">
              <h3 id={`component-${family.name}-heading`}>
                {componentFamilyLabel(family.name, language)}
                <span>
                  {family.items.length} {copy('resultCount', language)}
                </span>
              </h3>
              <a
                href={catalogHref(language, {
                  design_type_kind: 'component',
                  design_type_name: family.name,
                })}
              >
                {copy('viewType', language)}
              </a>
            </header>
            <ul className="design-list">
              {family.items.map((design) => (
                <li key={design.id}>
                  <DesignCard
                    design={design}
                    language={language}
                    search={search}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))
      ) : (
        <ul className="design-list">
          {items.map((design) => (
            <li key={design.id}>
              <DesignCard design={design} language={language} search={search} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
