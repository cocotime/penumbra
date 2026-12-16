import { describe, expect, it } from 'vitest'
import { levelCoverages, markCoverage, markLevels } from '../src/core/marks.ts'
import { quantize, quantizeDithered } from '../src/core/quantize.ts'

const pen = { penMm: 0.5, cellMm: 3 }
const levels = markLevels({ straightStrokes: false })

describe('coverage', () => {
  it('matches the geometry of simple marks', () => {
    expect(markCoverage('blank', pen)).toBe(0)
    expect(markCoverage('fill', pen)).toBe(1)
    expect(markCoverage('vertical', pen)).toBeCloseTo(0.5 / 3, 1)
    // A diagonal is √2 cells long; corners continue into the next cell.
    expect(markCoverage('slash', pen)).toBeCloseTo((Math.SQRT2 * 0.5) / 3, 1)
    expect(markCoverage('dot', pen)).toBeCloseTo(Math.PI * (0.35 / 3) ** 2, 2)
  })

  it('is symmetric for mirrored strokes', () => {
    expect(markCoverage('slash', pen)).toBeCloseTo(markCoverage('backslash', pen), 6)
    expect(markCoverage('vertical', pen)).toBeCloseTo(markCoverage('horizontal', pen), 6)
  })

  it('grows with every level for any pen and cell on offer', () => {
    for (const penMm of [0.3, 0.5, 0.8]) {
      for (const cellMm of [2.5, 3, 4, 5, 6]) {
        const c = levelCoverages(levels, { penMm, cellMm })
        for (let i = 1; i < c.length; i++) expect(c[i]).toBeGreaterThan(c[i - 1])
      }
    }
  })

  it('grows with the pen and shrinks with the cell', () => {
    expect(markCoverage('cross', { penMm: 0.8, cellMm: 3 })).toBeGreaterThan(markCoverage('cross', pen))
    expect(markCoverage('cross', { penMm: 0.5, cellMm: 5 })).toBeLessThan(markCoverage('cross', pen))
  })
})

describe('quantize', () => {
  const coverages = levelCoverages(levels, pen)

  it('is calibrated: a tone equal to a coverage gets that very mark', () => {
    expect([...quantize(Float32Array.from(coverages, (c) => 1 - c), coverages)]).toEqual([0, 1, 2, 3, 4, 5])
  })

  it('dithering reproduces the average tone that plain rounding misses', () => {
    const tone = new Float32Array(40 * 40).fill(1 - 0.3)
    const mean = (cells: Uint8Array) => cells.reduce((sum, l) => sum + coverages[l], 0) / cells.length
    expect(Math.abs(mean(quantizeDithered(tone, 40, coverages)) - 0.3)).toBeLessThan(0.01)
    expect(Math.abs(mean(quantize(tone, coverages)) - 0.3)).toBeGreaterThan(0.03)
  })

  it('dithering does not speckle areas that are almost solid or almost blank', () => {
    const almost = (darkness: number) => new Float32Array(30 * 30).fill(1 - darkness)
    expect(new Set(quantizeDithered(almost(0.93), 30, coverages))).toEqual(new Set([5]))
    expect(new Set(quantizeDithered(almost(0.005), 30, coverages))).toEqual(new Set([0]))
  })

  it('dithering leaves pure black and white untouched', () => {
    expect(new Set(quantizeDithered(new Float32Array(100).fill(1), 10, coverages))).toEqual(new Set([0]))
    expect(new Set(quantizeDithered(new Float32Array(100).fill(0), 10, coverages))).toEqual(new Set([5]))
  })
})
