import { en } from './en.ts'
import { es, type Messages } from './es.ts'

export const LANGUAGES = { en, es } as const satisfies Record<string, Messages>
export type Language = keyof typeof LANGUAGES

/** Each language has its own address, so that it can be shared and found: English at the root, Spanish in es/. */
export const languagePath = (language: Language): string => (language === 'en' ? '' : `${language}/`)

export function languageOfPath(pathname: string, base: string): Language {
  return pathname.slice(base.length).split('/')[0] === 'es' ? 'es' : 'en'
}

/**
 * A link to es/ always opens in Spanish. The root also welcomes whoever just typed the address, so there the
 * language chosen before, or else the one of the browser, has priority.
 */
export function chooseLanguage(page: Language, saved: string | null, browser: string): Language {
  if (page !== 'en') return page
  if (saved === 'en' || saved === 'es') return saved
  return browser.toLowerCase().startsWith('es') ? 'es' : 'en'
}

const STORAGE_KEY = 'penumbra.language'

function savedLanguage(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    // Storage can be blocked; the browser language is a good enough answer.
    return null
  }
}

export const pageLanguage = (): Language => languageOfPath(location.pathname, import.meta.env.BASE_URL)

export const preferredLanguage = (): Language => chooseLanguage(pageLanguage(), savedLanguage(), navigator.language)

/** Remembers a language picked by hand. */
export function saveLanguage(language: Language): void {
  try {
    localStorage.setItem(STORAGE_KEY, language)
  } catch {
    // Same as above: the choice just will not be remembered.
  }
}

/** Makes the address and the document match the language, without reloading: the work in progress stays. */
export function showLanguage(language: Language): void {
  document.documentElement.lang = language
  document.title = LANGUAGES[language].seo.title
  if (pageLanguage() !== language) {
    history.replaceState(null, '', import.meta.env.BASE_URL + languagePath(language) + location.search + location.hash)
  }
}
