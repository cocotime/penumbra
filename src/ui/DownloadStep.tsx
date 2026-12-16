import { useContext } from 'react'
import { LanguageContext, useMessages } from '../i18n/context.ts'
import { Button, StepTitle } from './controls.tsx'
import { downloadPdf, downloadPng } from './download.ts'
import { Facts } from './Facts.tsx'
import { Legend } from './Legend.tsx'
import { DrawingPreview } from './Preview.tsx'
import type { Settings } from './settings.ts'
import type { Drawing } from './useSheet.ts'
import { useTask } from './useTask.ts'

interface DownloadStepProps {
  drawing: Drawing
  settings: Settings
  name: string
  onBack: () => void
}

export function DownloadStep({ drawing: { sheet }, settings, name, onBack }: DownloadStepProps) {
  const t = useMessages()
  const language = useContext(LanguageContext)
  const [state, run] = useTask()
  const working = state === 'working'
  return (
    <div className="grid items-start gap-8 md:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:gap-14">
      <div className="border border-line max-md:order-last">
        <DrawingPreview sheet={sheet} label={t.adjust.drawingAlt(sheet.grid.cols, sheet.grid.rows)} />
      </div>
      <div className="grid gap-7">
        <div className="grid gap-2">
          <StepTitle>{t.download.title}</StepTitle>
          <p className="max-w-prose text-muted">{t.download.contents}</p>
        </div>
        <Facts sheet={sheet} />
        <div className="grid gap-3">
          <div className="flex flex-wrap gap-3">
            <Button
              variant="primary"
              disabled={working}
              onClick={() => void run(() => downloadPdf(sheet, settings.mode, name, t, language))}
            >
              {t.download.pdf}
            </Button>
            <Button disabled={working} onClick={() => void run(() => downloadPng(sheet, name))}>
              {t.download.png}
            </Button>
          </div>
          <p role="status" className={`min-h-6 ${state === 'error' ? 'font-medium text-danger' : 'text-muted'}`}>
            {working && t.download.working}
            {state === 'error' && t.download.error}
          </p>
        </div>
        <section className="grid gap-3">
          <h2 className="text-lg font-semibold">{t.download.legendTitle}</h2>
          <Legend sheet={sheet} />
        </section>
        <section className="grid gap-3">
          <h2 className="text-lg font-semibold">{t.download.printTitle}</h2>
          <ul className="grid max-w-prose list-disc gap-2 pl-5 marker:text-pen">
            {t.download.tips(sheet.penMm.toLocaleString(language)).map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </section>
        <div>
          <Button onClick={onBack}>{t.back}</Button>
        </div>
      </div>
    </div>
  )
}
