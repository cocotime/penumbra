import { createContext, useContext } from 'react'
import { en } from './en.ts'
import { es, type Messages } from './es.ts'

export const LANGUAGES = { es, en } as const satisfies Record<string, Messages>
export type Language = keyof typeof LANGUAGES

const STORAGE_KEY = 'penumbra.language'

export function initialLanguage(): Language {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'es' || saved === 'en') return saved
  } catch {
    // Storage can be blocked; the browser language is a good enough answer.
  }
  return navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en'
}

export function saveLanguage(language: Language): void {
  try {
    localStorage.setItem(STORAGE_KEY, language)
  } catch {
    // Same as above: the choice just will not be remembered.
  }
}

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
