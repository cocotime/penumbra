import { describe, expect, it } from 'vitest'
import { createSheet } from '../src/core/pipeline.ts'
import { es } from '../src/i18n/es.ts'
import { en } from '../src/i18n/en.ts'
import { createSheetPdf, createTestSheetPdf } from '../src/render/pdf.ts'
import { black, horizontalGradient, options, white } from './helpers.ts'

const texts = { ...es.pdf, facts: [['Celda', '3 mm']] as const }
const render = (sheet: ReturnType<typeof createSheet>, mode: 'numbers' | 'ghost') =>
  createSheetPdf(sheet, { mode, texts, compress: false })
const pages = (doc: ReturnType<typeof createSheetPdf>) =>
  (doc.internal as unknown as { pages: string[][] }).pages.slice(1).map((page) => page.join('\n'))
const count = (text: string, pattern: RegExp) => text.match(pattern)?.length ?? 0

describe('sheet PDF', () => {
  it('has two pages of the exact paper size', () => {
    const doc = render(createSheet(horizontalGradient(), options({ orientation: 'landscape' })), 'numbers')
    expect(doc.getNumberOfPages()).toBe(2)
    for (const page of [1, 2]) {
      doc.setPage(page)
      expect(doc.internal.pageSize.getWidth()).toBeCloseTo(297, 2)
      expect(doc.internal.pageSize.getHeight()).toBeCloseTo(210, 2)
    }
  })

  it('writes one number per marked cell and none in blank ones', () => {
    const numbers = (image: Parameters<typeof createSheet>[0]) =>
      count(pages(render(createSheet(image, options()), 'numbers'))[0], /\bBT\b/g)
    // The difference leaves out the coordinates, which both have.
    expect(numbers(black()) - numbers(white())).toBe(63 * 87)
  })

  it('draws the ghost marks instead of numbers', () => {
    const [template] = pages(render(createSheet(black(), options()), 'ghost'))
    // Plus the solid square of the legend.
    expect(count(template, / re\b/g)).toBe(63 * 87 + 1)
  })

  it('outlines the cells with dotted lines, lighter than the guide dots', () => {
    const sheet = createSheet(white(), options())
    const [template] = pages(render(sheet, 'numbers'))
    const dotted = template.split(/\[[\d. ]+\] 0\.? d/).slice(1).map((part) => part.split(/\[\] 0\.? d/)[0])
    // One group for the grid and one for each cell of the legend.
    expect(dotted).toHaveLength(1 + sheet.legend.length)
    expect(Math.max(...dotted.map((part) => count(part, / l\b/g)))).toBe(63 + 1 + 87 + 1)
  })

  it.each(['numbers', 'ghost'] as const)('explains every mark on the template page itself (%s)', (mode) => {
    // On a blank sheet, whatever is drawn besides dots and texts is the legend.
    for (const straightStrokes of [false, true]) {
      const sheet = createSheet(white(), options({ straightStrokes }))
      const [template] = pages(render(sheet, mode))
      expect(count(template, / re\b/g)).toBe(1)
      const coordinates = 2 * Math.floor(63 / 10) + 2 * Math.floor(87 / 10)
      const scaleNote = 1
      const numbers = sheet.legend.length - 1
      // With eight marks the names do not fit; only the one of the empty cell stays.
      const names = straightStrokes ? 1 : sheet.legend.length
      expect(count(template, /\bBT\b/g)).toBe(coordinates + scaleNote + numbers + names)
    }
  })

  it('draws the whole solution as vectors', () => {
    const [, solution] = pages(render(createSheet(black(), options()), 'numbers'))
    expect(count(solution, / re\b/g)).toBeGreaterThanOrEqual(63 * 87)
    expect(solution).not.toMatch(/\bDo\b/)
  })
})

describe('test sheet', () => {
  it.each(['a4', 'a3', 'letter'] as const)('fits on one %s page', (paper) => {
    expect(createTestSheetPdf(paper, 0.5, en.testSheet).getNumberOfPages()).toBe(1)
  })
})
