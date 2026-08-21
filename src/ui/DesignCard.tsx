import { Link } from '@tanstack/react-router'

import type { Design } from '../contracts/generated/design'
import type { SearchQuery } from '../contracts/generated/search-query'
import { defaultColorCss, defaultColorId } from '../domain/colorway'
import { buildPreviewDocument } from '../domain/preview-document'
import { Preview } from './Preview'
import { localized, type Language } from './language'
import { catalogHref } from './search'

export function DesignCard({
  design,
  language,
  search = {},
}: {
  design: Design
  language: Language
  search?: SearchQuery
}) {
  const href = catalogHref(language, search, design.id)

  return (
    <article className="design-card">
      <Preview
        compact
        language={language}
        previewDocument={buildPreviewDocument(
          design.html,
          defaultColorCss(design.css, defaultColorId(design.colors)),
        )}
      />
      <header>
        <h2>
          <Link href={href} resetScroll={false}>
            {localized(design.name, language)}
          </Link>
        </h2>
      </header>
      <p>{localized(design.description, language)}</p>
    </article>
  )
}
