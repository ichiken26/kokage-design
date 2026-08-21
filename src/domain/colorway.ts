export function defaultColorId(
  colors: readonly { id: string; is_default: boolean }[],
): string {
  const defaults = colors.filter((color) => color.is_default)
  if (defaults.length !== 1 || !defaults[0]) {
    throw new Error('exactly one color must be is_default')
  }
  return defaults[0].id
}

export function defaultColorCss(css: Record<string, string>, colorId: string) {
  return css[colorId] ?? ''
}
