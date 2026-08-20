import type { SearchQuery } from '../contracts/generated/search-query'
import { copy } from './copy'
import type { Language } from './language'

interface SearchFormProps {
  language: Language
  query: SearchQuery
}

export function SearchForm({ language, query }: SearchFormProps) {
  return (
    <form action={`/${language}/designs`} method="get" className="search-form">
      <label>
        {copy('query', language)}
        <input name="q" defaultValue={query.q} maxLength={120} />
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
      <label className="checkbox-label">
        <input
          type="checkbox"
          name="favorite"
          value="true"
          defaultChecked={query.favorite === true}
        />
        {copy('favoritesOnly', language)}
      </label>
      <p className="form-actions">
        <button type="submit">{copy('apply', language)}</button>
        <a href={`/${language}/designs`}>{copy('clear', language)}</a>
      </p>
    </form>
  )
}
