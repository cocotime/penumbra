/** Public-domain pictures; sources in docs/licenses.md. */
export const SAMPLES = ['otter', 'pearl', 'wave'] as const
export type SampleId = (typeof SAMPLES)[number]

export const sampleUrl = (id: SampleId) => `${import.meta.env.BASE_URL}samples/${id}.jpg`
export const sampleThumbUrl = (id: SampleId) => `${import.meta.env.BASE_URL}samples/${id}-thumb.jpg`
