const TYPE = /^[a-z][a-z0-9-]*$/
const CLASS = /^\.[A-Za-z_][\w-]*$/
const TYPE_CLASS = /^[a-z][a-z0-9-]*\.[A-Za-z_][\w-]*$/

const SAFE_PROPS = new Set([
  'align-content',
  'align-items',
  'align-self',
  'aspect-ratio',
  'background',
  'background-color',
  'block-size',
  'border',
  'border-block',
  'border-bottom',
  'border-color',
  'border-inline',
  'border-left',
  'border-radius',
  'border-right',
  'border-style',
  'border-top',
  'border-width',
  'bottom',
  'box-shadow',
  'box-sizing',
  'color',
  'column-gap',
  'cursor',
  'display',
  'flex',
  'flex-basis',
  'flex-direction',
  'flex-grow',
  'flex-shrink',
  'flex-wrap',
  'font',
  'font-family',
  'font-size',
  'font-style',
  'font-variant',
  'font-weight',
  'gap',
  'grid',
  'grid-auto-columns',
  'grid-auto-flow',
  'grid-auto-rows',
  'grid-template-columns',
  'grid-template-rows',
  'height',
  'inline-size',
  'inset',
  'inset-block',
  'inset-inline',
  'isolation',
  'justify-content',
  'justify-items',
  'justify-self',
  'left',
  'letter-spacing',
  'line-height',
  'list-style',
  'list-style-type',
  'margin',
  'margin-block',
  'margin-bottom',
  'margin-inline',
  'margin-inline-end',
  'margin-inline-start',
  'margin-left',
  'margin-right',
  'margin-top',
  'max-height',
  'max-width',
  'min-height',
  'min-width',
  'object-fit',
  'object-position',
  'opacity',
  'outline',
  'outline-color',
  'outline-offset',
  'outline-style',
  'outline-width',
  'overflow',
  'overflow-wrap',
  'overflow-x',
  'overflow-y',
  'padding',
  'padding-block',
  'padding-bottom',
  'padding-inline',
  'padding-inline-end',
  'padding-inline-start',
  'padding-left',
  'padding-right',
  'padding-top',
  'place-content',
  'place-items',
  'place-self',
  'pointer-events',
  'position',
  'right',
  'row-gap',
  'text-align',
  'text-decoration',
  'text-indent',
  'text-transform',
  'text-underline-offset',
  'text-wrap',
  'top',
  'transition',
  'transition-duration',
  'transition-property',
  'transition-timing-function',
  'user-select',
  'vertical-align',
  'white-space',
  'width',
  'word-break',
  'z-index',
])

const KEYWORD_CLASS: Partial<Record<string, Record<string, string>>> = {
  background: { none: 'bg-transparent', transparent: 'bg-transparent' },
  'background-color': { transparent: 'bg-transparent' },
  'border-radius': { '50%': 'rounded-full', '999px': 'rounded-full', '9999px': 'rounded-full' },
  'box-sizing': { 'border-box': 'box-border', 'content-box': 'box-content' },
  color: { currentcolor: 'text-current', inherit: 'text-inherit' },
  display: {
    block: 'block',
    contents: 'contents',
    flex: 'flex',
    grid: 'grid',
    inline: 'inline',
    'inline-block': 'inline-block',
    'inline-flex': 'inline-flex',
    none: 'hidden',
  },
  'flex-direction': { column: 'flex-col', 'column-reverse': 'flex-col-reverse', row: 'flex-row', 'row-reverse': 'flex-row-reverse' },
  'flex-wrap': { nowrap: 'flex-nowrap', wrap: 'flex-wrap', 'wrap-reverse': 'flex-wrap-reverse' },
  'align-items': {
    center: 'items-center',
    end: 'items-end',
    'flex-end': 'items-end',
    'flex-start': 'items-start',
    start: 'items-start',
    stretch: 'items-stretch',
  },
  'justify-content': {
    center: 'justify-center',
    end: 'justify-end',
    'flex-end': 'justify-end',
    'flex-start': 'justify-start',
    'space-around': 'justify-around',
    'space-between': 'justify-between',
    'space-evenly': 'justify-evenly',
    start: 'justify-start',
  },
  'place-items': { center: 'place-items-center' },
  'place-content': { center: 'place-content-center' },
  'font-weight': {
    '100': 'font-thin',
    '200': 'font-extralight',
    '300': 'font-light',
    '400': 'font-normal',
    '500': 'font-medium',
    '600': 'font-semibold',
    '700': 'font-bold',
    '800': 'font-extrabold',
    '900': 'font-black',
    bold: 'font-bold',
    normal: 'font-normal',
  },
  height: { '100%': 'h-full', auto: 'h-auto' },
  'list-style': { none: 'list-none' },
  'list-style-type': { none: 'list-none' },
  margin: { '0': 'm-0' },
  overflow: { auto: 'overflow-auto', hidden: 'overflow-hidden', scroll: 'overflow-scroll', visible: 'overflow-visible' },
  padding: { '0': 'p-0' },
  position: {
    absolute: 'absolute',
    fixed: 'fixed',
    relative: 'relative',
    static: 'static',
    sticky: 'sticky',
  },
  'text-align': { center: 'text-center', end: 'text-end', left: 'text-left', right: 'text-right', start: 'text-start' },
  'text-transform': { capitalize: 'capitalize', lowercase: 'lowercase', none: 'normal-case', uppercase: 'uppercase' },
  width: { '100%': 'w-full', auto: 'w-auto' },
}

const ARBITRARY_PREFIX: Record<string, string> = {
  'background-color': 'bg',
  background: 'bg',
  'border-color': 'border',
  'border-radius': 'rounded',
  bottom: 'bottom',
  color: 'text',
  'column-gap': 'gap-x',
  'font-family': 'font',
  'font-size': 'text',
  'font-weight': 'font',
  gap: 'gap',
  height: 'h',
  inset: 'inset',
  left: 'left',
  'letter-spacing': 'tracking',
  'line-height': 'leading',
  'margin-bottom': 'mb',
  'margin-left': 'ml',
  'margin-right': 'mr',
  'margin-top': 'mt',
  'margin-inline': 'mx',
  'margin-block': 'my',
  margin: 'm',
  'max-height': 'max-h',
  'max-width': 'max-w',
  'min-height': 'min-h',
  'min-width': 'min-w',
  opacity: 'opacity',
  'padding-bottom': 'pb',
  'padding-left': 'pl',
  'padding-right': 'pr',
  'padding-top': 'pt',
  'padding-inline': 'px',
  'padding-block': 'py',
  padding: 'p',
  right: 'right',
  'row-gap': 'gap-y',
  top: 'top',
  width: 'w',
  'z-index': 'z',
}

type Declaration = { property: string; value: string }

type CssNode =
  | { kind: 'raw'; text: string }
  | {
      kind: 'rule'
      selector: string
      declarations: Declaration[]
      text: string
    }

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

function endOfBlock(source: string, openIndex: number): number {
  let depth = 0
  let quote = ''
  for (let index = openIndex; index < source.length; index += 1) {
    const character = source[index]
    if (quote) {
      if (character === '\\') {
        index += 1
        continue
      }
      if (character === quote) quote = ''
      continue
    }
    if (character === '"' || character === "'") {
      quote = character
      continue
    }
    if (character === '{') depth += 1
    if (character === '}') {
      depth -= 1
      if (depth === 0) return index + 1
    }
  }
  return source.length
}

function parseDeclarations(body: string): Declaration[] {
  const declarations: Declaration[] = []
  let start = 0
  let quote = ''
  let depth = 0
  for (let index = 0; index <= body.length; index += 1) {
    const character = body[index] ?? ';'
    if (quote) {
      if (character === '\\') {
        index += 1
        continue
      }
      if (character === quote) quote = ''
      continue
    }
    if (character === '"' || character === "'") {
      quote = character
      continue
    }
    if (character === '(') depth += 1
    if (character === ')') depth = Math.max(0, depth - 1)
    if (character !== ';' || depth > 0) continue
    const part = body.slice(start, index)
    start = index + 1
    const separator = part.indexOf(':')
    if (separator < 0) continue
    const property = part.slice(0, separator).trim().toLocaleLowerCase()
    const value = part.slice(separator + 1).trim()
    if (!property || !value) continue
    declarations.push({ property, value })
  }
  return declarations
}

function parseCss(css: string): CssNode[] {
  const source = stripComments(css)
  const nodes: CssNode[] = []
  let index = 0
  while (index < source.length) {
    while (index < source.length && /\s/.test(source[index] ?? '')) index += 1
    if (index >= source.length) break
    const open = source.indexOf('{', index)
    if (open < 0) break
    const end = endOfBlock(source, open)
    const text = source.slice(index, end).trim()
    const prelude = source.slice(index, open).trim()
    const body = source.slice(open + 1, end - 1)
    if (prelude.startsWith('@') || body.includes('{')) {
      nodes.push({ kind: 'raw', text })
    } else {
      nodes.push({
        kind: 'rule',
        selector: prelude,
        declarations: parseDeclarations(body),
        text,
      })
    }
    index = end
  }
  return nodes
}

function isSafeSelectorPart(part: string): boolean {
  return TYPE.test(part) || CLASS.test(part) || TYPE_CLASS.test(part)
}

function isSafeSelector(selector: string): boolean {
  const parts = selector.split(',').map((part) => part.trim())
  return parts.length > 0 && parts.every(isSafeSelectorPart)
}

function isSafeDeclaration({ property, value }: Declaration): boolean {
  if (!SAFE_PROPS.has(property)) return false
  if (/url\s*\(/i.test(value)) return false
  if (/["'&<>]/.test(value)) return false
  if (/!important/i.test(value)) return false
  if (/expression\s*\(/i.test(value)) return false
  if (value.includes('//')) return false
  return true
}

function arbitraryValue(value: string): string {
  return value.trim().replace(/\s+/g, '_')
}

function toUtility({ property, value }: Declaration): string {
  const keyword = KEYWORD_CLASS[property]?.[value.toLocaleLowerCase()]
  if (keyword) return keyword
  const encoded = arbitraryValue(value)
  const prefix = ARBITRARY_PREFIX[property]
  if (prefix) return `${prefix}-[${encoded}]`
  return `[${property}:${encoded}]`
}

function emitRule(selector: string, declarations: Declaration[]): string {
  const body = declarations
    .map((declaration) => `  ${declaration.property}: ${declaration.value};`)
    .join('\n')
  return `${selector} {\n${body}\n}`
}

function mergeClasses(existing: string, added: string): string {
  return [...existing.split(/\s+/).filter(Boolean), ...added.split(/\s+/).filter(Boolean)].join(
    ' ',
  )
}

function withClasses(openTag: string, classes: string): string {
  if (/class\s*=/i.test(openTag)) {
    return openTag.replace(/class\s*=\s*(["'])([\s\S]*?)\1/i, (_, quote: string, value: string) => {
      return `class=${quote}${mergeClasses(value, classes)}${quote}`
    })
  }
  return openTag.replace(/^(<[a-z][a-z0-9-]*)/i, `$1 class="${classes}"`)
}

function classNames(openTag: string): string[] {
  const attribute = openTag.match(/class\s*=\s*(["'])([\s\S]*?)\1/i)
  return attribute?.[2]?.split(/\s+/).filter(Boolean) ?? []
}

function applyToTargets(html: string, target: string, classes: string): string {
  return html.replace(/<[a-z][a-z0-9-]*\b[^>]*>/gi, (openTag) => {
    const tag = openTag.match(/^<([a-z][a-z0-9-]*)/i)?.[1]?.toLocaleLowerCase()
    if (!tag) return openTag
    if (TYPE.test(target)) {
      return tag === target ? withClasses(openTag, classes) : openTag
    }
    if (CLASS.test(target)) {
      return classNames(openTag).includes(target.slice(1))
        ? withClasses(openTag, classes)
        : openTag
    }
    const [typeName, className] = target.split('.')
    if (tag !== typeName) return openTag
    return classNames(openTag).includes(className)
      ? withClasses(openTag, classes)
      : openTag
  })
}

function formatSnippet(style: string, html: string): string {
  const leftover = style.trim().replaceAll('</style', '<\\/style')
  if (!leftover) return html
  return `<style>\n${leftover}\n</style>\n${html}`
}

export function toTailwindSnippet(html: string, css: string): string {
  const leftovers: string[] = []
  const classesByTarget = new Map<string, string[]>()

  for (const node of parseCss(css)) {
    if (node.kind === 'raw') {
      leftovers.push(node.text)
      continue
    }
    if (!isSafeSelector(node.selector)) {
      leftovers.push(node.text)
      continue
    }

    const safe: string[] = []
    const risky: Declaration[] = []
    for (const declaration of node.declarations) {
      if (isSafeDeclaration(declaration)) safe.push(toUtility(declaration))
      else risky.push(declaration)
    }
    if (risky.length > 0) leftovers.push(emitRule(node.selector, risky))
    if (safe.length === 0) continue
    for (const part of node.selector.split(',')) {
      const target = part.trim()
      const current = classesByTarget.get(target) ?? []
      current.push(...safe)
      classesByTarget.set(target, current)
    }
  }

  let nextHtml = html
  for (const [target, utilities] of classesByTarget) {
    nextHtml = applyToTargets(nextHtml, target, [...new Set(utilities)].join(' '))
  }

  return formatSnippet(leftovers.join('\n\n'), nextHtml)
}
