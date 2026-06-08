'use client'

import type { CompetitionImageAdjustments } from '@/entities/competition/lib/competition-image-adjustments'
import { getImageSpec, platformLabel } from '@/entities/competition/lib/competition-image-specs'
import { CompetitionImageFieldGroup } from './competition-image-field-group'

interface CompetitionHeroImageSectionProps {
  imageUrl: string
  onImageUrlChange: (url: string) => void
  adjustments: CompetitionImageAdjustments
  onAdjustmentsChange: (next: CompetitionImageAdjustments) => void
  onUpload: (file: File) => void
  imageUploading: boolean
  dark?: boolean
}

/** Hero: одно изображение, отдельное кадрирование для мобилки и ПК. */
export function CompetitionHeroImageSection({
  imageUrl,
  onImageUrlChange,
  adjustments,
  onAdjustmentsChange,
  onUpload,
  imageUploading,
  dark = false,
}: CompetitionHeroImageSectionProps) {
  const mobileSpec = getImageSpec('heroMobile')
  const desktopSpec = getImageSpec('heroDesktop')

  return (
    <CompetitionImageFieldGroup
      label="Hero страницы competitions"
      description={`Одно изображение загружается один раз. Ниже — два независимых кадра: ${platformLabel('mobile').toLowerCase()} (${mobileSpec.width}×${mobileSpec.height}) и ${platformLabel('desktop').toLowerCase()} (${desktopSpec.width}×${desktopSpec.height}).`}
      imageUrl={imageUrl}
      onImageUrlChange={onImageUrlChange}
      imageField="imageUrl"
      adjustments={adjustments}
      onAdjustmentsChange={onAdjustmentsChange}
      onUpload={onUpload}
      imageUploading={imageUploading}
      placeholder="https://example.com/header.jpg"
      dark={dark}
      splitCropSections
    />
  )
}
