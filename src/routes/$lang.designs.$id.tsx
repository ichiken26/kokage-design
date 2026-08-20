import { createFileRoute, notFound } from '@tanstack/react-router'

import { getDesignServer } from '../server-functions/designs'
import { buildDesignSources } from '../domain/preview-document'
import { CopyButton } from '../ui/CopyButton'
import { copy } from '../ui/copy'
import { isLanguage } from '../ui/language'
import { Preview } from '../ui/Preview'

export const Route = createFileRoute('/$lang/designs/$id')({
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
  if (!isLanguage(lang)) return null
  const [type, typeName] = Object.entries(design.design_type)[0]
  const { originalCss, originalHtml, previewDocument } = buildDesignSources(
    design.html,
    design.css,
  )

  return (
    <main>
      <p>
        <a href={`/${lang}/designs`}>{copy('back', lang)}</a>
      </p>
      <article className="design-detail">
        <header>
          <p className="eyebrow">{design.category}</p>
          <h1>{design.name}</h1>
          <p>{design.description}</p>
          <p>
            {copy('type', lang)}: {type}: {typeName}
          </p>
          <ul className="pills" aria-label="genres">
            {design.genres.map((genre) => (
              <li key={genre}>{genre}</li>
            ))}
          </ul>
          <ul className="pills" aria-label="tags">
            {design.tags.map((tag) => (
              <li key={tag}>#{tag}</li>
            ))}
          </ul>
          {design.favorite && <p>{copy('favorite', lang)}</p>}
        </header>
        <Preview language={lang} previewDocument={previewDocument} />
        <details>
          <summary>HTML</summary>
          <CopyButton language={lang} source={originalHtml} type="html" />
          <pre>
            <code>{originalHtml}</code>
          </pre>
        </details>
        <details>
          <summary>CSS</summary>
          <CopyButton language={lang} source={originalCss} type="css" />
          <pre>
            <code>{originalCss}</code>
          </pre>
        </details>
      </article>
    </main>
  )
}
