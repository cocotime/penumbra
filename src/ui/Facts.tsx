import { useContext } from 'react'
import type { Sheet } from '../core/pipeline.ts'
import { LanguageContext, useMessages } from '../i18n/context.ts'
import { sheetFacts } from './download.ts'

export function Facts({ sheet }: { sheet: Sheet }) {
  const t = useMessages()
  const language = useContext(LanguageContext)
  return (
    <dl className="flex flex-wrap gap-x-8 gap-y-3">
      {sheetFacts(sheet, t, language).map(([label, value]) => (
        <div key={label}>
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="text-lg font-semibold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
