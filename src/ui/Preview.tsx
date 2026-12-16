import { useEffect, useRef, useState } from 'react'
import type { Sheet } from '../core/pipeline.ts'
import { renderSolution } from '../render/canvas.ts'

/** The finished drawing, redrawn at the exact resolution of the space it gets. */
export function DrawingPreview({ sheet, label }: { sheet: Sheet; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (width === 0) return
    const { cols, cellMm } = sheet.grid
    renderSolution(ref.current!, sheet, (width * devicePixelRatio) / (cols * cellMm + sheet.penMm))
  }, [sheet, width])

  return <canvas ref={ref} role="img" aria-label={label} className="block h-auto w-full bg-white" />
}

/** The cropped photo, next to the drawing. */
export function PhotoPreview({ canvas, label }: { canvas: HTMLCanvasElement; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const target = ref.current!
    target.width = canvas.width
    target.height = canvas.height
    target.getContext('2d')!.drawImage(canvas, 0, 0)
  }, [canvas])
  return <canvas ref={ref} role="img" aria-label={label} className="block h-auto w-full" />
}
