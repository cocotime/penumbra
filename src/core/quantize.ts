function nearest(value: number, coverages: readonly number[]): number {
  let best = 0
  for (let i = 1; i < coverages.length; i++) {
    if (Math.abs(coverages[i] - value) < Math.abs(coverages[best] - value)) best = i
  }
  return best
}

/** Gives each cell the level whose ink coverage is closest to its darkness (1 − lightness). */
export function quantize(tones: Float32Array, coverages: readonly number[]): Uint8Array {
  return Uint8Array.from(tones, (tone) => nearest(1 - tone, coverages))
}

/**
 * A tone this close to a level (as a fraction of the gap to the next one) is drawn as that level without
 * passing on any error. Otherwise an almost black coat would be speckled with stray lighter marks.
 */
const SNAP = 0.25

function isCloseTo(value: number, level: number, coverages: readonly number[]): boolean {
  const difference = value - coverages[level]
  const next = coverages[level + Math.sign(difference)]
  return next === undefined || Math.abs(difference) < SNAP * Math.abs(next - coverages[level])
}

/**
 * Same, but spreading the rounding error over the neighbouring cells (Floyd–Steinberg). Rows alternate
 * direction, which avoids the diagonal streaks of the plain left-to-right version.
 */
export function quantizeDithered(
  tones: Float32Array,
  cols: number,
  coverages: readonly number[],
): Uint8Array {
  const rows = tones.length / cols
  const darkness = tones.map((tone) => 1 - tone)
  const out = new Uint8Array(tones.length)
  for (let row = 0; row < rows; row++) {
    const dir = row % 2 === 0 ? 1 : -1
    for (let n = 0; n < cols; n++) {
      const col = dir === 1 ? n : cols - 1 - n
      const i = row * cols + col
      const own = nearest(1 - tones[i], coverages)
      if (isCloseTo(1 - tones[i], own, coverages)) {
        out[i] = own
        continue
      }
      const level = nearest(darkness[i], coverages)
      out[i] = level
      const error = darkness[i] - coverages[level]
      const spread = (dc: number, dr: number, weight: number) => {
        const c = col + dc * dir
        if (c >= 0 && c < cols && row + dr < rows) darkness[(row + dr) * cols + c] += error * weight
      }
      spread(1, 0, 7 / 16)
      spread(-1, 1, 3 / 16)
      spread(0, 1, 5 / 16)
      spread(1, 1, 1 / 16)
    }
  }
  return out
}
