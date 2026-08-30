import { useEffect, useState } from 'react'

import { copy } from './copy'
import type { Language } from './language'

const copyKeys = {
  css: { label: 'copyCss', done: 'copiedCss' },
  html: { label: 'copyHtml', done: 'copiedHtml' },
  tailwind: { label: 'copyTailwind', done: 'copiedTailwind' },
} as const

interface CopyButtonProps {
  language: Language
  source: string
  type: keyof typeof copyKeys
}

export function CopyButton({ language, source, type }: CopyButtonProps) {
  const [notice, setNotice] = useState(0)
  const label = copy(copyKeys[type].label, language)
  const done = copy(copyKeys[type].done, language)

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
        <article key={notice} className="copy-notice" role="status">
          <p>{done}</p>
        </article>
      ) : null}
    </div>
  )
}
