'use client'

import { Input } from '@/shared/ui'
import type {
  CompetitionImageSlot,
  CompetitionImageSpec,
} from '@/entities/competition/lib/competition-image-specs'
import {
  formatImageDimensions,
  getSpecsForImageField,
  platformLabel,
} from '@/entities/competition/lib/competition-image-specs'
import type {
  CompetitionImageAdjustments,
  CompetitionImageAdjustment,
} from '@/entities/competition/lib/competition-image-adjustments'
import { getCompetitionImageAdjustment } from '@/entities/competition/lib/competition-image-adjustments'
import { CompetitionImageCropEditor } from './competition-image-crop-editor'

interface CompetitionImageFieldGroupProps {
  label: string
  description?: string
  imageUrl: string
  onImageUrlChange: (url: string) => void
  imageField: CompetitionImageSpec['imageField']
  adjustments: CompetitionImageAdjustments
  onAdjustmentsChange: (next: CompetitionImageAdjustments) => void
  onUpload: (file: File) => void
  imageUploading: boolean
  placeholder?: string
  dark?: boolean
  platformFilter?: 'mobile' | 'desktop' | 'all'
  slotsFilter?: CompetitionImageSlot[]
  hideUpload?: boolean
  /** Разнести кадры мобилки/ПК в отдельные блоки (для hero и т.п.) */
  splitCropSections?: boolean
  /** Не показывать карточки «Где на сайте» (если уже есть снаружи) */
  hidePlacementHints?: boolean
  onCropSlotFocus?: (slot: CompetitionImageSlot) => void
}

function ImagePlacementHints({
  specs,
  dark,
}: {
  specs: CompetitionImageSpec[]
  dark?: boolean
}) {
  const color = dark ? 'rgba(255,255,255,0.45)' : '#6b7280'
  const strong = dark ? 'rgba(255,255,255,0.75)' : '#374151'

  return (
    <ul className="mb-4 list-none space-y-3 pl-0 text-xs" style={{ color }}>
      {specs.map((spec) => (
        <li
          key={spec.slot}
          className="rounded-lg border px-3 py-2.5"
          style={{ borderColor: dark ? 'rgba(255,255,255,0.12)' : '#e5e7eb' }}
        >
          <p className="m-0 font-medium" style={{ color: strong }}>
            {platformLabel(spec.platform)} · {formatImageDimensions(spec)}
          </p>
          <p className="m-0 mt-1.5 leading-relaxed">
            <span style={{ color: strong }}>Where on site: </span>
            {spec.whereOnSite}
          </p>
        </li>
      ))}
    </ul>
  )
}

export function CompetitionImageFieldGroup({
  label,
  description,
  imageUrl,
  onImageUrlChange,
  imageField,
  adjustments,
  onAdjustmentsChange,
  onUpload,
  imageUploading,
  placeholder,
  dark = false,
  platformFilter = 'all',
  slotsFilter,
  hideUpload = false,
  splitCropSections = false,
  hidePlacementHints = false,
  onCropSlotFocus,
}: CompetitionImageFieldGroupProps) {
  const allSpecs = getSpecsForImageField(imageField, slotsFilter)
  const specs =
    platformFilter === 'all'
      ? allSpecs
      : allSpecs.filter((s) => s.platform === platformFilter)

  const updateSlot = (slot: CompetitionImageSpec['slot'], value: CompetitionImageAdjustment) => {
    onAdjustmentsChange({ ...adjustments, [slot]: value })
  }

  const secondaryBtn = dark
    ? { backgroundColor: 'rgba(255, 255, 255, 0.1)', color: '#FFF', border: '1px solid rgba(255, 255, 255, 0.2)' }
    : { background: '#f3f4f6', color: '#111' }

  const showSplitCrops = splitCropSections && specs.length > 1

  return (
    <div className="space-y-2">
      <label
        className="block text-sm font-medium text-gray-700 mb-2"
        style={dark ? { color: 'rgba(255,255,255,0.85)' } : undefined}
      >
        {label}
      </label>
      {description ? (
        <p className="text-xs mb-2" style={{ color: dark ? 'rgba(255,255,255,0.45)' : '#6b7280' }}>
          {description}
        </p>
      ) : null}

      {!hidePlacementHints ? <ImagePlacementHints specs={specs} dark={dark} /> : null}

      {!hideUpload ? (
        <div className="space-y-2">
          {showSplitCrops ? (
            <p
              className="text-xs font-medium"
              style={{ color: dark ? 'rgba(255,255,255,0.55)' : '#6b7280' }}
            >
              File (one for all frames below)
            </p>
          ) : null}
          <div className="flex flex-wrap items-end gap-3">
            <Input
              value={imageUrl}
              onChange={(e) => onImageUrlChange(e.target.value)}
              placeholder={placeholder}
              className="flex-1 min-w-[200px]"
            />
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={imageUploading}
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) onUpload(file)
                  e.target.value = ''
                }}
              />
              <span
                className="inline-flex px-4 py-2 rounded-lg text-sm font-medium"
                style={secondaryBtn}
              >
                {imageUploading ? 'Loading…' : 'Upload file'}
              </span>
            </label>
          </div>
        </div>
      ) : null}

      {showSplitCrops ? (
        <div className="space-y-4 pt-2">
          {specs.map((spec) => (
            <div
              key={spec.slot}
              className="rounded-lg border p-4"
              style={{ borderColor: dark ? 'rgba(255,255,255,0.12)' : '#e5e7eb' }}
            >
              <p
                className="m-0 mb-1 text-sm font-medium"
                style={{ color: dark ? 'rgba(255,255,255,0.9)' : '#111' }}
              >
                Frame · {platformLabel(spec.platform)} · {formatImageDimensions(spec)}
              </p>
              <p
                className="m-0 mb-3 text-xs leading-relaxed"
                style={{ color: dark ? 'rgba(255,255,255,0.45)' : '#6b7280' }}
              >
                {spec.whereOnSite}
              </p>
              <CompetitionImageCropEditor
                imageUrl={imageUrl}
                slot={spec.slot}
                value={getCompetitionImageAdjustment(adjustments, spec.slot)}
                onChange={(value) => updateSlot(spec.slot, value)}
                onCropOpen={onCropSlotFocus}
                dark={dark}
                compact
              />
            </div>
          ))}
        </div>
      ) : (
        specs.map((spec) => (
          <CompetitionImageCropEditor
            key={spec.slot}
            imageUrl={imageUrl}
            slot={spec.slot}
            value={getCompetitionImageAdjustment(adjustments, spec.slot)}
            onChange={(value) => updateSlot(spec.slot, value)}
            onCropOpen={onCropSlotFocus}
            dark={dark}
          />
        ))
      )}
    </div>
  )
}
