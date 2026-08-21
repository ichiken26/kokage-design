import { useRouterState } from '@tanstack/react-router'

import { copy } from './copy'
import type { Language } from './language'

function swapLanguagePath(pathname: string, next: Language): string {
  return pathname.replace(/^\/(ja|en)(?=\/|$)/, `/${next}`)
}

export function SiteHeader({ language }: { language: Language }) {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  })
  const other: Language = language === 'ja' ? 'en' : 'ja'

  return (
    <header className="site-header">
      <a className="wordmark" href={`/${language}`}>
        KOKAGE's CSS
      </a>
      <nav className="cluster" aria-label={copy('switchLanguage', language)}>
        <a href={swapLanguagePath(pathname, other)} hrefLang={other} lang={other}>
          {copy('switchLanguage', language)}
        </a>
      </nav>
    </header>
  )
}
