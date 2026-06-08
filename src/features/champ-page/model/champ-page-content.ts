import { Competition } from '@/entities/competition'
import { getCompetitionSlotImageUrl } from '@/entities/competition/lib/competition-image-urls'
import {
  formatDaysLeftLabel,
  formatPrizeLabel,
} from '@/entities/competition/lib/competition-labels'

export { formatDaysLeftLabel, formatPrizeLabel }

export type ChampDetailsTab = 'description' | 'rules' | 'rating'

export function formatChampShortDate(date: string): string {
  const d = new Date(date.includes('T') ? date : date)
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
  }).format(d)
}

export function formatParticipantsCount(count: number): string {
  return new Intl.NumberFormat('ru-RU').format(count)
}

export function getChampDetailsContent(competition: Competition) {
  const prizeRaw = competition.prize?.replace(/^prize:\s*/i, '').trim()

  return {
    organizer: competition.organizer,
    description:
      competition.description?.split('##')[0]?.trim() ||
      competition.shortDescription ||
      '',
    prizePool: prizeRaw || '—',
    equivalent: competition.prizeEquivalent?.trim() || null,
    winners: '—',
    startDate: formatChampShortDate(competition.startDate),
    endDate: formatChampShortDate(competition.endDate),
    participants: formatParticipantsCount(competition.participantsCount),
  }
}

export type ChampCountdownState = {
  /** Показывать таймер «До начала соревнования». */
  showStart: boolean
  /** Показывать таймер «До окончания соревнования». */
  showEnd: boolean
}

/** Какие таймеры показывать на текущий момент (ПК-версия страницы соревнования). */
export function getChampCountdownState(
  competition: Competition,
  nowMs: number,
): ChampCountdownState {
  const startMs = new Date(competition.startDate).getTime()
  const endMs = new Date(competition.endDate).getTime()

  return {
    showStart: !Number.isNaN(startMs) && startMs > nowMs,
    showEnd: !Number.isNaN(endMs) && endMs > nowMs,
  }
}

export function getChampHeroContent(competition: Competition) {
  return {
    title: competition.title,
    subtitle: competition.shortDescription,
    daysLeftLabel: formatDaysLeftLabel(competition.endDate),
    organizerLabel: competition.organizer,
    prizeLabel: formatPrizeLabel(competition.prize),
  }
}

const CHAMP_HERO_IMAGE_FALLBACK = '/competitions/champ/hero-bg.png'

/** Постер внизу hero на мобилке; для любого соревнования — из данных или fallback. */
export function getChampHeroImageUrl(competition: Competition): string {
  return getCompetitionSlotImageUrl(competition, 'heroMobile')
}

/** Фон hero на десктопе. */
export function getChampHeroDesktopImageUrl(competition: Competition): string {
  return getCompetitionSlotImageUrl(competition, 'heroDesktop')
}
