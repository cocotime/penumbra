import { useDeferredValue, useMemo } from 'react'
import { fitRatio, type Rect } from '../core/crop.ts'
import { toLightness } from '../core/grayscale.ts'
import { createGrid } from '../core/grid.ts'
import { analyze, buildSheet, type Sheet } from '../core/pipeline.ts'
import { cropPhoto, readPixels, type Photo } from './photo.ts'
import type { Settings } from './settings.ts'

export interface Drawing {
  readonly cropped: HTMLCanvasElement
  readonly sheet: Sheet
}

/**
 * Runs the pipeline in stages, so that moving a tone slider only repeats the last one. Deferring the
 * settings keeps the controls responsive while the preview catches up.
 */
export function useSheet(photo: Photo, crop: Rect, current: Settings): Drawing {
  const settings = useDeferredValue(current)
  const { paper, orientation, cellMm } = settings

  const gridOptions = useMemo(() => ({ paper, orientation, cellMm }), [paper, orientation, cellMm])
  const ratio = useMemo(() => {
    const { cols, rows } = createGrid(gridOptions)
    return cols / rows
  }, [gridOptions])

  // The grid holds whole cells, so its proportions change slightly with the cell size.
  const cropped = useMemo(() => cropPhoto(photo, fitRatio(crop, ratio)), [photo, crop, ratio])
  const lightness = useMemo(() => toLightness(readPixels(cropped)), [cropped])
  const analysis = useMemo(() => analyze(lightness, gridOptions), [lightness, gridOptions])
  const sheet = useMemo(() => buildSheet(analysis, settings), [analysis, settings])
  return useMemo(() => ({ cropped, sheet }), [cropped, sheet])
}
