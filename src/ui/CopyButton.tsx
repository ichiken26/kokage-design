import { useEffect, useState } from 'react'

import { copy } from './copy'
import type { Language } from './language'

interface CopyButtonProps {
  language: Language
  source: string
  type: 'css' | 'html'
}

export function CopyButton({ language, source, type }: CopyButtonProps) {
  const [notice, setNotice] = useState(0)
  const label = copy(type === 'html' ? 'copyHtml' : 'copyCss', language)
  const done = copy(type === 'html' ? 'copiedHtml' : 'copiedCss', language)

  useEffect(() => {
    if (notice === 0) return
    const hide = window.setTimeout(() => setNotice(0), 2200)
    return () => window.clearTimeout(hide)
  }, [notice])

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(source)
    } catch {
      return
    }
    setNotice((count) => count + 1)
  }

  return (
    <div className="copy-control">
      <button
        type="button"
        className="copy-button"
        onClick={() => void onCopy()}
      >
        {label}
      </button>
      {notice > 0 ? (
        <p key={notice} className="copy-notice" role="status">
          {done}
        </p>
      ) : null}
    </div>
  )
}
