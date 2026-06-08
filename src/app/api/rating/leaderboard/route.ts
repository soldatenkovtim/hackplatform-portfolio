import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { userScoreInPeriod } from '@/lib/scoring'

const EXCLUDED_ROLES = ['admin', 'partner', 'mentor']

type Period = 'week' | 'month' | 'year' | 'all'
type RatingType = 'general' | 'activity' | 'competition'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const period = (searchParams.get('period') || 'all') as Period
    const ratingType = (searchParams.get('type') || 'general') as RatingType
    const competitionId = searchParams.get('competition_id')

    const users = await prisma.user.findMany({
      where: { role: { notIn: EXCLUDED_ROLES } },
      select: {
        id: true,
        name: true,
        username: true,
        avatar: true,
        score: true,
        karma: true,
      },
    })

    type Row = {
      id: string
      name: string
      username: string
      avatar: string | null
      score: number
      karma: number
    }

    let rows: Row[] = []

    if (ratingType === 'competition' && !competitionId) {
      return NextResponse.json({ users: [], totalParticipants: 0 })
    }

    if (ratingType === 'competition' && competitionId) {
      const grouped = await prisma.submission.groupBy({
        by: ['userId'],
        where: {
          competitionId,
          status: 'evaluated',
          score: { not: null },
          ...(period !== 'all'
            ? {
                evaluatedAt: {
                  gte: periodStart(period),
                },
              }
            : {}),
        },
        _sum: { score: true },
      })
      const sumByUser = new Map(grouped.map((g) => [g.userId, g._sum.score ?? 0]))
      rows = users
        .map((u) => ({
          id: u.id,
          name: u.name || u.username || 'Участник',
          username: u.username || u.id.slice(0, 8),
          avatar: u.avatar,
          score: sumByUser.get(u.id) ?? 0,
          karma: u.karma,
        }))
        .filter((r) => r.score > 0)
    } else {
      const periodKey =
        period === 'week' ? ('week' as const) : period === 'month' ? ('month' as const) : period === 'year' ? ('year' as const) : ('all' as const)

      rows = await Promise.all(
        users.map(async (u) => {
          const score =
            period === 'all' && ratingType !== 'activity'
              ? u.score
              : await userScoreInPeriod(u.id, periodKey)
          return {
            id: u.id,
            name: u.name || u.username || 'Участник',
            username: u.username || u.id.slice(0, 8),
            avatar: u.avatar,
            score,
            karma: u.karma,
          }
        })
      )
      rows = rows.filter((r) => r.score > 0)
    }

    if (ratingType === 'activity') {
      rows.sort((a, b) => b.karma + b.score * 2 - (a.karma + a.score * 2))
    } else {
      rows.sort((a, b) => b.score - a.score)
    }

    const usersOut = rows.map((r, index) => ({
      id: r.id,
      name: r.name,
      username: r.username,
      avatar: r.avatar || undefined,
      score: r.score,
      position: index + 1,
      change: 0,
    }))

    return NextResponse.json({
      users: usersOut,
      totalParticipants: usersOut.length,
    })
  } catch (e) {
    console.error('GET /api/rating/leaderboard', e)
    return NextResponse.json({ error: 'Error рейтинга' }, { status: 500 })
  }
}

function periodStart(period: Exclude<Period, 'all'>): Date {
  const now = Date.now()
  if (period === 'week') return new Date(now - 7 * 24 * 60 * 60 * 1000)
  if (period === 'month') return new Date(now - 30 * 24 * 60 * 60 * 1000)
  return new Date(now - 365 * 24 * 60 * 60 * 1000)
}
