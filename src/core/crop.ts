export interface Rect {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

/** Largest rectangle with the given proportions (width / height) that shares the centre of `rect`. */
export function fitRatio(rect: Rect, ratio: number): Rect {
  const width = Math.min(rect.width, rect.height * ratio)
  const height = width / ratio
  return {
    x: rect.x + (rect.width - width) / 2,
    y: rect.y + (rect.height - height) / 2,
    width,
    height,
  }
}
