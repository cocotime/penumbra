import { useContext, type ReactNode } from 'react'
import type { Orientation, PaperId } from '../core/grid.ts'
import { LanguageContext, useMessages } from '../i18n/context.ts'
import type { TemplateMode } from '../render/pdf.ts'
import { Button, Choice, Slider, StepTitle, TextButton, Toggle } from './controls.tsx'
import { downloadTestSheet } from './download.ts'
import { Facts } from './Facts.tsx'
import { DrawingPreview, PhotoPreview } from './Preview.tsx'
import { CELL_SIZES_MM, DEFAULT_TONE, PEN_WIDTHS_MM, type Settings } from './settings.ts'
import type { Drawing } from './useSheet.ts'
import { useTask } from './useTask.ts'

interface AdjustStepProps {
  drawing: Drawing
  settings: Settings
  onChange: (change: Partial<Settings>) => void
  onBack: () => void
  onNext: () => void
}

export function AdjustStep({ drawing, settings, onChange, onBack, onNext }: AdjustStepProps) {
  const t = useMessages()
  const language = useContext(LanguageContext)
  const [testSheet, runTestSheet] = useTask()
  const { cropped, sheet } = drawing
  const signed = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(Math.round(v * 100))}`

  return (
    <div className="grid gap-5">
      <StepTitle>{t.adjust.title}</StepTitle>
      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_19rem] lg:grid-cols-[minmax(0,1fr)_21rem]">
        {/* The preview stays in view while the controls scroll: beside it, or under it on phones. */}
        <div className="grid content-start gap-5 self-start max-md:contents md:sticky md:top-5">
          <div className="z-10 grid grid-cols-2 items-start gap-3 bg-page max-md:sticky max-md:top-0 max-md:-mx-4 max-md:border-b max-md:border-line max-md:px-4 max-md:py-2 md:gap-5">
            <Figure caption={t.adjust.original}>
              <PhotoPreview canvas={cropped} label={t.adjust.original} />
            </Figure>
            <Figure caption={t.adjust.drawing}>
              <DrawingPreview sheet={sheet} label={t.adjust.drawingAlt(sheet.grid.cols, sheet.grid.rows)} />
            </Figure>
          </div>
          <Facts sheet={sheet} />
        </div>

        <div className="grid content-start gap-7">
          <Group title={t.adjust.toneGroup}>
            <Slider
              label={t.adjust.brightness}
              value={settings.brightness}
              min={-1}
              max={1}
              step={0.05}
              display={signed(settings.brightness)}
              onChange={(brightness) => onChange({ brightness })}
            />
            <Slider
              label={t.adjust.contrast}
              value={settings.contrast}
              min={-1}
              max={1}
              step={0.05}
              display={signed(settings.contrast)}
              onChange={(contrast) => onChange({ contrast })}
            />
            <Toggle
              label={t.adjust.dither}
              hint={t.adjust.ditherHint}
              checked={settings.dither}
              onChange={(dither) => onChange({ dither })}
            />
            <Toggle
              label={t.adjust.equalize}
              hint={t.adjust.equalizeHint}
              checked={settings.equalize}
              onChange={(equalize) => onChange({ equalize })}
            />
            <TextButton onClick={() => onChange(DEFAULT_TONE)}>{t.adjust.reset}</TextButton>
          </Group>

          <Group title={t.adjust.paperGroup}>
            <Slider
              label={t.adjust.cell}
              value={settings.cellMm}
              {...CELL_SIZES_MM}
              display={`${settings.cellMm.toLocaleString(language)} mm`}
              onChange={(cellMm) => onChange({ cellMm })}
            />
            <Choice<number>
              label={t.adjust.pen}
              value={settings.penMm}
              options={PEN_WIDTHS_MM.map((mm) => [mm, `${mm.toLocaleString(language)} mm`] as const)}
              onChange={(penMm) => onChange({ penMm })}
            />
            <div className="text-sm">
              <p className="text-muted">{t.adjust.testSheetHint}</p>
              <TextButton
                disabled={testSheet === 'working'}
                onClick={() => void runTestSheet(() => downloadTestSheet(settings.paper, settings.penMm, t))}
              >
                {t.adjust.testSheet}
              </TextButton>
              <p role="status" className="text-danger empty:hidden">
                {testSheet === 'error' && t.download.error}
              </p>
            </div>
            <Choice<PaperId>
              label={t.adjust.paper}
              value={settings.paper}
              options={[
                ['a4', t.adjust.papers.a4],
                ['a3', t.adjust.papers.a3],
                ['letter', t.adjust.papers.letter],
              ]}
              onChange={(paper) => onChange({ paper })}
            />
            <Choice<Orientation>
              label={t.adjust.orientation}
              value={settings.orientation}
              options={[
                ['portrait', t.adjust.orientations.portrait],
                ['landscape', t.adjust.orientations.landscape],
              ]}
              onChange={(orientation) => onChange({ orientation })}
            />
          </Group>

          <Group title={t.adjust.templateGroup}>
            <div className="grid gap-1.5">
              <Choice<TemplateMode>
                label={t.adjust.mode}
                value={settings.mode}
                options={[
                  ['numbers', t.adjust.modes.numbers],
                  ['ghost', t.adjust.modes.ghost],
                ]}
                onChange={(mode) => onChange({ mode })}
              />
              <p className="text-sm text-muted">{t.adjust.modeHints[settings.mode]}</p>
            </div>
            <Toggle
              label={t.adjust.straight}
              hint={t.adjust.straightHint}
              checked={settings.straightStrokes}
              onChange={(straightStrokes) => onChange({ straightStrokes })}
            />
          </Group>

          <div className="flex flex-wrap gap-3">
            <Button onClick={onBack}>{t.back}</Button>
            <Button variant="primary" className="flex-1" onClick={onNext}>
              {t.adjust.next}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Figure({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className="grid gap-1.5">
      <figcaption className="text-sm text-muted">{caption}</figcaption>
      <div className="border border-line">{children}</div>
    </figure>
  )
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-line pt-4">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  )
}
