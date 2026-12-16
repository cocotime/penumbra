import { useState } from 'react'
import Cropper from 'react-easy-crop'
import type { Rect } from '../core/crop.ts'
import { createGrid, type Orientation } from '../core/grid.ts'
import { useMessages } from '../i18n/context.ts'
import { Button, Choice, Slider, StepTitle } from './controls.tsx'
import type { Photo } from './photo.ts'
import type { Settings } from './settings.ts'
import { useTask } from './useTask.ts'

const MAX_ZOOM = 5

interface CropStepProps {
  photo: Photo
  crop: Rect
  settings: Settings
  onCrop: (crop: Rect) => void
  onOrientation: (orientation: Orientation) => void
  onRotate: () => Promise<void>
  onBack: () => void
  onNext: () => void
}

export function CropStep({ photo, crop, settings, onCrop, onOrientation, onRotate, onBack, onNext }: CropStepProps) {
  const t = useMessages()
  const [rotating, rotate] = useTask()
  return (
    <div className="grid gap-5">
      <div className="grid gap-2">
        <StepTitle>{t.crop.title}</StepTitle>
        <p className="max-w-prose text-muted">{t.crop.hint}</p>
      </div>
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_18rem]">
        {/* Starts afresh when the picture or the proportions change. */}
        <CropArea key={`${photo.url} ${settings.orientation}`} {...{ photo, crop, settings, onCrop }} />
        <div className="grid content-start gap-5">
          <Choice<Orientation>
            label={t.adjust.orientation}
            value={settings.orientation}
            options={[
              ['portrait', t.adjust.orientations.portrait],
              ['landscape', t.adjust.orientations.landscape],
            ]}
            onChange={onOrientation}
          />
          <Button disabled={rotating === 'working'} onClick={() => void rotate(onRotate)}>
            {t.crop.rotate}
          </Button>
          <div className="flex flex-wrap gap-3">
            <Button onClick={onBack}>{t.back}</Button>
            <Button variant="primary" className="flex-1" onClick={onNext}>
              {t.crop.next}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function CropArea({ photo, crop, settings, onCrop }: Pick<CropStepProps, 'photo' | 'crop' | 'settings' | 'onCrop'>) {
  const t = useMessages()
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  // Only the starting point: from here on the cropper is in charge.
  const [initialCrop] = useState(crop)
  const { cols, rows } = createGrid(settings)
  return (
    <div className="grid gap-3">
      <div className="relative h-[55svh] min-h-72 overflow-hidden rounded-lg bg-[#1b1d26]">
        <Cropper
          image={photo.url}
          aspect={cols / rows}
          crop={position}
          zoom={zoom}
          maxZoom={MAX_ZOOM}
          initialCroppedAreaPixels={initialCrop}
          disableAutomaticStylesInjection
          cropperProps={{ 'aria-label': t.crop.area }}
          onCropChange={setPosition}
          onZoomChange={setZoom}
          onCropComplete={(_, pixels) => onCrop(pixels)}
        />
      </div>
      <Slider
        label={t.crop.zoom}
        value={zoom}
        min={1}
        max={MAX_ZOOM}
        step={0.05}
        display={`${Math.round(zoom * 100)} %`}
        onChange={setZoom}
      />
    </div>
  )
}
