import { copy } from './copy'
import type { Language } from './language'

interface PreviewProps {
  language: Language
  previewDocument: string
}

export function Preview({ language, previewDocument }: PreviewProps) {
  return (
    <figure className="preview">
      <iframe
        title={copy('preview', language)}
        sandbox=""
        srcDoc={previewDocument}
      />
      <figcaption>{copy('preview', language)}</figcaption>
    </figure>
  )
}
