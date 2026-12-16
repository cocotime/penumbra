import { markShape, type MarkId, type PenOptions } from '../core/marks.ts'

/** A mark placed on a surface, in millimetres. */
export interface Brush {
  line(x1: number, y1: number, x2: number, y2: number, widthMm: number): void
  square(x: number, y: number, size: number): void
}

/** Draws one mark with any brush, so the screen and the paper cannot drift apart. */
export function paintMark(brush: Brush, mark: MarkId, x: number, y: number, pen: PenOptions, widthMm?: number): void {
  const { strokes, filled } = markShape(mark, pen)
  const size = pen.cellMm
  if (filled) brush.square(x, y, size)
  for (const s of strokes) {
    brush.line(x + s.x1 * size, y + s.y1 * size, x + s.x2 * size, y + s.y2 * size, widthMm ?? s.widthMm)
  }
}
