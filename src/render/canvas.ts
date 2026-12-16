import type { MarkId, PenOptions } from '../core/marks.ts'
import type { Sheet } from '../core/pipeline.ts'
import { paintMark, type Brush } from './geometry.ts'

export const INK = '#17181c'
export const PAPER = '#ffffff'

type Context = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D

/** Groups strokes of the same width into one path: one draw call per width instead of one per stroke. */
function createBrush(ctx: Context, pxPerMm: number): Brush & { flush(): void } {
  const paths = new Map<number, Path2D>()
  const squares = new Path2D()
  return {
    line(x1, y1, x2, y2, widthMm) {
      let path = paths.get(widthMm)
      if (!path) paths.set(widthMm, (path = new Path2D()))
      path.moveTo(x1 * pxPerMm, y1 * pxPerMm)
      path.lineTo(x2 * pxPerMm, y2 * pxPerMm)
    },
    square(x, y, size) {
      // Snapped to whole pixels: antialiased edges would show as hairlines between filled cells.
      const left = Math.round(x * pxPerMm)
      const top = Math.round(y * pxPerMm)
      squares.rect(left, top, Math.round((x + size) * pxPerMm) - left, Math.round((y + size) * pxPerMm) - top)
    },
    flush() {
      ctx.lineCap = 'round'
      for (const [widthMm, path] of paths) {
        ctx.lineWidth = widthMm * pxPerMm
        ctx.stroke(path)
      }
      ctx.fill(squares)
    },
  }
}

/** Draws the finished drawing over the whole canvas, which is resized to fit the grid. */
export function renderSolution(canvas: HTMLCanvasElement, sheet: Sheet, pxPerMm: number): void {
  const { cols, rows, cellMm } = sheet.grid
  // Strokes have round ends that stick out of the outermost cells by half a pen width.
  const pad = sheet.penMm / 2
  canvas.width = Math.round((cols * cellMm + 2 * pad) * pxPerMm)
  canvas.height = Math.round((rows * cellMm + 2 * pad) * pxPerMm)
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = PAPER
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = INK
  ctx.strokeStyle = INK
  const brush = createBrush(ctx, pxPerMm)
  const pen: PenOptions = { penMm: sheet.penMm, cellMm }
  sheet.cells.forEach((n, i) => {
    const mark: MarkId = sheet.legend[n]
    paintMark(brush, mark, pad + (i % cols) * cellMm, pad + Math.floor(i / cols) * cellMm, pen)
  })
  brush.flush()
}

/** Safari on iOS refuses canvases above 16.7 million pixels. */
const MAX_PIXELS = 16_000_000

export function solutionPng(sheet: Sheet): Promise<Blob> {
  const { cols, rows, cellMm } = sheet.grid
  const areaMm2 = (cols * cellMm + sheet.penMm) * (rows * cellMm + sheet.penMm)
  const canvas = document.createElement('canvas')
  renderSolution(canvas, sheet, Math.min(12, Math.sqrt(MAX_PIXELS / areaMm2)))
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG encoding failed'))), 'image/png'),
  )
}
