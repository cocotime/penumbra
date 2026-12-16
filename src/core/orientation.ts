import type { MarkId } from './marks.ts'
import { cellSpan } from './tone.ts'
import type { LightnessMap } from './types.ts'

/**
 * Dominant gradient of each cell as a structure tensor. Averaging products of gradients, instead of the
 * gradients themselves, keeps the two sides of a thin line from cancelling out.
 */
export interface OrientationField {
  /** Σ(gx² − gy²) */
  readonly diff: Float32Array
  /** Σ(2·gx·gy) */
  readonly cross: Float32Array
  /** Σ(gx² + gy²) */
  readonly energy: Float32Array
}

/** Sobel over the image, accumulated per cell. Border pixels are clamped. */
export function orientationField(map: LightnessMap, cols: number, rows: number): OrientationField {
  const { width, height, data } = map
  const diff = new Float32Array(cols * rows)
  const cross = new Float32Array(cols * rows)
  const energy = new Float32Array(cols * rows)
  for (let row = 0; row < rows; row++) {
    const [y0, y1] = cellSpan(row, rows, height)
    for (let col = 0; col < cols; col++) {
      const [x0, x1] = cellSpan(col, cols, width)
      let d = 0
      let c = 0
      let e = 0
      for (let y = y0; y < y1; y++) {
        const up = Math.max(0, y - 1) * width
        const mid = y * width
        const down = Math.min(height - 1, y + 1) * width
        for (let x = x0; x < x1; x++) {
          const l = Math.max(0, x - 1)
          const r = Math.min(width - 1, x + 1)
          const gx =
            data[up + r] + 2 * data[mid + r] + data[down + r] - data[up + l] - 2 * data[mid + l] - data[down + l]
          const gy =
            data[down + l] + 2 * data[down + x] + data[down + r] - data[up + l] - 2 * data[up + x] - data[up + r]
          d += gx * gx - gy * gy
          c += 2 * gx * gy
          e += gx * gx + gy * gy
        }
      }
      const i = row * cols + col
      const area = (x1 - x0) * (y1 - y0)
      diff[i] = d / area
      cross[i] = c / area
      energy[i] = e / area
    }
  }
  return {
    diff: smooth(diff, cols, rows),
    cross: smooth(cross, cols, rows),
    energy: smooth(energy, cols, rows),
  }
}

/** Spreads the direction over the neighbouring cells, so that their strokes agree with each other. */
const smooth = (src: Float32Array, cols: number, rows: number): Float32Array =>
  blur3(blur3(src, cols, rows), cols, rows)

/** 3×3 binomial blur. */
function blur3(src: Float32Array, cols: number, rows: number): Float32Array {
  const pass = (input: Float32Array, step: number, position: (i: number) => number, size: number) =>
    input.map((v, i) => {
      const p = position(i)
      const before = p > 0 ? input[i - step] : v
      const after = p < size - 1 ? input[i + step] : v
      return (before + 2 * v + after) / 4
    })
  const horizontal = pass(src, 1, (i) => i % cols, cols)
  return pass(horizontal, cols, (i) => Math.floor(i / cols), rows)
}

/** Below this mean squared gradient the cell is a plain area with no direction worth following. */
const MIN_ENERGY = 5e-4
/** How much one direction must dominate (0–1) before the stroke follows it. */
const MIN_COHERENCE = 0.3

/** Angle 2θ of the gradient at which each stroke runs along the edge, perpendicular to it. */
const PREFERRED: Partial<Record<MarkId, readonly [diff: number, cross: number]>> = {
  slash: [0, 1],
  backslash: [0, -1],
  vertical: [1, 0],
  horizontal: [-1, 0],
}

/** Picks the stroke that best follows the edge in cell `i`; plain areas get the first candidate. */
export function chooseStroke(field: OrientationField, i: number, candidates: readonly MarkId[]): MarkId {
  const energy = field.energy[i]
  if (candidates.length < 2 || energy < MIN_ENERGY) return candidates[0]
  let best = candidates[0]
  let bestScore = MIN_COHERENCE * energy
  for (const mark of candidates) {
    const [d, c] = PREFERRED[mark] ?? [0, 0]
    const score = field.diff[i] * d + field.cross[i] * c
    if (score > bestScore) {
      best = mark
      bestScore = score
    }
  }
  return best
}
