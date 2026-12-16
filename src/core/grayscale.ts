import type { LightnessMap, PixelImage } from './types.ts'

const SRGB_TO_LINEAR = Float32Array.from({ length: 256 }, (_, i) => {
  const c = i / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
})

/** CIE L* of a relative luminance, scaled to 0–1. */
export function luminanceToLightness(y: number): number {
  return (y <= 216 / 24389 ? y * (24389 / 27) : 116 * Math.cbrt(y) - 16) / 100
}

// Math.cbrt per pixel is the slowest part of the pipeline; a table is far finer than 8-bit input needs.
const LUT_SIZE = 4096
const LIGHTNESS_LUT = Float32Array.from({ length: LUT_SIZE + 1 }, (_, i) =>
  luminanceToLightness(i / LUT_SIZE),
)

/** sRGB → L*. Transparent pixels are composited over white, the colour of the paper. */
export function toLightness(image: PixelImage): LightnessMap {
  const { width, height, data } = image
  const out = new Float32Array(width * height)
  for (let i = 0, p = 0; i < out.length; i++, p += 4) {
    const a = data[p + 3]
    const over = 255 - a
    const r = SRGB_TO_LINEAR[Math.round((data[p] * a) / 255 + over)]
    const g = SRGB_TO_LINEAR[Math.round((data[p + 1] * a) / 255 + over)]
    const b = SRGB_TO_LINEAR[Math.round((data[p + 2] * a) / 255 + over)]
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * b
    out[i] = LIGHTNESS_LUT[Math.round(y * LUT_SIZE)]
  }
  return { width, height, data: out }
}
