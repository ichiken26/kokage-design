import { CopyButton } from './CopyButton'
import type { Language } from './language'

export function CssCopyPanel({
  css,
  language,
}: {
  css: string
  language: Language
}) {
  return (
    <>
      <CopyButton language={language} source={css} type="css" />
      <pre>
        <code>{css}</code>
      </pre>
    </>
  )
}
