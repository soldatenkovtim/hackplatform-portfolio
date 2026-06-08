'use client'

import type { CSSProperties } from 'react'
import type { CompetitionImageSlot } from '../lib/competition-image-specs'
import type { CompetitionImageAdjustments } from '../lib/competition-image-adjustments'
import {
  getCompetitionImageAdjustment,
  getCompetitionImageWrapperStyle,
} from '../lib/competition-image-adjustments'
import { resolveCompetitionUploadSrc } from '@/shared/lib/competition-upload-storage'

export interface CompetitionAdjustedImageProps {
  src: string
  alt?: string
  slot: CompetitionImageSlot
  adjustments?: CompetitionImageAdjustments
  className?: string
  imgClassName?: string
  style?: CSSProperties
  /** Если false — только img без обёртки (когда родитель уже задаёт aspect-ratio). */
  wrap?: boolean
}

export function CompetitionAdjustedImage({
  src,
  alt = '',
  slot,
  adjustments,
  className,
  imgClassName,
  style,
  wrap = true,
}: CompetitionAdjustedImageProps) {
  const { cropX, cropY, zoom } = getCompetitionImageAdjustment(adjustments, slot)
  const resolvedSrc = resolveCompetitionUploadSrc(src)

  const img = (
    <img
      src={resolvedSrc}
      alt={alt}
      className={imgClassName}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        objectPosition: 'center center',
        transform: `translate(${cropX}px, ${cropY}px) scale(${zoom})`,
        transformOrigin: 'center center',
      }}
      decoding="async"
    />
  )

  if (!wrap) return img

  return (
    <div className={className} style={{ ...getCompetitionImageWrapperStyle(slot), ...style }}>
      {img}
    </div>
  )
}
