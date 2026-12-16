import { SOURCE_URL } from '../../site.config.ts'
import { useMessages } from '../i18n/context.ts'
import type { Language } from '../i18n/language.ts'
import { Logo } from './Logo.tsx'

const STEPS = ['upload', 'crop', 'adjust', 'download'] as const
export type Step = (typeof STEPS)[number]

export function Header({ language, onLanguage }: { language: Language; onLanguage: (language: Language) => void }) {
  const t = useMessages()
  return (
    <header className="flex items-center justify-between gap-4">
      <Logo />
      <label className="relative">
        <span className="sr-only">{t.language}</span>
        <select
          className="min-h-10 appearance-none rounded-md border border-control bg-surface pr-10 pl-3.5"
          value={language}
          onChange={(e) => onLanguage(e.target.value as Language)}
        >
          <option value="es" lang="es">
            Español
          </option>
          <option value="en" lang="en">
            English
          </option>
        </select>
        {/* The native arrow sticks to the border and cannot be moved. */}
        <svg
          aria-hidden="true"
          viewBox="0 0 12 8"
          className="pointer-events-none absolute top-1/2 right-3.5 w-3 -translate-y-1/2 fill-none stroke-current stroke-2"
        >
          <path d="M1 1.5l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </label>
    </header>
  )
}

interface StepNavProps {
  current: Step
  hasPhoto: boolean
  onStep: (step: Step) => void
}

export function StepNav({ current, hasPhoto, onStep }: StepNavProps) {
  const t = useMessages()
  return (
    <nav aria-label={t.steps.label}>
      <ol className="grid grid-cols-4 gap-1.5 sm:gap-3">
        {STEPS.map((step, i) => (
          <li key={step}>
            <button
              type="button"
              disabled={step !== 'upload' && !hasPhoto}
              aria-current={step === current ? 'step' : undefined}
              className="min-h-11 w-full border-t-4 border-line pt-1.5 text-left text-sm text-muted not-disabled:hover:text-pen aria-[current]:border-pen aria-[current]:font-semibold aria-[current]:text-ink sm:text-base"
              onClick={() => onStep(step)}
            >
              {i + 1}. {t.steps[step]}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function Footer() {
  const t = useMessages()
  return (
    <footer className="flex flex-wrap gap-x-6 gap-y-1 border-t border-line py-4 text-sm text-muted">
      <span>{t.footer.license}</span>
      <a href={SOURCE_URL} className="underline underline-offset-4 hover:text-pen">
        {t.footer.source}
      </a>
    </footer>
  )
}
