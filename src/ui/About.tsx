import { createGrid } from '../core/grid.ts'
import { markLevels } from '../core/marks.ts'
import { useMessages } from '../i18n/context.ts'
import { Legend } from './Legend.tsx'
import { DEFAULT_SETTINGS } from './settings.ts'

const example = {
  grid: createGrid(DEFAULT_SETTINGS),
  penMm: DEFAULT_SETTINGS.penMm,
  legend: markLevels(DEFAULT_SETTINGS).flatMap((level) => level.marks),
}

/** What the sheets are and how to draw them, for people who have just arrived. */
export function About() {
  const { about } = useMessages()
  return (
    <div className="mt-14 grid gap-12 border-t border-line pt-10">
      <section className="grid gap-5">
        <h2 className="text-2xl font-bold tracking-tight">{about.howTitle}</h2>
        <p className="max-w-prose">{about.how}</p>
        <Legend sheet={example} />
        <p className="max-w-prose">{about.result}</p>
      </section>
      <section className="grid gap-6">
        <h2 className="text-2xl font-bold tracking-tight">{about.questionsTitle}</h2>
        <div className="grid gap-x-12 gap-y-7 md:grid-cols-2">
          {about.questions.map(({ question, answer }) => (
            <div key={question} className="grid content-start gap-1.5">
              <h3 className="text-lg font-semibold">{question}</h3>
              <p className="max-w-prose text-muted">{answer}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
