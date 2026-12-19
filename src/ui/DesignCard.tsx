import { Link } from '@tanstack/react-router'

import type { CatalogCard } from '../application/catalog-view'
import type { SearchQuery } from '../contracts/generated/search-query'
import { buildPreviewDocument } from '../domain/preview-document'
import { Preview } from './Preview'
import { localized } from './language'
import type { Language } from './language'

export function DesignCard({
  design,
  language,
  search = {},
}: {
  design: CatalogCard
  language: Language
  search?: SearchQuery
}) {
  return (
    <article className="design-card">
      <Preview
        compact
        language={language}
        previewDocument={buildPreviewDocument(design.html, design.css)}
      />
      <header>
        <h2>
          <Link
            to="/$lang/$id"
            params={{ lang: language, id: design.id }}
            search={search}
            resetScroll={false}
            preload={false}
          >
            {localized(design.name, language)}
          </Link>
        </h2>
      </header>
      <p>{localized(design.description, language)}</p>
    </article>
  )
}
