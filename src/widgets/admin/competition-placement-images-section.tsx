'use client'

import type { CompetitionImageAdjustments } from '@/entities/competition/lib/competition-image-adjustments'
import { getImageSpec } from '@/entities/competition/lib/competition-image-specs'
import { CompetitionImageFieldGroup } from './competition-image-field-group'

const PLACEMENT_SLOTS = [
  'homepageDesktop',
  'featuredDesktop',
  'profileMobile',
  'profileDesktop',
] as const

export type CompetitionPlacementImageSlot = (typeof PLACEMENT_SLOTS)[number]

interface CompetitionPlacementImagesSectionProps {
  imageUrls: Record<CompetitionPlacementImageSlot, string>
  onImageUrlChange: (slot: CompetitionPlacementImageSlot, url: string) => void
  adjustments: CompetitionImageAdjustments
  onAdjustmentsChange: (next: CompetitionImageAdjustments) => void
  onUpload: (slot: CompetitionPlacementImageSlot, file: File) => void
  imageUploading: boolean
  dark?: boolean
  /** Не дублировать главную (ПК) — она в блоке «Показывать на главной» */
  hideHomepageDesktop?: boolean
}

export function CompetitionPlacementImagesSection({
  imageUrls,
  onImageUrlChange,
  adjustments,
  onAdjustmentsChange,
  onUpload,
  imageUploading,
  dark = false,
  hideHomepageDesktop = false,
}: CompetitionPlacementImagesSectionProps) {
  const slots = hideHomepageDesktop
    ? PLACEMENT_SLOTS.filter((s) => s !== 'homepageDesktop')
    : PLACEMENT_SLOTS

  const muted = dark ? 'rgba(255,255,255,0.45)' : '#6b7280'

  return (
    <div className="space-y-8">
      <p className="text-xs leading-relaxed" style={{ color: muted }}>
        У каждого места на сайте — свой файл и свой кадр. Старые competitions с одной «избранной»
        картинкой по-прежнему отобразятся через запасной вариант, пока не загрузите отдельные
        изображения.
      </p>

      {slots.map((slot) => {
        const spec = getImageSpec(slot)
        return (
          <CompetitionImageFieldGroup
            key={slot}
            label={spec.label}
            imageUrl={imageUrls[slot]}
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
          />
        )
      })}
    </div>
  )
}
