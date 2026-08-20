import { copy } from './copy'
import type { Language } from './language'

interface CopyButtonProps {
  language: Language
  source: string
  type: 'css' | 'html'
}

export function CopyButton({ language, source, type }: CopyButtonProps) {
  const label = copy(type === 'html' ? 'copyHtml' : 'copyCss', language)

  return (
    <button
      type="button"
      className="copy-button"
      onClick={() => navigator.clipboard.writeText(source)}
    >
      {label}
    </button>
  )
}
