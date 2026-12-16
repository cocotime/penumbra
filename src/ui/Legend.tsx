import type { ReactNode } from 'react'
import type { MarkId } from '../core/marks.ts'
import type { Sheet } from '../core/pipeline.ts'
import { useMessages } from '../i18n/context.ts'
import { paintMark } from '../render/geometry.ts'

type LegendSheet = Pick<Sheet, 'legend' | 'penMm' | 'grid'>

/** Which mark goes with each number, as printed at the top of the template. */
export function Legend({ sheet }: { sheet: LegendSheet }) {
  const t = useMessages()
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-4">
      {sheet.legend.map((mark, n) => (
        <li key={mark} className="grid w-16 justify-items-center gap-1 text-center text-sm">
          <MarkIcon mark={mark} sheet={sheet} />
          {n > 0 ? (
            <span className="text-xl leading-none font-bold">{n}</span>
          ) : (
            <span className="leading-5 whitespace-nowrap text-muted">{t.download.legendBlank}</span>
          )}
          <span className="text-muted">{t.pdf.markNames[mark]}</span>
        </li>
      ))}
    </ul>
  )
}

function MarkIcon({ mark, sheet }: { mark: MarkId; sheet: LegendSheet }) {
  const { cellMm } = sheet.grid
  const shapes: ReactNode[] = []
  paintMark(
    {
      line: (x1, y1, x2, y2, strokeWidth) =>
        shapes.push(<line key={shapes.length} {...{ x1, y1, x2, y2, strokeWidth }} />),
      square: (x, y, size) =>
        shapes.push(<rect key={shapes.length} {...{ x, y }} width={size} height={size} className="fill-current stroke-none" />),
    },
    mark,
    0,
    0,
    { cellMm, penMm: sheet.penMm },
  )
  const pad = cellMm * 0.16
  return (
    <svg
      aria-hidden="true"
      viewBox={`${-pad} ${-pad} ${cellMm + 2 * pad} ${cellMm + 2 * pad}`}
      className="size-12 stroke-current"
      strokeLinecap="round"
    >
      <g className="fill-muted stroke-none">
        {[0, cellMm].flatMap((x) => [0, cellMm].map((y) => <circle key={`${x} ${y}`} cx={x} cy={y} r={cellMm * 0.05} />))}
      </g>
      {shapes}
    </svg>
  )
}
