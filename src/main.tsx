import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { pageLanguage, preferredLanguage } from './i18n/language.ts'
import { App } from './ui/App.tsx'
import './index.css'

const root = document.getElementById('root')!
const language = preferredLanguage()
const app = (
  <StrictMode>
    <App initialLanguage={language} />
  </StrictMode>
)

// The published pages already contain the first screen in their own language (see build/prerender.ts).
if (root.hasChildNodes() && language === pageLanguage()) hydrateRoot(root, app)
else createRoot(root).render(app)
