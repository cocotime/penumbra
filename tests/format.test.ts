import { describe, expect, it } from 'vitest'
import { formatDuration } from '../src/i18n/context.ts'

describe('formatDuration', () => {
  it.each([
    [0, '0 min'],
    [2, '5 min'],
    [3600, '1 h'],
    [10_962, '3 h 5 min'],
  ])('%i s → %s', (seconds, expected) => {
    expect(formatDuration(seconds)).toBe(expected)
  })
})
