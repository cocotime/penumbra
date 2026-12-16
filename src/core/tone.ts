import type { LightnessMap } from './types.ts'

export interface ToneOptions {
  /** −1 (darker) to 1 (lighter). */
  brightness: number
  /** −1 (flat) to 1 (hard). */
  contrast: number
  equalize: boolean
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

/** Pixel range [start, end) covered by cell `i` of `n`; never empty, even when upscaling. */
export function cellSpan(i: number, n: number, size: number): [number, number] {
  const start = Math.min(size - 1, Math.floor((i * size) / n))
  return [start, Math.max(start + 1, Math.floor(((i + 1) * size) / n))]
}

/** Mean lightness of the pixels inside each cell, row by row. */
export function cellTones(map: LightnessMap, cols: number, rows: number): Float32Array {
  const out = new Float32Array(cols * rows)
  for (let row = 0; row < rows; row++) {
    const [y0, y1] = cellSpan(row, rows, map.height)
    for (let col = 0; col < cols; col++) {
      const [x0, x1] = cellSpan(col, cols, map.width)
      let sum = 0
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) sum += map.data[y * map.width + x]
      }
      out[row * cols + col] = sum / ((x1 - x0) * (y1 - y0))
    }
  }
  return out
}

const CLIP = 0.01
/** Below this range the picture is a flat tone: stretching it would only amplify noise. */
const MIN_RANGE = 0.02

/** Clips the lightest and darkest 1 % and stretches the rest over the full range. */
export function autoLevels(tones: Float32Array): Float32Array {
  const sorted = Float32Array.from(tones).sort()
  const lo = sorted[Math.floor(CLIP * (sorted.length - 1))]
  const hi = sorted[Math.ceil((1 - CLIP) * (sorted.length - 1))]
  if (hi - lo < MIN_RANGE) return tones
  return tones.map((v) => clamp01((v - lo) / (hi - lo)))
}

const BINS = 256
/** Full equalisation is too harsh on photos with large plain areas, so it is mixed with the original. */
const EQUALIZE_AMOUNT = 0.6

export function equalize(tones: Float32Array): Float32Array {
  const bin = (v: number) => Math.round(clamp01(v) * (BINS - 1))
  const cdf = new Float32Array(BINS)
  for (const v of tones) cdf[bin(v)]++
  for (let i = 1; i < BINS; i++) cdf[i] += cdf[i - 1]
  const first = cdf.find((c) => c > 0) ?? 0
  const range = tones.length - first
  if (range === 0) return tones
  return tones.map((v) => {
    const equalized = (cdf[bin(v)] - first) / range
    return v + (equalized - v) * EQUALIZE_AMOUNT
  })
}

/**
 * Brightness is a gamma curve rather than an offset, so blank paper stays blank and solid black stays
 * solid. Contrast scales around mid-grey.
 */
export function brightnessContrast(
  tones: Float32Array,
  brightness: number,
  contrast: number,
): Float32Array {
  if (brightness === 0 && contrast === 0) return tones
  const gamma = 2 ** (-brightness * 1.5)
  const gain = 2 ** (contrast * 1.5)
  return tones.map((v) => clamp01((clamp01(v) ** gamma - 0.5) * gain + 0.5))
}

export function adjustTones(tones: Float32Array, options: ToneOptions): Float32Array {
  const levelled = autoLevels(tones)
  const equalized = options.equalize ? equalize(levelled) : levelled
  return brightnessContrast(equalized, options.brightness, options.contrast)
}
