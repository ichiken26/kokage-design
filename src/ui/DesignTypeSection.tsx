import type { CatalogGroup } from '../application/catalog-view'
import { DesignCard } from './DesignCard'
import { copy } from './copy'
import {
  componentFamilyLabel,
  componentFamilyOrder,
  designTypeLabel,
} from './design-types'
import type { DesignTypeKind } from './design-types'
import type { Language } from './language'
import { catalogHref } from './search'

export function DesignTypeSection({
  kind,
  group,
  language,
}: {
  kind: DesignTypeKind
  group: CatalogGroup
  language: Language
}) {
  const familyCounts = new Map(
    group.families.map((family) => [family.name, family.total]),
  )
  const known = componentFamilyOrder.filter((name) => familyCounts.has(name))
  const extra = [...familyCounts.keys()]
    .filter((name) => !componentFamilyOrder.some((family) => family === name))
    .sort((left, right) => left.localeCompare(right))
  const families = [...known, ...extra]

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
            {group.total} {copy('resultCount', language)}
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
          {families.map((name) => (
            <a
              key={name}
              id={`component-${name}`}
              href={catalogHref(language, {
                design_type_kind: kind,
                design_type_name: name,
              })}
            >
              {componentFamilyLabel(name, language)}
              <span>{familyCounts.get(name)}</span>
            </a>
          ))}
        </nav>
      ) : null}
      <ul className="design-list">
        {group.items.map((design) => (
          <li key={design.id}>
            <DesignCard design={design} language={language} />
          </li>
        ))}
      </ul>
    </section>
  )
}
