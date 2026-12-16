import { jsPDF } from 'jspdf'
import boldFont from '@expo-google-fonts/atkinson-hyperlegible-next/700Bold/AtkinsonHyperlegibleNext_700Bold.ttf?inline'
import regularFont from '@expo-google-fonts/atkinson-hyperlegible-next/400Regular/AtkinsonHyperlegibleNext_400Regular.ttf?inline'
import { createGrid, MARGIN_MM, pageSize, type Orientation, type PaperId } from '../core/grid.ts'
import { markLevels, type MarkId } from '../core/marks.ts'
import type { Sheet } from '../core/pipeline.ts'
import { paintMark, type Brush } from './geometry.ts'

export type TemplateMode = 'numbers' | 'ghost'

/** Every text printed on the sheet, already translated. */
export interface SheetTexts {
  solutionTitle: string
  /** Next to the scale bar. */
  scaleNote: string
  markNames: Record<MarkId, string>
  /** Label and value pairs describing the sheet. */
  facts: readonly (readonly [label: string, value: string])[]
}

export interface TestSheetTexts {
  title: string
  instructions: string
  markNames: Record<MarkId, string>
  scaleNote: string
  /** e.g. "3 mm cells" */
  cellLabel: (cellMm: number) => string
  /** e.g. "140 marks in ______ min" */
  timeLabel: (marks: number) => string
}

const FONT = 'Atkinson'
const MM_PER_PT = 25.4 / 72
/** Height of the digits in the typeface, in ems. Used to centre them in the cell. */
const DIGIT_HEIGHT = 0.668

/** Approximate distance between the fine dots that outline the cells. */
const OUTLINE_PITCH_MM = 0.6

/** Greys (0–255). The template has to disappear under the ink but still be readable. */
const GREY = { text: 90, guideStrong: 110, guide: 150, outline: 155, number: 140, ghost: 205, ink: 20 } as const

function createDoc(width: number, height: number, compress: boolean): jsPDF {
  const doc = new jsPDF({
    unit: 'mm',
    format: [width, height],
    orientation: width > height ? 'landscape' : 'portrait',
    compress,
    putOnlyUsedFonts: true,
  })
  for (const [style, dataUrl] of [['normal', regularFont], ['bold', boldFont]] as const) {
    const file = `${FONT}-${style}.ttf`
    doc.addFileToVFS(file, dataUrl.slice(dataUrl.indexOf(',') + 1))
    doc.addFont(file, FONT, style)
  }
  doc.setProperties({ creator: 'Penumbra' })
  // Viewers that honour it will preselect "actual size" instead of "fit to page".
  doc.viewerPreferences({ PrintScaling: 'None' })
  doc.setLineCap('round')
  return doc
}

function brushFor(doc: jsPDF, grey: number): Brush {
  doc.setDrawColor(grey)
  doc.setFillColor(grey, grey, grey)
  let current = -1
  return {
    line(x1, y1, x2, y2, widthMm) {
      if (widthMm !== current) doc.setLineWidth((current = widthMm))
      doc.line(x1, y1, x2, y2)
    },
    square: (x, y, size) => void doc.rect(x, y, size, size, 'F'),
  }
}

function text(
  doc: jsPDF,
  value: string,
  x: number,
  y: number,
  { pt, grey = GREY.text, bold = false, align = 'left' }: { pt: number; grey?: number; bold?: boolean; align?: 'left' | 'center' | 'right' },
): void {
  doc.setFont(FONT, bold ? 'bold' : 'normal')
  doc.setFontSize(pt)
  doc.setTextColor(grey)
  doc.text(value, x, y, { align })
}

/** Fine dots along every side of the cells, so that the grid reads as squares without competing with the ink. */
function drawCellOutlines(doc: jsPDF, x: number, y: number, cols: number, rows: number, cellMm: number): void {
  // A whole number of dots per side, so that they fall evenly between the guide dots.
  const pitch = cellMm / Math.round(cellMm / OUTLINE_PITCH_MM)
  const dash = 0.001
  doc.setDrawColor(GREY.outline)
  doc.setLineWidth(0.15)
  doc.setLineDashPattern([dash, pitch - dash], 0)
  for (let col = 0; col <= cols; col++) doc.line(x + col * cellMm, y, x + col * cellMm, y + rows * cellMm)
  for (let row = 0; row <= rows; row++) doc.line(x, y + row * cellMm, x + cols * cellMm, y + row * cellMm)
  doc.setLineDashPattern([], 0)
}

/** The blank sheet to draw on: guide dots and the instruction of every cell. */
function drawTemplate(doc: jsPDF, sheet: Sheet, mode: TemplateMode, x: number, y: number): void {
  const { cols, rows, cellMm } = sheet.grid

  if (mode === 'ghost') {
    const brush = brushFor(doc, GREY.ghost)
    const pen = { penMm: sheet.penMm, cellMm }
    sheet.cells.forEach((n, i) => {
      const mark = sheet.legend[n]
      // Thinner than the pen, so that a slightly shaky line still hides it. Dots keep their size.
      const width = mark === 'dot' ? undefined : sheet.penMm * 0.6
      paintMark(brush, mark, x + (i % cols) * cellMm, y + Math.floor(i / cols) * cellMm, pen, width)
    })
  } else {
    const sizeMm = cellMm * 0.6
    const baseline = (cellMm + sizeMm * DIGIT_HEIGHT) / 2
    doc.setFont(FONT, 'normal')
    doc.setFontSize(sizeMm / MM_PER_PT)
    doc.setTextColor(GREY.number)
    const digits = sheet.legend.map((_, n) => ({ label: String(n), dx: (cellMm - doc.getTextWidth(String(n))) / 2 }))
    sheet.cells.forEach((n, i) => {
      if (n === 0) return
      const { label, dx } = digits[n]
      doc.text(label, x + (i % cols) * cellMm + dx, y + Math.floor(i / cols) * cellMm + baseline)
    })
  }

  drawCellOutlines(doc, x, y, cols, rows, cellMm)

  // Every tenth line of dots is darker, matching the coordinates in the margin.
  for (const strong of [false, true]) {
    const brush = brushFor(doc, strong ? GREY.guideStrong : GREY.guide)
    const diameter = strong ? 0.45 : 0.3
    for (let row = 0; row <= rows; row++) {
      for (let col = 0; col <= cols; col++) {
        if ((row % 10 === 0 || col % 10 === 0) !== strong) continue
        const px = x + col * cellMm
        const py = y + row * cellMm
        brush.line(px, py, px + 0.001, py, diameter)
      }
    }
  }
}

/** Column and row numbers every ten cells, on the four sides. */
function drawCoordinates(doc: jsPDF, { grid }: Sheet): void {
  const { cols, rows, cellMm, x, y } = grid
  const style = { pt: 6.5, align: 'center' } as const
  const half = (6.5 * MM_PER_PT * DIGIT_HEIGHT) / 2
  for (let col = 10; col <= cols; col += 10) {
    const cx = x + (col - 0.5) * cellMm
    text(doc, String(col), cx, y - 1.8, style)
    text(doc, String(col), cx, y + rows * cellMm + 1.8 + 2 * half, style)
  }
  for (let row = 10; row <= rows; row += 10) {
    const cy = y + (row - 0.5) * cellMm + half
    text(doc, String(row), x - 1.8, cy, { ...style, align: 'right' })
    text(doc, String(row), x + cols * cellMm + 1.8, cy, { ...style, align: 'left' })
  }
}

const LEGEND_TOP = 6
const LEGEND_BOX = 7

/**
 * What to draw for each number, in a strip above the grid: it has to be in sight while drawing, not on
 * another page. Each mark sits between its four guide dots, exactly as in the cells.
 */
function drawLegend(
  doc: jsPDF,
  { legend, penMm, grid: { cellMm } }: Pick<Sheet, 'legend' | 'penMm' | 'grid'>,
  names: Record<MarkId, string>,
  x: number,
  y: number,
  width: number,
): void {
  const numberPt = 14
  const namePt = 7.5
  const numberWidth = 5
  const nameGap = 1.6
  doc.setFont(FONT, 'normal')
  doc.setFontSize(namePt)
  const layOut = (named: (mark: MarkId) => boolean) => {
    const items = legend.map((mark, n) => {
      // Blank cells carry no number, so their entry has none either.
      const boxX = n > 0 ? numberWidth : 0
      const name = named(mark) ? names[mark] : ''
      return { mark, n, boxX, name, width: boxX + LEGEND_BOX + (name ? nameGap + doc.getTextWidth(name) : 0) }
    })
    const gap = (width - items.reduce((sum, item) => sum + item.width, 0)) / (items.length - 1)
    return { items, gap }
  }
  // Without clear gaps, a number could be read as belonging to the mark before it. The drawings matter
  // more than their names, so those go first; only the empty cell would be meaningless without one.
  const full = layOut(() => true)
  const { items, gap } = full.gap >= 4 ? full : layOut((mark) => mark === 'blank')
  const pen = { cellMm: LEGEND_BOX, penMm: (penMm * LEGEND_BOX) / cellMm }
  const baseline = (pt: number) => y + (LEGEND_BOX + pt * MM_PER_PT * DIGIT_HEIGHT) / 2

  let left = x
  for (const { mark, n, boxX, name, width: itemWidth } of items) {
    const boxLeft = left + boxX
    if (n > 0) text(doc, String(n), left, baseline(numberPt), { pt: numberPt, bold: true, grey: GREY.ink })
    drawCellOutlines(doc, boxLeft, y, 1, 1, LEGEND_BOX)
    const guide = brushFor(doc, GREY.guideStrong)
    for (const dx of [0, LEGEND_BOX]) {
      for (const dy of [0, LEGEND_BOX]) guide.line(boxLeft + dx, y + dy, boxLeft + dx + 0.001, y + dy, 0.5)
    }
    paintMark(brushFor(doc, GREY.ink), mark, boxLeft, y, pen, mark === 'dot' ? undefined : Math.min(pen.penMm, 0.9))
    if (name) text(doc, name, boxLeft + LEGEND_BOX + nameGap, baseline(namePt), { pt: namePt })
    left += itemWidth + gap
  }
}

/** 5 cm bar: if it does not measure 5 cm, the printer scaled the page. */
function drawScaleBar(doc: jsPDF, x: number, pageHeight: number, note: string): void {
  const y = pageHeight - 7
  doc.setDrawColor(GREY.text)
  doc.setLineWidth(0.25)
  doc.line(x, y, x + 50, y)
  for (let cm = 0; cm <= 5; cm++) {
    const tick = cm % 5 === 0 ? 1.5 : 0.8
    doc.line(x + cm * 10, y - tick, x + cm * 10, y + tick)
  }
  text(doc, note, x + 53, y + 0.8, { pt: 7 })
}

function drawSolutionPage(doc: jsPDF, sheet: Sheet, texts: SheetTexts): void {
  const { cols, rows, cellMm, pageWidth, pageHeight } = sheet.grid
  const left = MARGIN_MM.side
  const width = pageWidth - 2 * left

  text(doc, texts.solutionTitle, left, 17, { pt: 15, bold: true, grey: GREY.ink })

  const factWidth = width / texts.facts.length
  texts.facts.forEach(([label, value], i) => {
    text(doc, label, left + i * factWidth, 25, { pt: 7.5 })
    text(doc, value, left + i * factWidth, 30, { pt: 10, bold: true, grey: GREY.ink })
  })

  const box = 10
  const slot = width / sheet.legend.length
  const boxY = 37
  sheet.legend.forEach((mark, n) => {
    const x = left + n * slot
    doc.setDrawColor(GREY.guide)
    doc.setLineWidth(0.15)
    doc.rect(x, boxY, box, box)
    paintMark(brushFor(doc, GREY.ink), mark, x, boxY, { cellMm: box, penMm: (sheet.penMm * box) / cellMm })
    if (n > 0) text(doc, String(n), x + box + 3, boxY + 5, { pt: 13, bold: true, grey: GREY.ink })
    text(doc, `×${sheet.counts[n]}`, x + box + 3, boxY + 9.5, { pt: 6.5 })
    text(doc, texts.markNames[mark], x, boxY + box + 4, { pt: 7 })
  })

  const top = boxY + box + 10
  const scale = Math.min(width / (cols * cellMm), (pageHeight - top - 10) / (rows * cellMm))
  const pen = { penMm: sheet.penMm * scale, cellMm: cellMm * scale }
  const x = (pageWidth - cols * pen.cellMm) / 2
  const brush = brushFor(doc, GREY.ink)
  sheet.cells.forEach((n, i) =>
    paintMark(brush, sheet.legend[n], x + (i % cols) * pen.cellMm, top + Math.floor(i / cols) * pen.cellMm, pen),
  )
}

export interface PdfOptions {
  mode: TemplateMode
  texts: SheetTexts
  /** Off only in tests, to be able to read the content. */
  compress?: boolean
}

/** Page 1: the legend and the template. Page 2: the solution, with the count of each mark. Everything is vector. */
export function createSheetPdf(sheet: Sheet, { mode, texts, compress = true }: PdfOptions): jsPDF {
  const { grid } = sheet
  const doc = createDoc(grid.pageWidth, grid.pageHeight, compress)
  drawLegend(doc, sheet, texts.markNames, grid.x, LEGEND_TOP, grid.cols * grid.cellMm)
  drawTemplate(doc, sheet, mode, grid.x, grid.y)
  drawCoordinates(doc, sheet)
  drawScaleBar(doc, grid.x, grid.pageHeight, texts.scaleNote)
  doc.addPage([grid.pageWidth, grid.pageHeight], grid.pageWidth > grid.pageHeight ? 'landscape' : 'portrait')
  drawSolutionPage(doc, sheet, texts)
  return doc
}

export const TEST_CELLS_MM = [2.5, 3, 4, 5] as const

/**
 * One page with small grids in several cell sizes, to try real pens before choosing: each size comes
 * as ghost marks and as numbers, running from light to dark.
 */
export function createTestSheetPdf(paper: PaperId, penMm: number, texts: TestSheetTexts): jsPDF {
  const orientation: Orientation = 'portrait'
  const page = pageSize(paper, orientation)
  const doc = createDoc(page.width, page.height, true)
  const left = MARGIN_MM.side
  const gap = 10
  const blockW = (page.width - 2 * left - gap) / 2
  const top = 45
  const pitch = (page.height - top - 12) / TEST_CELLS_MM.length
  const legend = markLevels({ straightStrokes: false }).flatMap((level) => level.marks)

  text(doc, texts.title, left, 17, { pt: 15, bold: true, grey: GREY.ink })
  doc.setFont(FONT, 'normal')
  doc.setFontSize(9)
  text(doc, doc.splitTextToSize(texts.instructions, page.width - 2 * left).join('\n'), left, 23, { pt: 9 })

  const grid = createGrid({ paper, orientation, cellMm: 3 })
  drawLegend(doc, { legend, penMm, grid }, texts.markNames, left, 33, page.width - 2 * left)

  TEST_CELLS_MM.forEach((cellMm, i) => {
    const y = top + i * pitch
    const cols = Math.floor(blockW / cellMm)
    const rows = Math.floor((pitch - 12) / cellMm)
    const cells = Uint8Array.from({ length: cols * rows }, (_, c) => Math.floor(((c % cols) * legend.length) / cols))
    const counts = legend.map((_, n) => cells.filter((c) => c === n).length)
    const markCount = cells.length - counts[0]
    const grid = { ...createGrid({ paper, orientation, cellMm }), cols, rows }
    const sheet: Sheet = { grid, penMm, legend, cells, counts, markCount, estimatedSeconds: 0 }
    text(doc, texts.cellLabel(cellMm), left, y + 3, { pt: 10, bold: true, grey: GREY.ink })
    ;(['ghost', 'numbers'] as const).forEach((mode, column) => {
      const x = left + column * (blockW + gap)
      text(doc, texts.timeLabel(markCount), x + cols * cellMm, y + 3, { pt: 8, align: 'right' })
      drawTemplate(doc, sheet, mode, x, y + 5.5)
    })
  })
  drawScaleBar(doc, left, page.height, texts.scaleNote)
  return doc
}
