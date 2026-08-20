import { createFileRoute } from '@tanstack/react-router'

import { copy } from '../ui/copy'
import { isLanguage } from '../ui/language'

export const Route = createFileRoute('/$lang/')({ component: LandingPage })

function LandingPage() {
  const { lang } = Route.useParams()
  if (!isLanguage(lang)) return null
  return (
    <main className="landing">
      <p className="eyebrow">{copy('siteName', lang)}</p>
      <h1>{copy('landingTitle', lang)}</h1>
      <p>{copy('landingDescription', lang)}</p>
      <a className="primary-link" href={`/${lang}/designs`}>
        {copy('browse', lang)}
      </a>
    </main>
  )
}
