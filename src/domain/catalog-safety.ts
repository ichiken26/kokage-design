const forbiddenMarkup = [
  /<script\b/i,
  /\son[a-z][\w:-]*\s*=/i,
  /javascript\s*:/i,
  /<(?:iframe|object|embed)\b/i,
  /<meta\b[^>]*\bhttp-equiv\s*=/i,
  /<base\b/i,
]

const urlAttribute =
  /\s(?:(?:xlink:)?href|src|srcset|action|formaction|poster|data)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi
const styleAttribute = /\sstyle\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi
const styleElement = /<style\b[^>]*>[\s\S]*?(?:<\/style\s*>|$)/gi
const cssUrl = /url\s*\(\s*(?:"[^"]*"|'[^']*'|[^)]*)\s*\)/gi

function decodedForSafety(source: string): string {
  return source
    .replace(/&#x([0-9a-f]+);?/gi, (_, digits: string) =>
      String.fromCodePoint(Number.parseInt(digits, 16)),
    )
    .replace(/&#([0-9]+);?/g, (_, digits: string) =>
      String.fromCodePoint(Number.parseInt(digits, 10)),
    )
    .replace(/&(colon|tab|newline);/gi, (entity) =>
      entity.toLocaleLowerCase() === '&colon;'
        ? ':'
        : entity.toLocaleLowerCase() === '&tab;'
          ? '\t'
          : '\n',
    )
}

function decodedCssForSafety(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\\([0-9a-f]{1,6})\s?/gi, (_, digits: string) => {
      const codePoint = Number.parseInt(digits, 16)
      return codePoint > 0 && codePoint <= 0x10ffff
        ? String.fromCodePoint(codePoint)
        : '\uFFFD'
    })
}

function compactUrl(value: string): string {
  return Array.from(value)
    .filter((character) => character.charCodeAt(0) > 32)
    .join('')
    .toLocaleLowerCase()
}

function isSafeEmbeddedUrl(value: string): boolean {
  const compact = compactUrl(value)
  return !compact || compact.startsWith('#') || compact.startsWith('data:')
}

function hasUnsafeCss(css: string): boolean {
  const inspected = decodedCssForSafety(css)
  if (/@import\b/i.test(inspected) || /(?:https?:|\/\/)/i.test(inspected)) {
    return true
  }
  for (const match of inspected.matchAll(cssUrl)) {
    const matchedUrl = match[0]
    const openingParenthesis = matchedUrl.indexOf('(')
    const rawValue = matchedUrl.slice(openingParenthesis + 1, -1).trim()
    const quoted = rawValue.startsWith('"') || rawValue.startsWith("'")
    const value = quoted ? rawValue.slice(1, -1) : rawValue
    if (!isSafeEmbeddedUrl(value)) return true
  }
  return false
}

function attributeValue(matchedAttribute: string): string {
  const rawValue = matchedAttribute
    .slice(matchedAttribute.indexOf('=') + 1)
    .trim()
  const quoted = rawValue.startsWith('"') || rawValue.startsWith("'")
  return quoted ? rawValue.slice(1, -1) : rawValue
}

function hasUnsafeEmbeddedCss(html: string): boolean {
  for (const match of html.matchAll(styleAttribute)) {
    if (hasUnsafeCss(attributeValue(match[0]))) return true
  }
  for (const match of html.matchAll(styleElement)) {
    const element = match[0]
    const contentStart = element.indexOf('>') + 1
    const closingTag = element.toLocaleLowerCase().lastIndexOf('</style')
    const contentEnd = closingTag === -1 ? element.length : closingTag
    if (hasUnsafeCss(element.slice(contentStart, contentEnd))) return true
  }
  return false
}

function hasUnsafeUrlAttribute(html: string): boolean {
  for (const match of html.matchAll(urlAttribute)) {
    const matchedAttribute = match[0]
    const attributeName = matchedAttribute
      .slice(0, matchedAttribute.indexOf('='))
      .trim()
      .toLocaleLowerCase()
    const value = attributeValue(matchedAttribute)
    if (attributeName === 'srcset' && value) return true
    if (!isSafeEmbeddedUrl(value)) return true
  }
  return false
}

export class UnsafeCatalogContentError extends Error {
  constructor(kind: 'HTML' | 'CSS') {
    super(`Unsafe ${kind} in catalog entry`)
    this.name = 'UnsafeCatalogContentError'
  }
}

export function assertSafeMarkup(html: string): void {
  const inspected = decodedForSafety(html)
  const unsafe =
    forbiddenMarkup.some((pattern) => pattern.test(inspected)) ||
    hasUnsafeEmbeddedCss(inspected) ||
    hasUnsafeUrlAttribute(inspected)
  if (unsafe) {
    throw new UnsafeCatalogContentError('HTML')
  }
}

export function assertSafeCss(css: string): void {
  if (hasUnsafeCss(css)) {
    throw new UnsafeCatalogContentError('CSS')
  }
}
