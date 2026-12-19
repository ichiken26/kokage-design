import type { Design } from '../contracts/generated/design'
import { localized } from './language'
import type { Language } from './language'

export function ColorwayPick({
  colors,
  language,
  legend,
  name,
  onChange,
  value,
}: {
  colors: Design['colors']
  language: Language
  legend: string
  name: string
  onChange: (colorId: string) => void
  value: string
}) {
  return (
    <fieldset className="colorway-pick">
      <legend>{legend}</legend>
      {colors.map((color) => (
        <label key={color.id} className="checkbox-label">
          <input
            type="radio"
            name={name}
            value={color.id}
            checked={value === color.id}
            onChange={(event) => onChange(event.target.value)}
          />
          {localized(color.color_name, language)}
        </label>
      ))}
    </fieldset>
  )
}
