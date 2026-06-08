import { NextRequest, NextResponse } from 'next/server'
import type { Prisma } from '@prisma/client'
import { getSession } from '@/lib/auth'
import { prisma } from '@/shared/lib/db'
import { bugBountyLeaderboardScoredWhere } from '@/shared/lib/bug-bounty/report-status'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

type AggregatedRow = {
  participantKey: string
  displayName: string
  score: number
  username: string | null
  avatar: string | null
}

function sortRows(a: AggregatedRow, b: AggregatedRow): number {
  if (b.score !== a.score) return b.score - a.score
  return a.displayName.localeCompare(b.displayName, 'ru')
}

/**
 * Публичный рейтинг охотников за багами для лендинга /bugbounty.
 * Учитываются только принятые репорты (те же статусы, что в product leaderboard).
 *
 * GET /api/bug-bounty/landing-leaderboard?search=&period=all_time|month&productSlug=core-platform|strategy-lab
 */
export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams
    const search = sp.get('search')?.trim().toLowerCase() ?? ''
    const period = sp.get('period') === 'month' ? 'month' : 'all_time'
    const productSlug = sp.get('productSlug')?.trim() ?? ''

    const where: Prisma.BugBountyReportWhereInput = {
      ...bugBountyLeaderboardScoredWhere(),
      ...(productSlug ? { product: { slug: productSlug } } : {}),
    }

    if (period === 'month') {
      const monthAgo = new Date()
      monthAgo.setMonth(monthAgo.getMonth() - 1)
      where.createdAt = { gte: monthAgo }
    }

    const reports = await prisma.bugBountyReport.findMany({
      where,
      select: {
        participant: {
          select: {
            participantKey: true,
            displayName: true,
            user: { select: { username: true, avatar: true } },
          },
        },
      },
    })

    const map = new Map<string, AggregatedRow>()
    for (const r of reports) {
      const p = r.participant
      const cur = map.get(p.participantKey)
      if (cur) {
        cur.score += 1
      } else {
        map.set(p.participantKey, {
          participantKey: p.participantKey,
          displayName: p.displayName ?? 'Участник',
          score: 1,
          username: p.user?.username ?? null,
          avatar: p.user?.avatar ?? null,
        })
      }
    }

    let ranked = [...map.values()].sort(sortRows)

    if (search) {
      ranked = ranked.filter((row) => row.displayName.toLowerCase().includes(search))
    }

    const entries = ranked.map((row, index) => ({
      id: row.participantKey,
      position: index + 1,
      name: row.displayName,
      username: row.username,
      avatar: row.avatar,
      score: row.score,
    }))

    let currentUser: (typeof entries)[number] | null = null
    const session = await getSession()
    const userId = session?.user ? ((session.user as { id?: string }).id ?? null) : null
    if (userId) {
      const participant = await prisma.bugBountyParticipant.findUnique({
        where: { userId },
        select: { participantKey: true, displayName: true, user: { select: { username: true, avatar: true } } },
      })
      if (participant) {
        const idx = ranked.findIndex((r) => r.participantKey === participant.participantKey)
        if (idx >= 0) {
          const row = ranked[idx]
          currentUser = {
            id: row.participantKey,
            position: idx + 1,
            name: row.displayName,
            username: row.username,
            avatar: row.avatar,
            score: row.score,
          }
        }
      }
    }

    return NextResponse.json({ entries, currentUser })
  } catch (e) {
    console.error('[bug-bounty/landing-leaderboard]', e)
    return NextResponse.json({ error: 'Не удалось загрузить рейтинг' }, { status: 500 })
  }
}
