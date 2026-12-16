import type { Rect } from '../core/crop.ts'

export type PhotoErrorCode = 'heic' | 'type' | 'decode'

export class PhotoError extends Error {
  readonly code: PhotoErrorCode
  constructor(code: PhotoErrorCode) {
    super(`Cannot open photo: ${code}`)
    this.code = code
  }
}

export interface Photo {
  /** Upright, reduced copy of the original. */
  readonly canvas: HTMLCanvasElement
  /** blob: URL of the same pixels, for <img>. Release with `disposePhoto`. */
  readonly url: string
  /** File name without extension. */
  readonly name: string
}

export const ACCEPTED_TYPES = 'image/jpeg,image/png,image/webp'

/** Phones take 48 MP photos; the finest grid needs a small fraction of that. */
const MAX_SIDE = 2000

export async function loadPhoto(file: File): Promise<Photo> {
  // Safari can open HEIC, and some Android apps hand over files without a type, so in those cases the
  // browser has the last word.
  const isHeic = /hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name)
  const isUntyped = file.type === ''
  if (!isHeic && !isUntyped && !ACCEPTED_TYPES.split(',').includes(file.type)) throw new PhotoError('type')
  const url = URL.createObjectURL(file)
  try {
    return await loadPhotoUrl(url, file.name)
  } catch (error) {
    if (isHeic) throw new PhotoError('heic')
    if (isUntyped) throw new PhotoError('type')
    throw error
  } finally {
    URL.revokeObjectURL(url)
  }
}

/**
 * Decoding through <img> applies the EXIF orientation and lets the browser decode large JPEGs at
 * reduced size. It also works under a CSP that forbids fetch().
 */
export async function loadPhotoUrl(url: string, fileName: string): Promise<Photo> {
  const img = new Image()
  img.src = url
  try {
    await img.decode()
  } catch {
    throw new PhotoError('decode')
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight))
  const canvas = createCanvas(img.naturalWidth * scale, img.naturalHeight * scale)
  drawSmooth(canvas, img)
  return toPhoto(canvas, fileName.replace(/\.[^.]+$/, ''))
}

export async function rotatePhoto({ canvas, name }: Photo): Promise<Photo> {
  const rotated = createCanvas(canvas.height, canvas.width)
  const ctx = rotated.getContext('2d')!
  ctx.translate(rotated.width, 0)
  ctx.rotate(Math.PI / 2)
  ctx.drawImage(canvas, 0, 0)
  return toPhoto(rotated, name)
}

export function disposePhoto(photo: Photo): void {
  URL.revokeObjectURL(photo.url)
}

/** More than enough samples per cell, and quick to analyse while dragging a slider. */
const MAX_ANALYSIS_SIDE = 1400

/** The cropped area as a new canvas, at the resolution used by the algorithm. */
export function cropPhoto(photo: Photo, rect: Rect): HTMLCanvasElement {
  const scale = Math.min(1, MAX_ANALYSIS_SIDE / Math.max(rect.width, rect.height))
  const canvas = createCanvas(rect.width * scale, rect.height * scale)
  drawSmooth(canvas, photo.canvas, rect)
  return canvas
}

export const readPixels = (canvas: HTMLCanvasElement): ImageData =>
  canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height)

function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width))
  canvas.height = Math.max(1, Math.round(height))
  return canvas
}

function drawSmooth(canvas: HTMLCanvasElement, source: HTMLImageElement | HTMLCanvasElement, rect?: Rect): void {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.imageSmoothingQuality = 'high'
  // Transparent areas are paper, not black.
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  if (rect) {
    ctx.drawImage(source, rect.x, rect.y, rect.width, rect.height, 0, 0, canvas.width, canvas.height)
  } else {
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height)
  }
}

function toPhoto(canvas: HTMLCanvasElement, name: string): Promise<Photo> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve({ canvas, name, url: URL.createObjectURL(blob) }) : reject(new PhotoError('decode'))),
      'image/jpeg',
      0.92,
    ),
  )
}
