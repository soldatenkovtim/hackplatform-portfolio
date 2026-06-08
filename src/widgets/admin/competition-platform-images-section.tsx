'use client'

import type { CompetitionImageAdjustments } from '@/entities/competition/lib/competition-image-adjustments'
import type { CompetitionImageSlot } from '@/entities/competition/lib/competition-image-specs'
import type { Competition } from '@/entities/competition/types'
import {
  DESKTOP_IMAGE_SLOTS,
  MOBILE_IMAGE_SLOTS,
  formatImageDimensions,
  getImageSpec,
  platformLabel,
} from '@/entities/competition/lib/competition-image-specs'
import { CompetitionSlotMockup } from '@/widgets/admin/competition-placement-mockups'
import { CompetitionImageFieldGroup } from './competition-image-field-group'

interface CompetitionPlatformImagesSectionProps {
  platform: 'mobile' | 'desktop'
  getImageUrl: (slot: CompetitionImageSlot) => string
  onImageUrlChange: (slot: CompetitionImageSlot, url: string) => void
  adjustments: CompetitionImageAdjustments
  onAdjustmentsChange: (next: CompetitionImageAdjustments) => void
  onUpload: (slot: CompetitionImageSlot, file: File) => void
  imageUploading: boolean
  showOnHomepage: boolean
  onCropSlotFocus?: (slot: CompetitionImageSlot) => void
  previewCompetition?: Competition
  activeSlot?: CompetitionImageSlot | null
  dark?: boolean
}

export function CompetitionPlatformImagesSection({
  platform,
  getImageUrl,
  onImageUrlChange,
  adjustments,
  onAdjustmentsChange,
  onUpload,
  imageUploading,
  showOnHomepage,
  onCropSlotFocus,
  previewCompetition,
  activeSlot,
  dark = false,
}: CompetitionPlatformImagesSectionProps) {
  const slots = platform === 'mobile' ? MOBILE_IMAGE_SLOTS : DESKTOP_IMAGE_SLOTS
  const muted = dark ? 'rgba(255,255,255,0.45)' : '#6b7280'
  const titleColor = dark ? 'rgba(255,255,255,0.9)' : '#111'

  return (
    <div className="space-y-6">
      <div>
        <h4 className="text-base font-semibold m-0" style={{ color: titleColor }}>
          {platformLabel(platform)} · 4 изображения
        </h4>
        <p className="text-xs mt-1 leading-relaxed" style={{ color: muted }}>
          У каждого пункта — свой файл и свой кадр. Sizeы и место на сайте указаны в карточке.
        </p>
      </div>

      {slots.map((slot, index) => {
        const spec = getImageSpec(slot)
        const disabledHomepage = spec.requiresHomepage && !showOnHomepage

        return (
          <div
            key={slot}
            className="rounded-xl border p-5"
            style={{
              borderColor: dark ? 'rgba(255,255,255,0.12)' : '#e5e7eb',
              opacity: disabledHomepage ? 0.55 : 1,
            }}
          >
            <p
              className="m-0 mb-4 text-xs font-medium uppercase tracking-wide"
              style={{ color: muted }}
            >
              {index + 1} из 4 · {platformLabel(platform)}
            </p>

            {disabledHomepage ? (
              <p className="text-xs mb-4 rounded-lg px-3 py-2" style={{ color: muted, backgroundColor: dark ? 'rgba(255,255,255,0.05)' : '#f3f4f6' }}>
                Появится на сайте после включения «Показывать на главной странице» выше. Файл
                можно загрузить заранее.
              </p>
            ) : null}

            <p className="m-0 mb-1 text-sm font-medium" style={{ color: titleColor }}>
              {spec.label} · {formatImageDimensions(spec)}
            </p>
            <p className="m-0 mb-4 text-xs leading-relaxed" style={{ color: muted }}>
              <span style={{ color: dark ? 'rgba(255,255,255,0.65)' : '#4b5563' }}>Где на сайте: </span>
              {spec.whereOnSite}
            </p>

            <CompetitionImageFieldGroup
              label="Файл и кадрирование"
              imageUrl={getImageUrl(slot)}
              onImageUrlChange={(url) => onImageUrlChange(slot, url)}
              imageField={spec.imageField}
              adjustments={adjustments}
              onAdjustmentsChange={onAdjustmentsChange}
              onUpload={(file) => onUpload(slot, file)}
              imageUploading={imageUploading}
              placeholder={`/competitions/uploads/${slot}.png`}
              dark={dark}
              slotsFilter={[slot]}
              platformFilter={spec.platform}
              hidePlacementHints
              onCropSlotFocus={onCropSlotFocus}
            />

            {previewCompetition ? (
              <div className="mt-4">
                <p className="m-0 mb-2 text-xs font-medium uppercase tracking-wide" style={{ color: muted }}>
                  Как на сайте
                </p>
                <CompetitionSlotMockup
                  competition={previewCompetition}
                  slot={slot}
                  activeSlot={activeSlot}
                />
              </div>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
