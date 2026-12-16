import { describe, expect, it } from 'vitest'
import { toLightness } from '../src/core/grayscale.ts'
import { createGrid, MARGIN_MM } from '../src/core/grid.ts'
import { adjustTones, autoLevels, brightnessContrast, cellTones, equalize } from '../src/core/tone.ts'
import { black, checkerboard, horizontalGradient, picture, solid, white } from './helpers.ts'

const neutral = { brightness: 0, contrast: 0, equalize: false }

describe('grayscale', () => {
  it('maps the ends of the range exactly', () => {
    expect(toLightness(white()).data[0]).toBeCloseTo(1, 5)
    expect(toLightness(black()).data[0]).toBeCloseTo(0, 5)
  })

  it('is perceptual: sRGB 119 is the mid grey of L*', () => {
    expect(toLightness(solid(119)).data[0]).toBeCloseTo(0.5, 2)
  })

  it('weighs colours as the eye does', () => {
    const colour = (r: number, g: number, b: number) =>
      toLightness({ width: 1, height: 1, data: new Uint8ClampedArray([r, g, b, 255]) }).data[0]
    expect(colour(255, 0, 0)).toBeCloseTo(0.532, 2)
    expect(colour(0, 255, 0)).toBeCloseTo(0.877, 2)
    expect(colour(0, 0, 255)).toBeCloseTo(0.323, 2)
  })

  it('treats transparency as blank paper', () => {
    const clear = { width: 1, height: 1, data: new Uint8ClampedArray([0, 0, 0, 0]) }
    expect(toLightness(clear).data[0]).toBeCloseTo(1, 5)
  })
})

describe('grid', () => {
  it('gives 63 × 87 cells of 3 mm on A4', () => {
    expect(createGrid({ paper: 'a4', orientation: 'portrait', cellMm: 3 })).toMatchObject({ cols: 63, rows: 87 })
  })

  it.each(['a4', 'a3', 'letter'] as const)('keeps the grid inside the margins on %s', (paper) => {
    for (const orientation of ['portrait', 'landscape'] as const) {
      for (const cellMm of [2.5, 3, 3.5, 4, 5, 6]) {
        const g = createGrid({ paper, orientation, cellMm })
        expect(g.x).toBeGreaterThanOrEqual(10 - 1e-6)
        expect(g.y).toBeGreaterThanOrEqual(MARGIN_MM.top - 1e-6)
        expect(g.y + g.rows * cellMm).toBeLessThanOrEqual(g.pageHeight - MARGIN_MM.bottom + 1e-6)
        expect(g.cols * g.rows).toBeLessThanOrEqual(20_000)
      }
    }
  })

  it('rejects impossible cells', () => {
    expect(() => createGrid({ paper: 'a4', orientation: 'portrait', cellMm: 0 })).toThrow(RangeError)
  })
})

describe('cell tones', () => {
  it('averages the area of each cell', () => {
    const tones = cellTones(toLightness(checkerboard(64, 8)), 4, 4)
    for (const t of tones) expect(t).toBeCloseTo(0.5, 5)
    expect([...cellTones(toLightness(checkerboard(64, 8)), 8, 8).slice(0, 3)].map(Math.round)).toEqual([1, 0, 1])
  })

  it('survives pictures smaller than the grid', () => {
    const tones = cellTones(toLightness(picture(2, 2, (x) => x * 255)), 7, 5)
    expect(tones.every(Number.isFinite)).toBe(true)
    expect(tones[0]).toBeCloseTo(0, 5)
    expect(tones[6]).toBeCloseTo(1, 5)
  })
})

describe('tone adjustment', () => {
  it('leaves flat pictures alone', () => {
    for (const value of [0, 0.5, 1]) {
      const flat = new Float32Array(100).fill(value)
      for (const eq of [false, true]) {
        expect([...adjustTones(flat, { ...neutral, equalize: eq })]).toEqual([...flat])
      }
    }
  })

  it('stretches a dull picture over the whole range, ignoring outliers', () => {
    const dull = Float32Array.from({ length: 1000 }, (_, i) => 0.4 + (0.2 * i) / 999)
    dull[0] = 0
    dull[999] = 1
    const out = autoLevels(dull)
    expect(out[5]).toBeLessThan(0.01)
    expect(out[994]).toBeGreaterThan(0.99)
  })

  it('never reverses the order of tones', () => {
    const ramp = cellTones(toLightness(horizontalGradient()), 32, 1)
    for (const brightness of [-1, 0, 1]) {
      for (const contrast of [-1, 0, 1]) {
        for (const eq of [false, true]) {
          const out = adjustTones(ramp, { brightness, contrast, equalize: eq })
          for (let i = 1; i < out.length; i++) expect(out[i]).toBeLessThanOrEqual(out[i - 1] + 1e-6)
        }
      }
    }
  })

  it('brightness lightens but keeps black and white', () => {
    const out = brightnessContrast(new Float32Array([0, 0.5, 1]), 0.5, 0)
    expect(out[0]).toBe(0)
    expect(out[1]).toBeGreaterThan(0.6)
    expect(out[2]).toBe(1)
  })

  it('contrast pushes tones away from mid grey', () => {
    const out = brightnessContrast(new Float32Array([0.4, 0.5, 0.6]), 0, 0.5)
    expect(out[0]).toBeLessThan(0.35)
    expect(out[1]).toBeCloseTo(0.5)
    expect(out[2]).toBeGreaterThan(0.65)
  })

  it('equalising spreads crowded tones', () => {
    const crowded = Float32Array.from({ length: 100 }, (_, i) => (i < 90 ? 0.5 + i / 900 : 1))
    const out = equalize(crowded)
    expect(out[89] - out[0]).toBeGreaterThan(2 * (crowded[89] - crowded[0]))
  })
})
