import { useCallback, useState } from 'react'

export type TaskState = 'idle' | 'working' | 'error'

/** Runs one asynchronous job at a time and exposes how it is going. */
export function useTask(): [TaskState, (job: () => Promise<void>) => Promise<void>] {
  const [state, setState] = useState<TaskState>('idle')
  const run = useCallback(async (job: () => Promise<void>) => {
    setState('working')
    try {
      // Two frames, so that the "working" message is painted before the main thread gets busy.
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      await job()
      setState('idle')
    } catch (error) {
      console.error(error)
      setState('error')
    }
  }, [])
  return [state, run]
}
