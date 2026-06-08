import type { Competition } from '../types'
import { getCompetitionSlotImageUrl } from './competition-image-urls'
import { DEFAULT_FEATURED_CARD_BG } from '../model/manual-algo-trading'

/** Постер 260×345 — тот же fallback, что в блоке «Competitions и задачи» на главной. */
export const FEATURED_MOBILE_POSTER_DEFAULT = '/current-tasks/poster-default.png'

export function getFeaturedMobilePosterUrl(competition: Competition): string {
  const url = getCompetitionSlotImageUrl(competition, 'homepageMobile')
  if (!url || url === DEFAULT_FEATURED_CARD_BG) {
    return FEATURED_MOBILE_POSTER_DEFAULT
  }
  return url
}
