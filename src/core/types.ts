/** Raw RGBA pixels. Structurally compatible with the DOM's `ImageData`, without depending on it. */
export interface PixelImage {
  readonly width: number
  readonly height: number
  readonly data: Uint8ClampedArray | Uint8Array
}

/** Perceptual lightness (L*) per pixel, 0 = black, 1 = white. */
export interface LightnessMap {
  readonly width: number
  readonly height: number
  readonly data: Float32Array
}
