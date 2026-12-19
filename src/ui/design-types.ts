import type { Design } from '../contracts/generated/design'
import { copy } from './copy'
import type { CopyKey } from './copy'
import type { Language } from './language'

export const designTypeKinds = [
  'component',
  'layout',
  'flex',
  'grid',
  'animation',
  'background',
  'icon',
  'token',
] as const

export type DesignTypeKind = (typeof designTypeKinds)[number]

export const componentFamilyOrder = [
  'button',
  'toggle',
  'input',
  'textarea',
  'select',
  'search',
  'checkbox',
  'radio',
  'range',
  'file',
  'card',
  'dialog',
  'modal',
  'popover',
  'tooltip',
  'details',
  'tabs',
  'breadcrumb',
  'pagination',
  'nav',
  'list',
  'table',
  'badge',
  'chip',
  'alert',
  'quote',
  'progress',
  'avatar',
  'kbd',
  'skeleton',
  'stat',
  'rating',
  'code',
  'empty',
  'timeline',
  'fieldset',
  'banner',
  'byline',
] as const

export type ComponentFamily = (typeof componentFamilyOrder)[number]

const copyKeys = {
  component: 'typeComponent',
  layout: 'typeLayout',
  flex: 'typeFlex',
  grid: 'typeGrid',
  animation: 'typeAnimation',
  background: 'typeBackground',
  icon: 'typeIcon',
  token: 'typeToken',
} as const satisfies Record<DesignTypeKind, CopyKey>

const familyLabels: Record<ComponentFamily, { ja: string; en: string }> = {
  button: { ja: 'ボタン', en: 'Buttons' },
  toggle: { ja: 'トグル', en: 'Toggles' },
  input: { ja: '入力', en: 'Inputs' },
  textarea: { ja: 'テキストエリア', en: 'Textareas' },
  select: { ja: 'セレクト', en: 'Selects' },
  search: { ja: '検索窓', en: 'Search fields' },
  checkbox: { ja: 'チェックボックス', en: 'Checkboxes' },
  radio: { ja: 'ラジオ', en: 'Radios' },
  range: { ja: 'スライダー', en: 'Sliders' },
  file: { ja: 'ファイル', en: 'File pickers' },
  card: { ja: 'カード', en: 'Cards' },
  dialog: { ja: 'ダイアログ', en: 'Dialogs' },
  modal: { ja: 'モーダル', en: 'Modals' },
  popover: { ja: 'ポップアップ', en: 'Popovers' },
  tooltip: { ja: 'ツールチップ', en: 'Tooltips' },
  details: { ja: 'アコーディオン', en: 'Accordions' },
  tabs: { ja: 'タブ', en: 'Tabs' },
  breadcrumb: { ja: 'パンくず', en: 'Breadcrumbs' },
  pagination: { ja: 'ページネーション', en: 'Pagination' },
  nav: { ja: 'ナビ', en: 'Navigation' },
  list: { ja: 'リスト', en: 'Lists' },
  table: { ja: 'テーブル', en: 'Tables' },
  badge: { ja: 'バッジ', en: 'Badges' },
  chip: { ja: 'チップ', en: 'Chips' },
  alert: { ja: 'アラート', en: 'Alerts' },
  quote: { ja: '引用', en: 'Quotes' },
  progress: { ja: 'プログレス', en: 'Progress' },
  avatar: { ja: 'アバター', en: 'Avatars' },
  kbd: { ja: 'キー', en: 'Keys' },
  skeleton: { ja: 'スケルトン', en: 'Skeletons' },
  stat: { ja: '統計', en: 'Stats' },
  rating: { ja: '評価', en: 'Ratings' },
  code: { ja: 'コード', en: 'Code' },
  empty: { ja: '空状態', en: 'Empty states' },
  timeline: { ja: '手順', en: 'Timelines' },
  fieldset: { ja: 'フィールドセット', en: 'Fieldsets' },
  banner: { ja: 'バナー', en: 'Banners' },
  byline: { ja: 'バイライン', en: 'Bylines' },
}

export function isDesignTypeKind(value: string): value is DesignTypeKind {
  return (designTypeKinds as readonly string[]).includes(value)
}

export function isComponentFamily(value: string): value is ComponentFamily {
  return (componentFamilyOrder as readonly string[]).includes(value)
}

export function designTypeLabel(kind: DesignTypeKind, language: Language) {
  return copy(copyKeys[kind], language)
}

export function componentFamilyLabel(name: string, language: Language) {
  return isComponentFamily(name) ? familyLabels[name][language] : name
}

export function designTypeKindOf(design: Design) {
  const kind = Object.keys(design.design_type)[0]
  if (!kind || !isDesignTypeKind(kind)) {
    throw new Error('design_type is missing a kind')
  }
  return kind
}

export function designTypeNameOf(design: Design) {
  const name = Object.values(design.design_type)[0]
  if (!name) throw new Error('design_type is missing a name')
  return name
}

export function groupByTypeName(designs: Design[]) {
  const grouped = new Map<string, Design[]>()
  for (const design of designs) {
    const name = designTypeNameOf(design)
    const items = grouped.get(name) ?? []
    items.push(design)
    grouped.set(name, items)
  }
  const known = componentFamilyOrder.filter((name) => grouped.has(name))
  const extra = [...grouped.keys()]
    .filter((name) => !isComponentFamily(name))
    .sort((left, right) => left.localeCompare(right))
  return [...known, ...extra].map((name) => ({
    name,
    items: grouped.get(name) ?? [],
  }))
}
