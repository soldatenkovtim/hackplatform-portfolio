import type { CSSProperties } from 'react'
import type { CompetitionImageSlot } from './competition-image-specs'
import { getImageSpec } from './competition-image-specs'

/** Сохранённые настройки кадра (из react-easy-crop). */
export interface CompetitionImageAdjustment {
  /** Смещение кадра по X (px из cropper) */
  cropX: number
  /** Смещение кадра по Y (px из cropper) */
  cropY: number
  /** Масштаб 1–3 */
  zoom: number
}

export type CompetitionImageAdjustments = Partial<
  Record<CompetitionImageSlot, CompetitionImageAdjustment>
>

export const DEFAULT_IMAGE_ADJUSTMENT: CompetitionImageAdjustment = {
  cropX: 0,
  cropY: 0,
  zoom: 1,
}

export function getCompetitionImageAdjustment(
  adjustments: CompetitionImageAdjustments | undefined,
  slot: CompetitionImageSlot,
): CompetitionImageAdjustment {
  return adjustments?.[slot] ?? DEFAULT_IMAGE_ADJUSTMENT
}

/**
 * Стили для img внутри overflow:hidden контейнера с фиксированным aspect-ratio.
 */
export function getCompetitionImageStyle(
  adjustments: CompetitionImageAdjustments | undefined,
  slot: CompetitionImageSlot,
): CSSProperties {
  const { cropX, cropY, zoom } = getCompetitionImageAdjustment(adjustments, slot)
  const spec = getImageSpec(slot)
  return {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    objectPosition: 'center center',
    transform: `translate(${cropX}px, ${cropY}px) scale(${zoom})`,
    transformOrigin: 'center center',
    maxWidth: 'none',
    aspectRatio: `${spec.width} / ${spec.height}`,
  }
}

export function getCompetitionImageWrapperStyle(
  slot: CompetitionImageSlot,
): CSSProperties {
  const spec = getImageSpec(slot)
  return {
    aspectRatio: `${spec.width} / ${spec.height}`,
    overflow: 'hidden',
    position: 'relative',
  }
}
