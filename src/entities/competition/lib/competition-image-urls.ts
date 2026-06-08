import type { Competition } from '../types'
import type { CompetitionImageSlot } from './competition-image-specs'
import { DEFAULT_FEATURED_CARD_BG } from '../model/manual-algo-trading'
import { resolveCompetitionUploadSrc } from '@/shared/lib/competition-upload-storage'

const PROFILE_FALLBACK = '/competitions/profile-competition-card-bg.png'
const HERO_FALLBACK = '/competitions/champ/hero-bg.png'

function firstUrl(...candidates: (string | undefined)[]): string | undefined {
  for (const c of candidates) {
    const t = c?.trim()
    if (t) return t
  }
  return undefined
}

function slotUrl(url: string): string {
  return resolveCompetitionUploadSrc(url)
}

/** URL картинки для конкретного слота (с обратной совместимостью). */
export function getCompetitionSlotImageUrl(
  competition: Competition,
  slot: CompetitionImageSlot,
): string {
  const legacyHero = competition.imageUrl

  switch (slot) {
    case 'heroMobile':
      return slotUrl(
        firstUrl(
          competition.heroMobileImageUrl,
          legacyHero,
          competition.featuredCardImageUrl,
        ) || HERO_FALLBACK,
      )
    case 'heroDesktop':
      return slotUrl(
        firstUrl(
          competition.heroDesktopImageUrl,
          legacyHero,
          competition.featuredCardImageUrl,
        ) || HERO_FALLBACK,
      )
    case 'carouselMobile':
      return slotUrl(
        firstUrl(competition.iconUrl, legacyHero) ||
          '/competitions/card-img-unicorn.png',
      )
    case 'homepageMobile':
      return slotUrl(
        firstUrl(
          competition.homepageMobileImageUrl,
          competition.featuredCardImageUrl,
          legacyHero,
        ) || '/current-tasks/poster-default.png',
      )
    case 'homepageDesktop':
      return slotUrl(
        firstUrl(
          competition.homepageDesktopImageUrl,
          competition.featuredCardImageUrl,
          legacyHero,
        ) || DEFAULT_FEATURED_CARD_BG,
      )
    case 'featuredDesktop':
      return slotUrl(
        firstUrl(competition.featuredCardImageUrl, legacyHero) ||
          DEFAULT_FEATURED_CARD_BG,
      )
    case 'profileMobile':
      return slotUrl(
        firstUrl(
          competition.profileMobileImageUrl,
          competition.featuredCardImageUrl,
          legacyHero,
        ) || PROFILE_FALLBACK,
      )
    case 'profileDesktop':
      return slotUrl(
        firstUrl(
          competition.profileDesktopImageUrl,
          competition.featuredCardImageUrl,
          legacyHero,
        ) || PROFILE_FALLBACK,
      )
    default:
      return slotUrl(DEFAULT_FEATURED_CARD_BG)
  }
}
