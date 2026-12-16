import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { LANGUAGES, languagePath, type Language } from './i18n/language.ts'
import type { StaticPage } from './static-page.ts'
import { App } from './ui/App.tsx'

/** The first screen of the app in each language, for the static pages. Only runs during the build. */
export function renderPages(): StaticPage[] {
  return (Object.keys(LANGUAGES) as Language[]).map((language) => ({
    language,
    path: languagePath(language),
    seo: LANGUAGES[language].seo,
    html: renderToString(
      <StrictMode>
        <App initialLanguage={language} />
      </StrictMode>,
    ),
  }))
}
