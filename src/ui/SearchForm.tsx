import type { SearchQuery } from '../contracts/generated/search-query'
import { copy } from './copy'
import {
  componentFamilyLabel,
  componentFamilyOrder,
  designTypeKinds,
  designTypeLabel,
} from './design-types'
import type { Language } from './language'

interface SearchFormProps {
  language: Language
  query: SearchQuery
}

export function SearchForm({ language, query }: SearchFormProps) {
  return (
    <form
      action={`/${language}`}
      method="get"
      className="search-form"
      aria-label={copy('search', language)}
    >
      <label>
        {copy('query', language)}
        <input name="q" defaultValue={query.q} maxLength={120} />
      </label>
      <label>
        {copy('type', language)}
        <select
          name="design_type_kind"
          defaultValue={query.design_type_kind ?? ''}
        >
          <option value="">—</option>
          {designTypeKinds.map((kind) => (
            <option key={kind} value={kind}>
              {designTypeLabel(kind, language)}
            </option>
          ))}
        </select>
      </label>
      <label>
        {copy('family', language)}
        <select
          name="design_type_name"
          defaultValue={query.design_type_name ?? ''}
        >
          <option value="">—</option>
          {componentFamilyOrder.map((family) => (
            <option key={family} value={family}>
              {componentFamilyLabel(family, language)}
            </option>
          ))}
        </select>
      </label>
      <label>
        {copy('genre', language)}
        <select name="genre" defaultValue={query.genre ?? ''}>
          <option value="">—</option>
          {['chic', 'simple', 'brutalist', 'editorial', 'soft', 'dense'].map(
            (genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ),
          )}
        </select>
      </label>
      <label>
        {copy('category', language)}
        <input name="category" defaultValue={query.category} maxLength={40} />
      </label>
      <label>
        {copy('tag', language)}
        <input name="tag" defaultValue={query.tag} maxLength={32} />
      </label>
      <p className="form-actions">
        <button type="submit">{copy('apply', language)}</button>
        <a href={`/${language}`}>{copy('clear', language)}</a>
      </p>
    </form>
  )
}
