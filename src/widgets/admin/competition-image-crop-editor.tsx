'use client'

import { useCallback, useState } from 'react'
import Cropper from 'react-easy-crop'
import type { Area } from 'react-easy-crop'
import { X, Check, SlidersHorizontal } from 'lucide-react'
import type { CompetitionImageSlot } from '@/entities/competition/lib/competition-image-specs'
import {
  formatImageDimensions,
  getImageSpec,
  platformLabel,
} from '@/entities/competition/lib/competition-image-specs'
import type { CompetitionImageAdjustment } from '@/entities/competition/lib/competition-image-adjustments'
import { DEFAULT_IMAGE_ADJUSTMENT } from '@/entities/competition/lib/competition-image-adjustments'
import { CompetitionAdjustedImage } from '@/entities/competition/ui/competition-adjusted-image'
import { resolveCompetitionUploadSrc } from '@/shared/lib/competition-upload-storage'

interface CompetitionImageCropEditorProps {
  imageUrl: string
  slot: CompetitionImageSlot
  value: CompetitionImageAdjustment
  onChange: (value: CompetitionImageAdjustment) => void
  dark?: boolean
  /** Без отступа сверху (внутри split-секции) */
  compact?: boolean
  onCropOpen?: (slot: CompetitionImageSlot) => void
}

export function CompetitionImageCropEditor({
  imageUrl,
  slot,
  value,
  onChange,
  dark = false,
  compact = false,
  onCropOpen,
}: CompetitionImageCropEditorProps) {
  const spec = getImageSpec(slot)
  const aspect = spec.width / spec.height
  const cropImageSrc = resolveCompetitionUploadSrc(imageUrl)
  const [open, setOpen] = useState(false)
  const [crop, setCrop] = useState({ x: value.cropX, y: value.cropY })
  const [zoom, setZoom] = useState(value.zoom)

  const onCropComplete = useCallback((_area: Area, _pixels: Area) => {
    /* crop/zoom state updated via onCropChange / onZoomChange */
  }, [])

  const handleOpen = () => {
    setCrop({ x: value.cropX, y: value.cropY })
    setZoom(value.zoom)
    onCropOpen?.(slot)
    setOpen(true)
  }

  const handleSave = () => {
    onChange({ cropX: crop.x, cropY: crop.y, zoom })
    setOpen(false)
  }

  const handleReset = () => {
    onChange(DEFAULT_IMAGE_ADJUSTMENT)
    setCrop({ x: 0, y: 0 })
    setZoom(1)
  }

  const muted = dark ? 'rgba(255,255,255,0.5)' : '#6b7280'
  const panelBg = dark ? 'rgba(0,0,0,0.85)' : 'rgba(0,0,0,0.75)'

  return (
    <div className={`space-y-2 ${compact ? '' : 'mt-3'}`}>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleOpen}
          disabled={!imageUrl}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-opacity disabled:opacity-40"
          style={
            dark
              ? { backgroundColor: 'rgba(255,255,255,0.1)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)' }
              : { background: '#f3f4f6', color: '#111' }
          }
        >
          <SlidersHorizontal className="h-4 w-4" />
          Adjust frame · {platformLabel(spec.platform)}
        </button>
        {(value.cropX !== 0 || value.cropY !== 0 || value.zoom !== 1) && (
          <button
            type="button"
            onClick={handleReset}
            className="text-xs underline"
            style={{ color: muted }}
          >
            Reset
          </button>
        )}
        <span className="text-xs" style={{ color: muted }}>
          {formatImageDimensions(spec)}
        </span>
      </div>

      {imageUrl ? (
        <div
          className="max-w-full overflow-hidden rounded-lg border"
          style={{
            maxWidth: Math.min(spec.width, 320),
            borderColor: dark ? 'rgba(255,255,255,0.15)' : '#e5e7eb',
          }}
        >
          <CompetitionAdjustedImage
            src={imageUrl}
            slot={slot}
            adjustments={{ [slot]: value }}
            className="w-full"
          />
        </div>
      ) : null}

      {open && imageUrl ? (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-4"
          style={{ backgroundColor: panelBg }}
          role="dialog"
          aria-modal
          aria-label={`Crop: ${spec.label}`}
        >
          <div
            className="flex w-full max-w-lg flex-col overflow-hidden rounded-xl"
            style={{
              backgroundColor: dark ? '#1a1a22' : '#fff',
              maxHeight: '90vh',
            }}
          >
            <div className="flex items-center justify-between border-b px-4 py-3" style={{ borderColor: dark ? 'rgba(255,255,255,0.1)' : '#e5e7eb' }}>
              <div>
                <p className="text-sm font-semibold" style={{ color: dark ? '#fff' : '#111' }}>
                  {spec.label}
                </p>
                <p className="text-xs leading-relaxed" style={{ color: muted }}>
                  {formatImageDimensions(spec)} · {spec.whereOnSite}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-2"
                aria-label="Close"
              >
                <X className="h-5 w-5" style={{ color: dark ? '#fff' : '#111' }} />
              </button>
            </div>

            <div className="relative h-[280px] w-full bg-black">
              <Cropper
                image={cropImageSrc}
                crop={crop}
                zoom={zoom}
                aspect={aspect}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </div>

            <div className="space-y-3 px-4 py-4">
              <label className="flex items-center gap-3 text-sm" style={{ color: dark ? 'rgba(255,255,255,0.85)' : '#374151' }}>
                <span className="shrink-0 w-14">Zoom</span>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="flex-1"
                />
              </label>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-4 py-2 text-sm"
                  style={dark ? { color: 'rgba(255,255,255,0.7)' } : { color: '#6b7280' }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-white"
                  style={{
                    background:
                      'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                  }}
                >
                  <Check className="h-4 w-4" />
                  Save frame
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
