import type { Orientation } from '../core/grid.ts'
import type { SheetOptions } from '../core/pipeline.ts'
import type { TemplateMode } from '../render/pdf.ts'

export interface Settings extends SheetOptions {
  mode: TemplateMode
}

export const CELL_SIZES_MM = { min: 2.5, max: 6, step: 0.5 } as const
export const PEN_WIDTHS_MM = [0.3, 0.5, 0.8] as const

export const DEFAULT_TONE = { brightness: 0, contrast: 0, equalize: false, dither: true } as const

// Provisional until the paper test settles the cell size and the pen.
export const DEFAULT_SETTINGS: Settings = {
  paper: 'a4',
  orientation: 'portrait',
  cellMm: 3,
  penMm: 0.5,
  straightStrokes: false,
  mode: 'numbers',
  ...DEFAULT_TONE,
}

export const orientationFor = ({ width, height }: { width: number; height: number }): Orientation =>
  width > height ? 'landscape' : 'portrait'
