import { describe, expect, it } from 'vitest'
import { fitRatio } from '../src/core/crop.ts'

describe('fitRatio', () => {
  it('trims the long side and stays centred', () => {
    expect(fitRatio({ x: 10, y: 20, width: 200, height: 100 }, 1)).toEqual({ x: 60, y: 20, width: 100, height: 100 })
    expect(fitRatio({ x: 0, y: 0, width: 100, height: 200 }, 2)).toEqual({ x: 0, y: 75, width: 100, height: 50 })
  })

  it('leaves a rectangle that already fits', () => {
    const rect = { x: 5, y: 5, width: 70, height: 100 }
    expect(fitRatio(rect, 0.7)).toEqual(rect)
  })
})
