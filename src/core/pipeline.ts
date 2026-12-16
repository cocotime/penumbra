import { toLightness } from './grayscale.ts'
import { createGrid, type Grid, type GridOptions } from './grid.ts'
import { levelCoverages, markLevels, type MarkId, type MarkSetOptions } from './marks.ts'
import { chooseStroke, orientationField, type OrientationField } from './orientation.ts'
import { quantize, quantizeDithered } from './quantize.ts'
import { adjustTones, cellTones, type ToneOptions } from './tone.ts'
import type { LightnessMap, PixelImage } from './types.ts'

export interface SheetOptions extends GridOptions, ToneOptions, MarkSetOptions {
  penMm: number
  dither: boolean
}

/** The finished drawing sheet ("lámina"). The preview and the PDF only draw this. */
export interface Sheet {
  readonly grid: Grid
  readonly penMm: number
  /**
   * Every mark that can appear, light to dark. The position is the number printed in the template, so
   * each direction of a stroke has its own number; 0 is always the blank cell.
   */
  readonly legend: readonly MarkId[]
  /** Index into `legend` of each cell, row by row. */
  readonly cells: Uint8Array
  /** How many cells hold each mark of the legend. */
  readonly counts: readonly number[]
  readonly markCount: number
  readonly estimatedSeconds: number
}

/** Average time to draw one mark. Replace with the measurement from the paper test. */
export const SECONDS_PER_MARK = 2

/** The part of the work that only depends on the picture and the grid, not on the tone controls. */
export interface Analysis {
  readonly grid: Grid
  readonly tones: Float32Array
  readonly orientation: OrientationField
}

export function analyze(map: LightnessMap, options: GridOptions): Analysis {
  const grid = createGrid(options)
  return {
    grid,
    tones: cellTones(map, grid.cols, grid.rows),
    orientation: orientationField(map, grid.cols, grid.rows),
  }
}

export function buildSheet(
  { grid, tones, orientation }: Analysis,
  options: Omit<SheetOptions, keyof GridOptions>,
): Sheet {
  const { penMm } = options
  const levels = markLevels(options)
  const coverages = levelCoverages(levels, { penMm, cellMm: grid.cellMm })
  const adjusted = adjustTones(tones, options)
  const levelOf = options.dither
    ? quantizeDithered(adjusted, grid.cols, coverages)
    : quantize(adjusted, coverages)

  const legend = levels.flatMap((level) => level.marks)
  const numberOf = new Map(legend.map((mark, n) => [mark, n]))
  const counts = legend.map(() => 0)
  const cells = levelOf.map((level, i) => {
    const number = numberOf.get(chooseStroke(orientation, i, levels[level].marks))!
    counts[number]++
    return number
  })
  const markCount = cells.length - counts[0]
  return {
    grid,
    penMm,
    legend,
    cells,
    counts,
    markCount,
    estimatedSeconds: markCount * SECONDS_PER_MARK,
  }
}

/** Everything chained: picture + options → sheet. */
export function createSheet(image: PixelImage, options: SheetOptions): Sheet {
  return buildSheet(analyze(toLightness(image), options), options)
}
