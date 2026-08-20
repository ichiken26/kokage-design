export const languages = ['ja', 'en'] as const
export type Language = (typeof languages)[number]

export function isLanguage(value: string): value is Language {
  return languages.some((language) => language === value)
}
