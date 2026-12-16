import type { Messages } from '../i18n/es.ts'
import { formatDuration, formatNumber } from '../i18n/context.ts'
import type { Language } from '../i18n/language.ts'
import type { PaperId } from '../core/grid.ts'
import type { Sheet } from '../core/pipeline.ts'
import { solutionPng } from '../render/canvas.ts'
import type { TemplateMode } from '../render/pdf.ts'

function save(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  // Some browsers start reading the blob after click() returns.
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

export function sheetFacts(sheet: Sheet, t: Messages, language: Language): [string, string][] {
  const { cols, rows, cellMm } = sheet.grid
  return [
    [t.facts.grid, t.facts.gridValue(cols, rows)],
    [t.facts.cell, `${cellMm.toLocaleString(language)} mm`],
    [t.facts.pen, `${sheet.penMm.toLocaleString(language)} mm`],
    [t.facts.marks, formatNumber(sheet.markCount, language)],
    [t.facts.time, formatDuration(sheet.estimatedSeconds)],
  ]
}

// The PDF library and its fonts are the heaviest part of the app, so they load on first use.
const loadPdf = () => import('../render/pdf.ts')

export async function downloadPdf(
  sheet: Sheet,
  mode: TemplateMode,
  name: string,
  t: Messages,
  language: Language,
): Promise<void> {
  const { createSheetPdf } = await loadPdf()
  const doc = createSheetPdf(sheet, { mode, texts: { ...t.pdf, facts: sheetFacts(sheet, t, language) } })
  save(doc.output('blob'), `penumbra-${name}.pdf`)
}

export async function downloadTestSheet(paper: PaperId, penMm: number, t: Messages): Promise<void> {
  const { createTestSheetPdf } = await loadPdf()
  save(createTestSheetPdf(paper, penMm, t.testSheet).output('blob'), 'penumbra-test-sheet.pdf')
}

export async function downloadPng(sheet: Sheet, name: string): Promise<void> {
  save(await solutionPng(sheet), `penumbra-${name}.png`)
}
