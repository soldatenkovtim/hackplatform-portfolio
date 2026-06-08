import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/shared/lib/db'
import { bugBountyLeaderboardScoredWhere } from '@/shared/lib/bug-bounty/report-status'
import { isParticipantKey } from '@/shared/lib/bug-bounty/validate'
import {
  DEFAULT_BUG_BOUNTY_PRODUCT_SLUG,
  findProductBySlug,
  isSeasonActive,
} from '@/shared/lib/bug-bounty/products'


export const dynamic = 'force-dynamic'
type ParticipantRow = {
  participantKey: string
  displayName: string
  score: number
}

function sortParticipants(a: ParticipantRow, b: ParticipantRow): number {
  if (b.score !== a.score) return b.score - a.score
  return a.displayName.localeCompare(b.displayName, 'ru')
}

type SeasonRow = {
  id: string
  slug: string
  name: string
  startsAt: Date
  endsAt: Date | null
}

function pickDefaultSeason(all: SeasonRow[], now: Date): SeasonRow | null {
  if (all.length === 0) return null
  const actives = all.filter((s) => isSeasonActive(s, now))
  if (actives.length > 0) {
    return [...actives].sort((a, b) => b.startsAt.getTime() - a.startsAt.getTime())[0]!
  }
  const started = all.filter((s) => s.startsAt.getTime() <= now.getTime())
  if (started.length > 0) {
    return [...started].sort((a, b) => b.startsAt.getTime() - a.startsAt.getTime())[0]!
  }
  return [...all].sort((a, b) => b.startsAt.getTime() - a.startsAt.getTime())[0]!
}

/**
 * Лидерборд сезона продукта (активного по умолчанию, иначе последний подходящий; либо явный `seasonId`).
 *
 * GET /api/bug-bounty/leaderboard?participantKey=...&productSlug=...&seasonId=...
 *
 * Ответ дополнительно содержит `seasons` и `viewedSeasonId` для переключателя на клиенте.
 */
export async function GET(request: NextRequest) {
  const myKeyRaw = request.nextUrl.searchParams.get('participantKey')?.trim() ?? ''
  const myKey = myKeyRaw && isParticipantKey(myKeyRaw) ? myKeyRaw : undefined
  const productSlugRaw = request.nextUrl.searchParams.get('productSlug')?.trim() ?? ''
  const productSlug = productSlugRaw.length > 0 ? productSlugRaw : DEFAULT_BUG_BOUNTY_PRODUCT_SLUG
  const seasonIdParam = request.nextUrl.searchParams.get('seasonId')?.trim() ?? ''

  const product = await findProductBySlug(productSlug)
  if (!product) {
    return NextResponse.json({ error: 'Неизвестный продукт' }, { status: 404 })
  }

  const now = new Date()

  const allSeasonsAsc = await prisma.bugBountySeason.findMany({
    where: { productId: product.id },
    orderBy: { startsAt: 'asc' },
    select: { id: true, slug: true, name: true, startsAt: true, endsAt: true },
  })

  const ordinalById = new Map(allSeasonsAsc.map((s, i) => [s.id, i + 1]))
  const seasonsPayload = [...allSeasonsAsc]
    .sort((a, b) => b.startsAt.getTime() - a.startsAt.getTime())
    .map((s) => ({
      id: s.id,
      slug: s.slug,
      name: s.name,
      startsAt: s.startsAt.toISOString(),
      endsAt: s.endsAt?.toISOString() ?? null,
      isActive: isSeasonActive(s, now),
      ordinal: ordinalById.get(s.id) ?? 0,
    }))

  let target: SeasonRow | null = null
  if (seasonIdParam) {
    const found = allSeasonsAsc.find((s) => s.id === seasonIdParam)
    if (!found) {
      return NextResponse.json({ error: 'Неизвестный сезон' }, { status: 400 })
    }
    target = found
  } else {
    target = pickDefaultSeason(allSeasonsAsc, now)
  }

  if (!target) {
    return NextResponse.json({
      rows: [],
      self: null,
      seasons: seasonsPayload,
      viewedSeasonId: null,
    })
  }

  const reports = await prisma.bugBountyReport.findMany({
    where: {
      seasonId: target.id,
      ...bugBountyLeaderboardScoredWhere(),
    },
    select: {
      participant: { select: { participantKey: true, displayName: true } },
    },
  })

  const map = new Map<string, ParticipantRow>()
  for (const r of reports) {
    const key = r.participant.participantKey
    const cur = map.get(key)
    if (cur) {
      cur.score += 1
    } else {
      map.set(key, {
        participantKey: key,
        displayName: r.participant.displayName ?? 'Участник',
        score: 1,
      })
    }
  }

  const ranked: ParticipantRow[] = [...map.values()].sort(sortParticipants)

  const topFive = ranked.slice(0, 5).map((p, i) => ({
    rank: i + 1,
    displayName: p.displayName,
    score: p.score,
    isYou: myKey !== undefined && p.participantKey === myKey,
  }))

  let self: { rank: number; displayName: string; score: number } | null = null
  if (myKey) {
    const idx = ranked.findIndex((p) => p.participantKey === myKey)
    if (idx >= 0) {
      self = {
        rank: idx + 1,
        displayName: ranked[idx].displayName,
        score: ranked[idx].score,
      }
    }
  }

  return NextResponse.json({
    rows: topFive,
    self,
    seasons: seasonsPayload,
    viewedSeasonId: target.id,
  })
}
