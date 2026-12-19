import type { AnimationEvent, MouseEvent } from 'react'
import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'

import type { Design } from '../contracts/generated/design'
import { defaultColorId } from '../domain/colorway'
import { buildPreviewDocument } from '../domain/preview-document'
import { toTailwindSnippet } from '../domain/to-tailwind'
import { CopyButton } from './CopyButton'
import { Preview } from './Preview'
import { copy } from './copy'
import { localized } from './language'
import type { Language } from './language'

export function DesignDrawer({
  design,
  language,
  listHref,
}: {
  design: Design
  language: Language
  listHref: string
}) {
  const navigate = useNavigate()
  const titleId = useId()
  const panel = useRef<HTMLElement>(null)
  const [leaving, setLeaving] = useState(false)
  const [colorway, setColorway] = useState(() => defaultColorId(design.colors))
  const selectedCss = design.css[colorway] ?? ''
  const previewDocument = buildPreviewDocument(design.html, selectedCss)
  const tailwindSnippet = toTailwindSnippet(design.html, selectedCss)

  function close() {
    setLeaving(true)
  }

  function onScrimClick(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault()
    close()
  }

  function onDrawerAnimationEnd(event: AnimationEvent<HTMLElement>) {
    if (!leaving || event.animationName !== 'drawer-out') return
    void navigate({ href: listHref, resetScroll: false })
  }

  useEffect(() => {
    const x = window.scrollX
    const y = window.scrollY
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.scrollTo(x, y)
    panel.current?.focus({ preventScroll: true })
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.scrollTo(x, y)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const leavingClass = leaving ? ' is-leaving' : ''

  return (
    <>
      <a
        href={listHref}
        className={`design-scrim${leavingClass}`}
        aria-label={copy('closePanel', language)}
        onClick={onScrimClick}
      />
      <aside
        ref={panel}
        className={`design-drawer${leavingClass}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onAnimationEnd={onDrawerAnimationEnd}
      >
        <article className="design-detail">
          <header>
            <h1 id={titleId}>{localized(design.name, language)}</h1>
            <p>{localized(design.description, language)}</p>
          </header>
          <Preview
            language={language}
            previewDocument={previewDocument}
            colors={design.colors}
            colorway={colorway}
            onColorwayChange={setColorway}
          />
          <details open>
            <summary>HTML</summary>
            <CopyButton language={language} source={design.html} type="html" />
            <pre>
              <code>{design.html}</code>
            </pre>
          </details>
          <details open>
            <summary>CSS</summary>
            <CopyButton language={language} source={selectedCss} type="css" />
            <pre>
              <code>{selectedCss}</code>
            </pre>
          </details>
          <details open>
            <summary>Tailwind</summary>
            <CopyButton
              language={language}
              source={tailwindSnippet}
              type="tailwind"
            />
            <pre>
              <code>{tailwindSnippet}</code>
            </pre>
          </details>
        </article>
      </aside>
    </>
  )
}
