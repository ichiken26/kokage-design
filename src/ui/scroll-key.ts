export function overlayScrollKey(location: {
  pathname: string
  searchStr: string
}): string {
  const match = location.pathname.match(/^\/(ja|en)(?:\/[^/]*)?\/?$/)
  if (!match) return `${location.pathname}${location.searchStr}`
  return `/${match[1]}${location.searchStr}`
}
