import { bugBounties } from '@/entities/bug-bounty/data'
import type { BugBountyStatus } from '@/entities/bug-bounty/types'
import { prisma } from '@/shared/lib/db'
import { findActiveSeasonForProduct, findProductBySlug } from '@/shared/lib/bug-bounty/products'

export type BugBountyCatalogSeasonStatus = 'active' | 'upcoming' | 'closed' | 'no_season'

export type BugBountyCatalogCard = {
  id: string
  title: string
  heroTitle: string
  subtitle: string
  category: string
  reward: string
  maxSeverity: string
  participantsCount: number
  seasonEndsAt: string | null
  seasonStartsAt: string | null
  seasonName: string | null
  seasonStatus: BugBountyCatalogSeasonStatus
  /** Для совместимости с лендингом: active только при идущем сезоне */
  status: BugBountyStatus
}

export function formatSeasonTimingLabel(card: {
  seasonStatus: BugBountyCatalogSeasonStatus
  seasonEndsAt: string | null
  seasonStartsAt: string | null
}): string {
  const now = Date.now()

  if (card.seasonStatus === 'no_season') {
    return 'Сезон скоро начнётся'
  }
  if (card.seasonStatus === 'closed') {
    return 'Сезон завершён'
  }
  if (card.seasonStatus === 'upcoming') {
    if (!card.seasonStartsAt) {
      return 'Сезон скоро начнётся'
    }
    const start = new Date(card.seasonStartsAt)
    if (Number.isNaN(start.getTime())) {
      return 'Сезон скоро начнётся'
    }
    const days = Math.ceil((start.getTime() - now) / 86_400_000)
    if (days < 0) return 'Сезон скоро начнётся'
    if (days > 7) return 'Сезон скоро начнётся'
    if (days === 0) return 'Старт сегоdays'
    if (days === 1) return 'Старт завтра'
    if (days < 5) return `Старт через ${days} days`
    return `Старт через ${days} days`
  }
  if (card.seasonStatus === 'active') {
    if (!card.seasonEndsAt) {
      return 'Сезон идёт'
    }
    const end = new Date(card.seasonEndsAt)
    if (Number.isNaN(end.getTime())) {
      return 'Сезон идёт'
    }
    const diff = end.getTime() - now
    const days = Math.ceil(diff / 86_400_000)
    if (days < 0) return 'Completed'
    if (days === 0) return 'Последний day'
    if (days === 1) return '1 day осталось'
    if (days < 5) return `${days} days осталось`
    return `${days} days осталось`
  }
  return '—'
}

export async function getBugBountyCatalogCards(): Promise<BugBountyCatalogCard[]> {
  const now = new Date()
  const cards: BugBountyCatalogCard[] = []

  for (const meta of bugBounties) {
    const base = {
      id: meta.id,
      title: meta.title,
      heroTitle: meta.heroTitle,
      subtitle: meta.subtitle,
      category: meta.category,
      reward: meta.reward,
      maxSeverity: meta.maxSeverity,
    }

    const product = await findProductBySlug(meta.id)
    if (!product) {
      cards.push({
        ...base,
        participantsCount: 0,
        seasonEndsAt: null,
        seasonStartsAt: null,
        seasonName: null,
        seasonStatus: 'no_season',
        status: 'upcoming',
      })
      continue
    }

    const activeSeason = await findActiveSeasonForProduct(product.id, now)
    if (activeSeason) {
      const participantsCount = await prisma.bugBountyMembership.count({
        where: { seasonId: activeSeason.id },
      })
      cards.push({
        ...base,
        participantsCount,
        seasonEndsAt: activeSeason.endsAt?.toISOString() ?? null,
        seasonStartsAt: activeSeason.startsAt.toISOString(),
        seasonName: activeSeason.name,
        seasonStatus: 'active',
        status: 'active',
      })
      continue
    }

    const upcoming = await prisma.bugBountySeason.findFirst({
      where: { productId: product.id, startsAt: { gt: now } },
      orderBy: { startsAt: 'asc' },
    })
    if (upcoming) {
      cards.push({
        ...base,
        participantsCount: 0,
        seasonEndsAt: upcoming.endsAt?.toISOString() ?? null,
        seasonStartsAt: upcoming.startsAt.toISOString(),
        seasonName: upcoming.name,
        seasonStatus: 'upcoming',
        status: 'upcoming',
      })
      continue
    }

    cards.push({
      ...base,
      participantsCount: 0,
      seasonEndsAt: null,
      seasonStartsAt: null,
      seasonName: null,
      seasonStatus: 'closed',
      status: 'closed',
    })
  }

  return cards
}

/** Все программы для лендинга /bugbounty (активные, предстоящие и завершённые). */
export async function getLandingBugBountyCatalogCards(): Promise<BugBountyCatalogCard[]> {
  return getBugBountyCatalogCards()
}
