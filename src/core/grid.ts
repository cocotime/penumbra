/** Portrait sizes in millimetres. */
export const PAPERS = {
  a4: { width: 210, height: 297 },
  a3: { width: 297, height: 420 },
  letter: { width: 215.9, height: 279.4 },
} as const

export type PaperId = keyof typeof PAPERS
export type Orientation = 'portrait' | 'landscape'

/** Room around the grid: coordinates on every side, the legend at the top and the scale bar at the bottom. */
export const MARGIN_MM = { side: 10, top: 20, bottom: 15 } as const

export interface Grid {
  readonly cols: number
  readonly rows: number
  readonly cellMm: number
  readonly pageWidth: number
  readonly pageHeight: number
  /** Top-left corner of the grid on the page. */
  readonly x: number
  readonly y: number
}

export interface GridOptions {
  paper: PaperId
  orientation: Orientation
  cellMm: number
}

export function pageSize(paper: PaperId, orientation: Orientation) {
  const { width, height } = PAPERS[paper]
  return orientation === 'portrait' ? { width, height } : { width: height, height: width }
}

/** Fits as many whole cells as possible inside the margins and centres them. */
export function createGrid({ paper, orientation, cellMm }: GridOptions): Grid {
  if (!(cellMm > 0)) throw new RangeError(`Invalid cell size: ${cellMm}`)
  const page = pageSize(paper, orientation)
  const usableW = page.width - 2 * MARGIN_MM.side
  const usableH = page.height - MARGIN_MM.top - MARGIN_MM.bottom
  // The epsilon keeps exact divisions (270 / 3) from losing a row to floating point.
  const cols = Math.max(1, Math.floor(usableW / cellMm + 1e-6))
  const rows = Math.max(1, Math.floor(usableH / cellMm + 1e-6))
  return {
    cols,
    rows,
    cellMm,
    pageWidth: page.width,
    pageHeight: page.height,
    x: (page.width - cols * cellMm) / 2,
    y: MARGIN_MM.top + (usableH - rows * cellMm) / 2,
  }
}
