import { useId } from 'react'

import type { Design } from '../contracts/generated/design'
import { ColorwayPick } from './ColorwayPick'
import { copy } from './copy'
import type { Language } from './language'

interface PreviewProps {
  colors?: Design['colors']
  colorway?: string
  compact?: boolean
  language: Language
  onColorwayChange?: (colorway: string) => void
  previewDocument: string
}

export function Preview({
  colors,
  colorway,
  compact,
  language,
  onColorwayChange,
  previewDocument,
}: PreviewProps) {
  const colorwayName = useId()
  const selectable = Boolean(colors && colorway && onColorwayChange)

  return (
    <figure className={compact ? 'preview preview-compact' : 'preview'}>
      {selectable && colors && colorway && onColorwayChange ? (
        <div className="preview-heading">
          <figcaption>{copy('preview', language)}</figcaption>
          <ColorwayPick
            colors={colors}
            language={language}
            legend={copy('colorwayPick', language)}
            name={colorwayName}
            value={colorway}
            onChange={onColorwayChange}
          />
        </div>
      ) : (
        <figcaption>{copy('preview', language)}</figcaption>
      )}
      <iframe
        title={copy('preview', language)}
        sandbox=""
        srcDoc={previewDocument}
        loading={compact ? 'lazy' : undefined}
        inert={compact ? true : undefined}
        tabIndex={compact ? -1 : undefined}
      />
    </figure>
  )
}
