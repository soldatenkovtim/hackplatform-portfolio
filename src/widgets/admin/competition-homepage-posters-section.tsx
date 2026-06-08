'use client'

import type { CompetitionImageAdjustments } from '@/entities/competition/lib/competition-image-adjustments'
import { formatImageDimensions, getImageSpec } from '@/entities/competition/lib/competition-image-specs'
import { CompetitionImageFieldGroup } from './competition-image-field-group'

interface CompetitionHomepagePostersSectionProps {
  homepageMobileImageUrl: string
  onHomepageMobileImageUrlChange: (url: string) => void
  homepageDesktopImageUrl: string
  onHomepageDesktopImageUrlChange: (url: string) => void
  adjustments: CompetitionImageAdjustments
  onAdjustmentsChange: (next: CompetitionImageAdjustments) => void
  onUploadMobile: (file: File) => void
  onUploadDesktop: (file: File) => void
  imageUploading: boolean
  dark?: boolean
}

export function CompetitionHomepagePostersSection({
  homepageMobileImageUrl,
  onHomepageMobileImageUrlChange,
  homepageDesktopImageUrl,
  onHomepageDesktopImageUrlChange,
  adjustments,
  onAdjustmentsChange,
  onUploadMobile,
  onUploadDesktop,
  imageUploading,
  dark = false,
}: CompetitionHomepagePostersSectionProps) {
  const mobileSpec = getImageSpec('homepageMobile')
  const desktopSpec = getImageSpec('homepageDesktop')
  const muted = dark ? 'rgba(255,255,255,0.45)' : '#6b7280'

  return (
    <div className="w-full space-y-6 pt-1">
      <div>
        <p
          className="text-sm font-medium mb-1"
          style={dark ? { color: 'rgba(255,255,255,0.85)' } : { color: '#374151' }}
        >
          Home page · Competitions and challenges block
        </p>
        <p className="text-xs leading-relaxed" style={{ color: muted }}>
          Home page / — two separate files: poster {formatImageDimensions(mobileSpec)} на
          мобилке и карточка {formatImageDimensions(desktopSpec)} on desktop.
        </p>
      </div>

      <CompetitionImageFieldGroup
        label="Poster · mobile"
        description="Your own file for the vertical poster. If empty, hero or featured will be used."
        imageUrl={homepageMobileImageUrl}
        onImageUrlChange={onHomepageMobileImageUrlChange}
        imageField="homepageMobileImageUrl"
        adjustments={adjustments}
        onAdjustmentsChange={onAdjustmentsChange}
        onUpload={onUploadMobile}
        imageUploading={imageUploading}
        placeholder="/competitions/uploads/comp-mobile.png"
        dark={dark}
        platformFilter="mobile"
        slotsFilter={['homepageMobile']}
      />

      <div className="border-t border-white/10 pt-6">
        <CompetitionImageFieldGroup
          label="Card · desktop"
          description="Separate file for the wide homepage card (desktop)."
          imageUrl={homepageDesktopImageUrl}
          onImageUrlChange={onHomepageDesktopImageUrlChange}
          imageField="homepageDesktopImageUrl"
          adjustments={adjustments}
          onAdjustmentsChange={onAdjustmentsChange}
          onUpload={onUploadDesktop}
          imageUploading={imageUploading}
          placeholder="/competitions/uploads/homepage-desktop.png"
          dark={dark}
          platformFilter="desktop"
          slotsFilter={['homepageDesktop']}
        />
      </div>
    </div>
  )
}
