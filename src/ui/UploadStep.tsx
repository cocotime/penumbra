import { useEffect, useRef, useState } from 'react'
import { useMessages } from '../i18n/context.ts'
import { About } from './About.tsx'
import { Button, StepTitle } from './controls.tsx'
import { HeroDemo } from './HeroDemo.tsx'
import { ACCEPTED_TYPES, loadPhoto, disposePhoto, loadPhotoUrl, PhotoError, type Photo, type PhotoErrorCode } from './photo.ts'
import { SAMPLES, sampleThumbUrl, sampleUrl } from './samples.ts'

export function UploadStep({ onPhoto }: { onPhoto: (photo: Photo) => void }) {
  const t = useMessages()
  const fileInput = useRef<HTMLInputElement>(null)
  const cameraInput = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<'idle' | 'loading' | PhotoErrorCode>('idle')
  const [dragging, setDragging] = useState(false)
  const loading = status === 'loading'

  const mounted = useRef(false)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const open = async (load: () => Promise<Photo>) => {
    setStatus('loading')
    try {
      const photo = await load()
      // The user may have gone to another step in the meantime.
      if (mounted.current) onPhoto(photo)
      else disposePhoto(photo)
    } catch (error) {
      setStatus(error instanceof PhotoError ? error.code : 'decode')
    }
  }
  const openFile = (file: File | undefined) => {
    if (file && !loading) void open(() => loadPhoto(file))
  }

  // The whole window is a drop target: missing the box would otherwise navigate away to the photo.
  const openFileRef = useRef(openFile)
  useEffect(() => {
    openFileRef.current = openFile
  })
  useEffect(() => {
    const over = (e: DragEvent) => {
      e.preventDefault()
      setDragging(e.dataTransfer?.types.includes('Files') ?? false)
    }
    const leave = (e: DragEvent) => {
      if (e.relatedTarget === null) setDragging(false)
    }
    const drop = (e: DragEvent) => {
      e.preventDefault()
      setDragging(false)
      openFileRef.current(e.dataTransfer?.files[0])
    }
    window.addEventListener('dragover', over)
    window.addEventListener('dragleave', leave)
    window.addEventListener('drop', drop)
    return () => {
      window.removeEventListener('dragover', over)
      window.removeEventListener('dragleave', leave)
      window.removeEventListener('drop', drop)
    }
  }, [])

  const onFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    openFile(e.target.files?.[0])
    // Lets the same file be chosen again after an error.
    e.target.value = ''
  }

  return (
    <>
      <div className="grid items-start gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-16">
        <div className="grid gap-7">
          <div className="grid gap-4">
            <StepTitle>{t.upload.title}</StepTitle>
            <p className="max-w-prose text-lg text-muted">{t.upload.intro}</p>
          </div>

          <div
            className={`grid justify-items-center gap-4 rounded-lg border-2 border-dashed px-5 py-10 text-center ${
              dragging ? 'border-pen bg-pen-soft' : 'border-control bg-surface bg-guide-dots'
            }`}
          >
            <p className="rounded-sm bg-surface px-2 text-lg font-semibold">
              {dragging ? t.upload.dropNow : t.upload.drop}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button variant="primary" disabled={loading} onClick={() => fileInput.current!.click()}>
                {t.upload.choose}
              </Button>
              <Button className="hidden pointer-coarse:block" disabled={loading} onClick={() => cameraInput.current!.click()}>
                {t.upload.camera}
              </Button>
            </div>
            <p className="rounded-sm bg-surface px-2 text-sm text-muted">{t.upload.formats}</p>
            <input ref={fileInput} type="file" accept={ACCEPTED_TYPES} hidden onChange={onFileInput} />
            <input ref={cameraInput} type="file" accept="image/*" capture="environment" hidden onChange={onFileInput} />
          </div>

          <div role="status" className="empty:hidden">
            {loading && <p>{t.upload.loading}</p>}
            {status !== 'idle' && status !== 'loading' && (
              <p className="font-medium text-danger">{t.upload.errors[status]}</p>
            )}
          </div>

          <div className="grid gap-1.5 text-muted">
            <p>{t.upload.privacy}</p>
            <p>{t.upload.tip}</p>
          </div>

          <section className="grid gap-3">
            <h2 className="text-lg font-semibold">{t.upload.samples}</h2>
            <ul className="grid max-w-md grid-cols-3 gap-3">
              {SAMPLES.map((id) => (
                <li key={id}>
                  <button
                    type="button"
                    disabled={loading}
                    className="group grid w-full gap-1.5 text-left text-sm disabled:opacity-50"
                    onClick={() => void open(() => loadPhotoUrl(sampleUrl(id), id))}
                  >
                    <img
                      src={sampleThumbUrl(id)}
                      alt=""
                      draggable={false}
                      width={320}
                      height={320}
                      className="h-auto w-full rounded-md border border-line group-hover:border-pen"
                    />
                    <span className="group-hover:text-pen">{t.samples[id]}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <div className="max-md:hidden">
          <HeroDemo />
        </div>
      </div>
      <About />
    </>
  )
}
