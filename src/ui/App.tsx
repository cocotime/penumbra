import { useEffect, useRef, useState } from 'react'
import { fitRatio, type Rect } from '../core/crop.ts'
import { createGrid } from '../core/grid.ts'
import { initialLanguage, LanguageContext, LANGUAGES, saveLanguage, type Language } from '../i18n/context.ts'
import { AdjustStep } from './AdjustStep.tsx'
import { CropStep } from './CropStep.tsx'
import { DownloadStep } from './DownloadStep.tsx'
import { Footer, Header, StepNav, type Step } from './Layout.tsx'
import { disposePhoto, rotatePhoto, type Photo } from './photo.ts'
import { DEFAULT_SETTINGS, orientationFor, type Settings } from './settings.ts'
import { UploadStep } from './UploadStep.tsx'
import { useSheet } from './useSheet.ts'

interface Work {
  photo: Photo
  crop: Rect
}

/** The largest centred crop with the proportions of the sheet. */
function fullCrop({ canvas: { width, height } }: Photo, settings: Settings): Rect {
  const { cols, rows } = createGrid(settings)
  return fitRatio({ x: 0, y: 0, width, height }, cols / rows)
}

export function App() {
  const [language, setLanguage] = useState<Language>(initialLanguage)
  const [step, setStep] = useState<Step>('upload')
  const [work, setWork] = useState<Work | null>(null)
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS)
  const t = LANGUAGES[language]

  useEffect(() => {
    document.documentElement.lang = language
    document.title = t.documentTitle
  }, [language, t])

  // Only the first step takes dropped files. Elsewhere the browser would leave the page to show them, and
  // the work would be lost.
  useEffect(() => {
    if (step === 'upload') return
    const ignore = (e: DragEvent) => {
      e.preventDefault()
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'none'
    }
    window.addEventListener('dragover', ignore)
    window.addEventListener('drop', ignore)
    return () => {
      window.removeEventListener('dragover', ignore)
      window.removeEventListener('drop', ignore)
    }
  }, [step])

  // Pictures load asynchronously, so what they replace has to be read when they arrive.
  const latest = useRef({ work, settings })
  useEffect(() => {
    latest.current = { work, settings }
  })

  const previousStep = useRef(step)
  useEffect(() => {
    if (previousStep.current === step) return
    previousStep.current = step
    window.scrollTo(0, 0)
    document.querySelector<HTMLElement>('[data-step-title]')?.focus({ preventScroll: true })
  }, [step])

  /** A new picture starts with the orientation that suits it and the widest crop. */
  const openPicture = (photo: Photo) => {
    const { work: replaced, settings: current } = latest.current
    if (replaced) disposePhoto(replaced.photo)
    const next = { ...current, orientation: orientationFor(photo.canvas) }
    setSettings(next)
    setWork({ photo, crop: fullCrop(photo, next) })
  }

  const changeSettings = (change: Partial<Settings>) => {
    const next = { ...settings, ...change }
    setSettings(next)
    // A portrait crop is useless for a landscape sheet, so that change starts the crop again.
    if (work && next.orientation !== settings.orientation) {
      setWork({ ...work, crop: fullCrop(work.photo, next) })
    }
  }

  return (
    <LanguageContext value={language}>
      <div className="mx-auto flex min-h-svh max-w-6xl flex-col gap-8 px-4 py-5 sm:px-8">
        <Header
          language={language}
          onLanguage={(next) => {
            saveLanguage(next)
            setLanguage(next)
          }}
        />
        <StepNav current={step} hasPhoto={work !== null} onStep={setStep} />
        <main className="flex-1">
          {step === 'upload' && (
            <UploadStep
              onPhoto={(photo) => {
                openPicture(photo)
                setStep('crop')
              }}
            />
          )}
          {step === 'crop' && work && (
            <CropStep
              photo={work.photo}
              crop={work.crop}
              settings={settings}
              onCrop={(crop) => setWork((w) => (w?.photo === work.photo ? { ...w, crop } : w))}
              onOrientation={(orientation) => changeSettings({ orientation })}
              onRotate={async () => openPicture(await rotatePhoto(work.photo))}
              onBack={() => setStep('upload')}
              onNext={() => setStep('adjust')}
            />
          )}
          {(step === 'adjust' || step === 'download') && work && (
            <DrawingSteps {...{ step, work, settings }} onChange={changeSettings} onStep={setStep} />
          )}
        </main>
        <Footer />
      </div>
    </LanguageContext>
  )
}

interface DrawingStepsProps {
  step: 'adjust' | 'download'
  work: Work
  settings: Settings
  onChange: (change: Partial<Settings>) => void
  onStep: (step: Step) => void
}

/** The two steps that need the finished sheet; kept apart so that the others never compute it. */
function DrawingSteps({ step, work, settings, onChange, onStep }: DrawingStepsProps) {
  const drawing = useSheet(work.photo, work.crop, settings)
  return step === 'adjust' ? (
    <AdjustStep
      {...{ drawing, settings, onChange }}
      onBack={() => onStep('crop')}
      onNext={() => onStep('download')}
    />
  ) : (
    <DownloadStep {...{ drawing, settings }} name={work.photo.name} onBack={() => onStep('adjust')} />
  )
}
