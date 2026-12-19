import type { Language } from './language'

const translations = {
  browseByType: { ja: '種別から探す', en: 'Browse by type' },
  browseByFamily: { ja: '部品から探す', en: 'Browse by component' },
  viewType: { ja: 'この種別の一覧', en: 'View this type' },
  typeComponent: { ja: 'コンポーネント', en: 'Components' },
  typeLayout: { ja: 'レイアウト', en: 'Layouts' },
  typeFlex: { ja: 'Flex', en: 'Flex' },
  typeGrid: { ja: 'Grid', en: 'Grid' },
  typeAnimation: { ja: 'アニメーション', en: 'Animation' },
  typeBackground: { ja: '背景', en: 'Backgrounds' },
  typeIcon: { ja: 'アイコン', en: 'Icons' },
  typeToken: { ja: 'トークン', en: 'Tokens' },
  references: { ja: '参考にしたサイト', en: 'Referenced sites' },
  switchLanguage: { ja: 'English', en: '日本語' },
  search: { ja: '検索', en: 'Search' },
  query: { ja: 'キーワード', en: 'Keywords' },
  genre: { ja: 'ジャンル', en: 'Genre' },
  category: { ja: 'カテゴリ', en: 'Category' },
  tag: { ja: 'タグ', en: 'Tag' },
  apply: { ja: '絞り込む', en: 'Apply filters' },
  clear: { ja: 'クリア', en: 'Clear' },
  noResults: { ja: '該当するデザインはありません。', en: 'No designs found.' },
  pagination: { ja: 'ページ切り替え', en: 'Pagination' },
  previousPage: { ja: '前へ', en: 'Previous' },
  nextPage: { ja: '次へ', en: 'Next' },
  resultCount: { ja: '件', en: 'results' },
  preview: { ja: 'プレビュー', en: 'Preview' },
  copyHtml: { ja: 'HTMLをコピー', en: 'Copy HTML' },
  copyCss: { ja: 'CSSをコピー', en: 'Copy CSS' },
  copyTailwind: { ja: 'Tailwindをコピー', en: 'Copy Tailwind' },
  copiedHtml: { ja: 'HTMLをコピーしました', en: 'Copied HTML' },
  copiedCss: { ja: 'CSSをコピーしました', en: 'Copied CSS' },
  copiedTailwind: { ja: 'Tailwindをコピーしました', en: 'Copied Tailwind' },
  colorwayPick: { ja: '色彩', en: 'Palette' },
  back: { ja: '一覧へ戻る', en: 'Back to designs' },
  type: { ja: '種類', en: 'Type' },
  family: { ja: '部品', en: 'Family' },
  closePanel: { ja: '閉じる', en: 'Close' },
} as const

export type CopyKey = keyof typeof translations

export function copy(key: CopyKey, language: Language): string {
  return translations[key][language]
}
