import { useEffect, useRef } from 'react'
import { fitRatio } from '../core/crop.ts'
import { createGrid } from '../core/grid.ts'
import { createSheet } from '../core/pipeline.ts'
import { renderSolution } from '../render/canvas.ts'
import { useMessages } from '../i18n/context.ts'
import { cropPhoto, disposePhoto, loadPhotoUrl, readPixels } from './photo.ts'
import { sampleUrl } from './samples.ts'
import { DEFAULT_SETTINGS } from './settings.ts'

// Larger cells than the default, so that the marks can be told apart at this size.
const options = { ...DEFAULT_SETTINGS, cellMm: 3.5, penMm: 0.6 }
const { cols, rows } = createGrid(options)
const PX_PER_MM = 6

/** A sample turned into marks by the real pipeline, split through the face: photo on the left, drawing on the right. */
async function draw(canvas: HTMLCanvasElement, isCancelled: () => boolean): Promise<void> {
  const photo = await loadPhotoUrl(sampleUrl('otter'), 'otter')
  disposePhoto(photo)
  if (isCancelled()) return
  const { width, height } = photo.canvas
  const cropped = cropPhoto(photo, fitRatio({ x: 0, y: 0, width, height }, cols / rows))
  renderSolution(canvas, createSheet(readPixels(cropped), options), PX_PER_MM)

  const ctx = canvas.getContext('2d')!
  const { width: w, height: h } = canvas
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(w * 0.5, 0)
  ctx.lineTo(w * 0.22, h)
  ctx.lineTo(0, h)
  ctx.clip()
  ctx.drawImage(cropped, 0, 0, w, h)
}

export function HeroDemo() {
  const t = useMessages()
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let cancelled = false
    // Purely decorative: if it fails, the blank sheet stays and the page works the same.
    draw(ref.current!, () => cancelled).catch(console.error)
    return () => {
      cancelled = true
    }
  }, [])
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={t.upload.demo}
      width={cols * options.cellMm * PX_PER_MM}
      height={rows * options.cellMm * PX_PER_MM}
      className="block h-auto w-full border border-line bg-white"
    />
  )
}
