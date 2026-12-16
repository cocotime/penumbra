import { createContext, useContext } from 'react'
import type { Messages } from './es.ts'
import { LANGUAGES, type Language } from './language.ts'

export const LanguageContext = createContext<Language>('en')

export function useMessages(): Messages {
  return LANGUAGES[useContext(LanguageContext)]
}

export const formatNumber = (value: number, language: Language) =>
  value.toLocaleString(language, { useGrouping: 'always' } as Intl.NumberFormatOptions)

/** Rounded to 5 minutes: more precision would be pretending. */
export function formatDuration(seconds: number): string {
  if (seconds === 0) return '0 min'
  const minutes = Math.max(5, Math.round(seconds / 300) * 5)
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return [h && `${h} h`, m && `${m} min`].filter(Boolean).join(' ')
}
