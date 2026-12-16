/**
 * The marks and their geometry. This is the single source of truth for what a mark looks like: the
 * coverage calculation, the on-screen preview and the PDF all read the shapes from here.
 *
 * Coordinates are in cell units: (0, 0) is the top-left corner of the cell and (1, 1) the bottom-right.
 */
export type MarkId = 'blank' | 'dot' | 'slash' | 'backslash' | 'vertical' | 'horizontal' | 'cross' | 'star' | 'fill'

export interface Stroke {
  readonly x1: number
  readonly y1: number
  readonly x2: number
  readonly y2: number
  readonly widthMm: number
}

export interface MarkShape {
  readonly strokes: readonly Stroke[]
  readonly filled: boolean
}

export interface PenOptions {
  penMm: number
  cellMm: number
}

/** One step of darkness. Levels with several marks let the orientation choose between them. */
export interface Level {
  readonly marks: readonly MarkId[]
}

export interface MarkSetOptions {
  /** Adds `|` and `—` to the single-stroke level. */
  straightStrokes: boolean
}

/** Light to dark. Edit this list to change the set of marks; coverage is measured, never assumed. */
export function markLevels({ straightStrokes }: MarkSetOptions): readonly Level[] {
  return [
    { marks: ['blank'] },
    { marks: ['dot'] },
    { marks: straightStrokes ? ['slash', 'backslash', 'vertical', 'horizontal'] : ['slash', 'backslash'] },
    { marks: ['cross'] },
    { marks: ['star'] },
    { marks: ['fill'] },
  ]
}

type Line = readonly [x1: number, y1: number, x2: number, y2: number]

const SLASH: Line = [0, 1, 1, 0]
const BACKSLASH: Line = [0, 0, 1, 1]
const VERTICAL: Line = [0.5, 0, 0.5, 1]
const HORIZONTAL: Line = [0, 0.5, 1, 0.5]
// A dot is a very short stroke: round caps turn it into a disc in both canvas and PDF, whereas
// zero-length strokes are dropped by some renderers.
const DOT: Line = [0.4995, 0.5, 0.5005, 0.5]

const LINES: Record<MarkId, readonly Line[]> = {
  blank: [],
  dot: [DOT],
  slash: [SLASH],
  backslash: [BACKSLASH],
  vertical: [VERTICAL],
  horizontal: [HORIZONTAL],
  cross: [SLASH, BACKSLASH],
  star: [SLASH, BACKSLASH, VERTICAL, HORIZONTAL],
  fill: [],
}

/** A hand-drawn dot is a small blob: with a fine pen, the bare tip would be invisible in a big cell. */
function dotDiameter({ penMm, cellMm }: PenOptions): number {
  return Math.min(cellMm, Math.max(1.4 * penMm, 0.2 * cellMm))
}

export function markShape(mark: MarkId, pen: PenOptions): MarkShape {
  const widthMm = mark === 'dot' ? dotDiameter(pen) : pen.penMm
  return {
    strokes: LINES[mark].map(([x1, y1, x2, y2]) => ({ x1, y1, x2, y2, widthMm })),
    filled: mark === 'fill',
  }
}

function squaredDistance(px: number, py: number, s: Stroke): number {
  const dx = s.x2 - s.x1
  const dy = s.y2 - s.y1
  const t = Math.min(1, Math.max(0, ((px - s.x1) * dx + (py - s.y1) * dy) / (dx * dx + dy * dy)))
  return (px - s.x1 - t * dx) ** 2 + (py - s.y1 - t * dy) ** 2
}

const SAMPLES = 64

/**
 * Fraction of the cell covered by ink (0–1), measured by rasterising the mark. Neighbouring cells are
 * assumed to hold the same mark, because corner-to-corner strokes spill over the edge of their cell.
 */
export function markCoverage(mark: MarkId, pen: PenOptions): number {
  const { strokes, filled } = markShape(mark, pen)
  if (filled) return 1
  if (strokes.length === 0) return 0
  const tiled = strokes.flatMap((s) =>
    [-1, 0, 1].flatMap((ox) =>
      [-1, 0, 1].map((oy) => ({
        stroke: { ...s, x1: s.x1 + ox, x2: s.x2 + ox, y1: s.y1 + oy, y2: s.y2 + oy },
        r2: (s.widthMm / 2 / pen.cellMm) ** 2,
      })),
    ),
  )
  let inked = 0
  for (let j = 0; j < SAMPLES; j++) {
    for (let i = 0; i < SAMPLES; i++) {
      const x = (i + 0.5) / SAMPLES
      const y = (j + 0.5) / SAMPLES
      if (tiled.some(({ stroke, r2 }) => squaredDistance(x, y, stroke) <= r2)) inked++
    }
  }
  return inked / (SAMPLES * SAMPLES)
}

/** Ink coverage of each level, using its first mark as the reference. */
export function levelCoverages(levels: readonly Level[], pen: PenOptions): number[] {
  return levels.map((level) => markCoverage(level.marks[0], pen))
}
