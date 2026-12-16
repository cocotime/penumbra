import { describe, expect, it } from 'vitest'
import { chooseLanguage, LANGUAGES, languageOfPath, languagePath } from '../src/i18n/language.ts'

describe('language of the page', () => {
  it.each(['/', '/penumbra/'])('is in the address, with the site at %s', (base) => {
    expect(languageOfPath(base, base)).toBe('en')
    expect(languageOfPath(`${base}es/`, base)).toBe('es')
    expect(languageOfPath(`${base}es`, base)).toBe('es')
    expect(languageOfPath(`${base}essay`, base)).toBe('en')
    for (const language of ['en', 'es'] as const) {
      expect(languageOfPath(base + languagePath(language), base)).toBe(language)
    }
  })

  it('always respects a Spanish link', () => {
    expect(chooseLanguage('es', 'en', 'en-GB')).toBe('es')
  })

  it('at the root follows the earlier choice, then the browser', () => {
    expect(chooseLanguage('en', null, 'es-ES')).toBe('es')
    expect(chooseLanguage('en', 'en', 'es-ES')).toBe('en')
    expect(chooseLanguage('en', 'es', 'en-GB')).toBe('es')
    expect(chooseLanguage('en', null, 'fr')).toBe('en')
  })
})

describe('texts for search engines', () => {
  it.each(['en', 'es'] as const)('fit in a search result (%s)', (language) => {
    const { title, description } = LANGUAGES[language].seo
    expect(title.length).toBeLessThanOrEqual(60)
    expect(description.length).toBeLessThanOrEqual(160)
  })
})
