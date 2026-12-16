import type { SheetOptions } from '../src/core/pipeline.ts'
import type { PixelImage } from '../src/core/types.ts'

/** Synthetic greyscale picture; `shade` returns 0 (black) to 255 (white). */
export function picture(width: number, height: number, shade: (x: number, y: number) => number): PixelImage {
  const data = new Uint8ClampedArray(width * height * 4)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) data.set([shade(x, y), shade(x, y), shade(x, y), 255].map(Math.round), (y * width + x) * 4)
  }
  return { width, height, data }
}

export const solid = (value: number, size = 64) => picture(size, size, () => value)
export const white = () => solid(255)
export const black = () => solid(0)
/** White on the left, black on the right. */
export const horizontalGradient = (width = 256, height = 64) =>
  picture(width, height, (x) => 255 - (255 * x) / (width - 1))
/** Soft edge running like `/`: light above, dark below. */
export const slashEdge = (size = 64) =>
  picture(size, size, (x, y) => (x + y < size ? 220 : 90))
/** Soft edge running like `\`. */
export const backslashEdge = (size = 64) => picture(size, size, (x, y) => (x > y ? 220 : 90))
export const checkerboard = (size = 64, square = 8) =>
  picture(size, size, (x, y) => ((Math.floor(x / square) + Math.floor(y / square)) % 2 ? 0 : 255))

export const options = (overrides: Partial<SheetOptions> = {}): SheetOptions => ({
  paper: 'a4',
  orientation: 'portrait',
  cellMm: 3,
  penMm: 0.5,
  brightness: 0,
  contrast: 0,
  equalize: false,
  dither: false,
  straightStrokes: false,
  ...overrides,
})
