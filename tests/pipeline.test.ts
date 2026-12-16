import { describe, expect, it } from 'vitest'
import type { MarkId } from '../src/core/marks.ts'
import { createSheet, type Sheet } from '../src/core/pipeline.ts'
import {
  backslashEdge,
  black,
  checkerboard,
  horizontalGradient,
  options,
  picture,
  slashEdge,
  solid,
  white,
} from './helpers.ts'

const marksIn = (sheet: Sheet) => new Set<MarkId>([...sheet.cells].map((n) => sheet.legend[n]))
const countOf = (sheet: Sheet, mark: MarkId) => sheet.counts[sheet.legend.indexOf(mark)]

describe('createSheet', () => {
  it('leaves white blank and fills black', () => {
    expect(marksIn(createSheet(white(), options()))).toEqual(new Set(['blank']))
    expect(marksIn(createSheet(black(), options()))).toEqual(new Set(['fill']))
  })

  it('never gets lighter along a gradient that darkens, and uses every level', () => {
    const sheet = createSheet(horizontalGradient(), options())
    const firstRow = [...sheet.cells.slice(0, sheet.grid.cols)]
    for (let i = 1; i < firstRow.length; i++) expect(firstRow[i]).toBeGreaterThanOrEqual(firstRow[i - 1])
    for (const mark of ['blank', 'dot', 'cross', 'star', 'fill'] as const) expect(countOf(sheet, mark)).toBeGreaterThan(0)
  })

  it('counts marks and time', () => {
    const sheet = createSheet(black(), options())
    expect(sheet.markCount).toBe(63 * 87)
    expect(sheet.estimatedSeconds).toBe(63 * 87 * 2)
    const mixed = createSheet(checkerboard(), options())
    expect(mixed.counts.reduce((a, b) => a + b)).toBe(63 * 87)
    expect(mixed.markCount).toBe(63 * 87 - mixed.counts[0])
  })

  it('numbers each direction of a stroke separately', () => {
    expect(createSheet(white(), options()).legend).toEqual(['blank', 'dot', 'slash', 'backslash', 'cross', 'star', 'fill'])
    expect(createSheet(white(), options({ straightStrokes: true })).legend).toHaveLength(9)
  })
})

describe('stroke orientation', () => {
   // Pictures with the same proportions as the grid, so cells stay square.
  const square = (image: Parameters<typeof createSheet>[0], straightStrokes = false) =>
    createSheet(image, options({ straightStrokes, brightness: 0.7 }))
  const tall = (draw: (x: number, y: number) => number) => picture(63 * 6, 87 * 6, draw)
  const soft = (distance: number) => 150 + 70 * Math.tanh(distance / 12)

  it('follows a / edge', () => {
    const sheet = square(tall((x, y) => soft(x + y - 400)))
    expect(countOf(sheet, 'slash')).toBeGreaterThan(20)
    expect(countOf(sheet, 'backslash')).toBe(0)
  })

  it('follows a \\ edge', () => {
    const sheet = square(tall((x, y) => soft(x - y + 60)))
    const { cols } = sheet.grid
    const alongEdge = [...sheet.cells].filter((n, i) => {
      const x = (i % cols) * 6
      const y = Math.floor(i / cols) * 6
      return Math.abs(x - y + 60) < 14 && sheet.legend[n].includes('slash')
    })
    expect(alongEdge.length).toBeGreaterThan(20)
    expect(new Set(alongEdge.map((n) => sheet.legend[n]))).toEqual(new Set(['backslash']))
  })

  it('uses | and — on straight edges only when asked', () => {
    const vertical = tall((x) => soft(x - 190))
    const horizontal = tall((_, y) => soft(y - 270))
    expect(countOf(square(vertical, true), 'vertical')).toBeGreaterThan(50)
    expect(countOf(square(vertical, true), 'horizontal')).toBe(0)
    expect(countOf(square(horizontal, true), 'horizontal')).toBeGreaterThan(50)
    expect(marksIn(square(vertical)).has('vertical')).toBe(false)
  })

  it('ignores the grain of the photo', () => {
    // Deterministic noise of about ±5 % around a light grey.
    const noise = (x: number, y: number) => (Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1) * 24
    const sheet = createSheet(tall((x, y) => (x < 6 ? 0 : y < 6 ? 255 : 185 + noise(x, y))), options())
    expect(countOf(sheet, 'slash')).toBeGreaterThan(1000)
    expect(countOf(sheet, 'backslash')).toBeLessThan(0.02 * countOf(sheet, 'slash'))
  })

  it('keeps plain areas uniform instead of random', () => {
    expect(marksIn(createSheet(solid(190), options())).size).toBe(1)
    expect(marksIn(createSheet(slashEdge(), options())).has('backslash')).toBe(false)
    expect(marksIn(createSheet(backslashEdge(), options())).size).toBeGreaterThan(1)
  })
})
