export const catalogKindFolders = {
  components: 'component',
  layouts: 'layout',
  flex: 'flex',
  grids: 'grid',
  animations: 'animation',
  backgrounds: 'background',
  icons: 'icon',
  tokens: 'token',
} as const

export const catalogFoldersByKind = {
  component: 'components',
  layout: 'layouts',
  flex: 'flex',
  grid: 'grids',
  animation: 'animations',
  background: 'backgrounds',
  icon: 'icons',
  token: 'tokens',
} as const

export type CatalogKindFolder = keyof typeof catalogKindFolders
export type CatalogKind = (typeof catalogKindFolders)[CatalogKindFolder]

export type PathDesignType = { [K in CatalogKind]?: string } & (
  | { component: string }
  | { layout: string }
  | { flex: string }
  | { grid: string }
  | { animation: string }
  | { background: string }
  | { icon: string }
  | { token: string }
)

export function isCatalogKindFolder(value: string): value is CatalogKindFolder {
  return value in catalogKindFolders
}

export function parseCatalogMetaPath(path: string): {
  id: string
  design_type: PathDesignType
} {
  const match = path.match(/\/catalog\/([^/]+)\/([^/]+)\/([^/]+)\/meta\.json$/)
  if (!match) {
    throw new Error('catalog path must be catalog/<kind>/<name>/<id>/meta.json')
  }
  const folder = match[1]
  const name = match[2]
  const id = match[3]
  if (!folder || !name || !id || !isCatalogKindFolder(folder)) {
    throw new Error('catalog path must be catalog/<kind>/<name>/<id>/meta.json')
  }
  return {
    id,
    design_type: { [catalogKindFolders[folder]]: name } as PathDesignType,
  }
}

export function catalogFolderFromDesignType(
  design_type: PathDesignType,
): CatalogKindFolder {
  const kind = Object.keys(design_type)[0]
  if (!kind || !(kind in catalogFoldersByKind)) {
    throw new Error('design_type is missing a kind')
  }
  return catalogFoldersByKind[kind as CatalogKind]
}

export function catalogTypeNameOf(design_type: PathDesignType): string {
  const name = Object.values(design_type)[0]
  if (!name) throw new Error('design_type is missing a name')
  return name
}
