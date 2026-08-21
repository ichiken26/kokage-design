export const languages = ['ja', 'en'] as const
export type Language = (typeof languages)[number]

export function isLanguage(value: string): value is Language {
  return languages.some((language) => language === value)
}

export function localized(
  value: { ja: string; en: string },
  language: Language,
): string {
  return value[language]
}
