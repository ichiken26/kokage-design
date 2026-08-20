import type { Language } from './language'

const translations = {
  siteName: { ja: 'CSS デザインブック', en: 'CSS Design Book' },
  landingTitle: {
    ja: 'HTML と CSS のデザイン辞書',
    en: 'A design dictionary for HTML and CSS',
  },
  landingDescription: {
    ja: 'セマンティック HTML と生 CSS だけで完成したデザインを探し、原文のまま利用できます。',
    en: 'Find complete designs made with semantic HTML and plain CSS, then reuse the original source.',
  },
  browse: { ja: 'デザインを見る', en: 'Browse designs' },
  designs: { ja: 'デザイン一覧', en: 'Designs' },
  search: { ja: '検索', en: 'Search' },
  query: { ja: 'キーワード', en: 'Keywords' },
  genre: { ja: 'ジャンル', en: 'Genre' },
  category: { ja: 'カテゴリ', en: 'Category' },
  tag: { ja: 'タグ', en: 'Tag' },
  favoritesOnly: { ja: 'おすすめのみ', en: 'Favorites only' },
  apply: { ja: '絞り込む', en: 'Apply filters' },
  clear: { ja: 'クリア', en: 'Clear' },
  noResults: { ja: '該当するデザインはありません。', en: 'No designs found.' },
  resultCount: { ja: '件', en: 'results' },
  preview: { ja: 'プレビュー', en: 'Preview' },
  copyHtml: { ja: 'HTMLをコピー', en: 'Copy HTML' },
  copyCss: { ja: 'CSSをコピー', en: 'Copy CSS' },
  favorite: { ja: 'おすすめ', en: 'Favorite' },
  back: { ja: '一覧へ戻る', en: 'Back to designs' },
  type: { ja: '種類', en: 'Type' },
} as const

export type CopyKey = keyof typeof translations

export function copy(key: CopyKey, language: Language): string {
  return translations[key][language]
}
